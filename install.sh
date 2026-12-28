#!/usr/bin/env bash
set -Eeuo pipefail

REPO_URL="https://github.com/AlisanX17/Artemis-Panel.git"
INSTALL_DIR="/opt/artemis"
COMPOSE_FILE="docker-compose.test.yml"
SERVICE_NAME="artemis"
CONTAINER_NAME="artemis-test"
PORT="18000"
NETWORK_SUBNET="172.30.254.0/24"

log() { printf '\n[Artemis] %s\n' "$*"; }
die() { printf '\n[Artemis] ERROR: %s\n' "$*" >&2; exit 1; }
as_root() { [[ "${EUID}" -eq 0 ]] || die "Run as root: sudo bash install.sh"; }

install_docker() {
  if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    systemctl enable --now docker
    return
  fi

  . /etc/os-release
  [[ "${ID:-}" == "ubuntu" ]] || die "Automatic Docker setup currently supports Ubuntu only."
  local codename="${VERSION_CODENAME:-}"
  [[ -n "$codename" ]] || die "Could not detect Ubuntu codename."
  local arch
  arch="$(dpkg --print-architecture)"
  [[ "$arch" == "amd64" || "$arch" == "arm64" ]] || die "Unsupported CPU architecture: $arch"

  log "Installing Docker Engine and Compose plugin..."
  apt-get update
  apt-get install -y ca-certificates curl
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  cat > /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $codename
Components: stable
Architectures: $arch
Signed-By: /etc/apt/keyrings/docker.asc
EOF
  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  systemctl enable --now docker
  docker compose version >/dev/null
}

install_bun() {
  if ! command -v bun >/dev/null 2>&1; then
    log "Installing Bun..."
    curl -fsSL https://bun.sh/install | bash
  fi
  export BUN_INSTALL="${BUN_INSTALL:-/root/.bun}"
  export PATH="$BUN_INSTALL/bin:$PATH"
  command -v bun >/dev/null 2>&1 || die "Bun installation failed."
}

check_network_subnet() {
  python3 - "$NETWORK_SUBNET" <<'PY'
import ipaddress, json, subprocess, sys
wanted = ipaddress.ip_network(sys.argv[1])
ids = subprocess.check_output(["docker", "network", "ls", "-q"], text=True).split()
for network_id in ids:
    info = json.loads(subprocess.check_output(["docker", "network", "inspect", network_id], text=True))[0]
    for config in info.get("IPAM", {}).get("Config") or []:
        subnet = config.get("Subnet")
        if subnet:
            try:
                current = ipaddress.ip_network(subnet, strict=False)
            except ValueError:
                continue
            if wanted.overlaps(current) and info.get("Name") != "artemis-test-net":
                print(f"Network conflict: {info.get('Name')} uses {current}; Artemis needs {wanted}.")
                sys.exit(2)
PY
}

ensure_source() {
  if [[ -d "$INSTALL_DIR/.git" ]]; then
    local origin
    origin="$(git -C "$INSTALL_DIR" remote get-url origin 2>/dev/null || true)"
    [[ "$origin" == "$REPO_URL" || "$origin" == "https://github.com/AlisanX17/Artemis-Panel" ]] ||
      die "$INSTALL_DIR is a Git repository with a different origin. No files were changed."
    log "Updating Artemis source..."
    git -C "$INSTALL_DIR" fetch --depth 1 origin main
    git -C "$INSTALL_DIR" checkout -q main
    git -C "$INSTALL_DIR" pull --ff-only origin main
  elif [[ -e "$INSTALL_DIR" ]]; then
    die "$INSTALL_DIR exists but is not the Artemis Git repository. Move it manually; installer will not overwrite it."
  else
    log "Downloading Artemis source..."
    git clone --depth 1 "$REPO_URL" "$INSTALL_DIR"
  fi
}

install_or_update() {
  as_root
  command -v apt-get >/dev/null 2>&1 || die "This installer requires apt-get."
  apt-get update
  apt-get install -y git curl ca-certificates openssl python3
  install_docker
  ensure_source

  cd "$INSTALL_DIR"
  [[ -f "$COMPOSE_FILE" && -f ".env.test.example" && -f "Dockerfile" ]] || die "Required Artemis deployment files are missing."

  if [[ ! -f .env.test ]]; then
    local password
    password="$(openssl rand -hex 24)"
    cat > .env.test <<EOF
SUDO_USERNAME=artemis-admin
SUDO_PASSWORD=$password
LOG_LEVEL=INFO
EOF
    chmod 600 .env.test
    log "Created a unique administrator password."
  else
    chmod 600 .env.test
    log "Existing .env.test found; keeping current credentials."
  fi

  mkdir -p data
  chmod 750 data

  check_network_subnet || die "Docker subnet conflict detected. No existing network or service was changed."

  install_bun
  log "Installing dashboard dependencies and building the frontend..."
  cd "$INSTALL_DIR/dashboard"
  bun install --frozen-lockfile
  VITE_BASE_API=/ bun run build
  [[ -s build/index.html ]] || die "Dashboard build did not produce dashboard/build/index.html."
  cp build/index.html build/404.html

  cd "$INSTALL_DIR"
  docker compose -f "$COMPOSE_FILE" config -q
  log "Building and starting Artemis on 127.0.0.1:$PORT..."
  docker compose -f "$COMPOSE_FILE" up -d --build

  log "Waiting for API health check..."
  local ready=0 start_retries=0 container_state=""
  for attempt in $(seq 1 60); do
    if curl --fail --silent --max-time 3 "http://127.0.0.1:$PORT/health" >/dev/null; then
      ready=1
      break
    fi

    container_state="$(docker inspect -f '{{.State.Status}}' "$CONTAINER_NAME" 2>/dev/null || true)"
    case "$container_state" in
      created)
        # Docker Compose can briefly leave a newly-created container in Created
        # while the daemon is still settling. Retry the same start operation
        # instead of aborting the deployment immediately.
        if [[ "$start_retries" -lt 3 ]]; then
          start_retries=$((start_retries + 1))
          log "Container is still in Created state; retrying start ($start_retries/3)..."
          docker start "$CONTAINER_NAME" || true
          sleep 2
          continue
        fi
        ;;
      exited|dead)
        docker logs --tail 100 "$CONTAINER_NAME" || true
        die "Artemis container exited during startup (state: $container_state)."
        ;;
      "")
        log "Waiting for Docker to register the Artemis container..."
        ;;
    esac
    sleep 5
  done
  [[ "$ready" -eq 1 ]] || {
    docker inspect "$CONTAINER_NAME" --format 'Container state: {{json .State}}' 2>/dev/null || true
    docker logs --tail 100 "$CONTAINER_NAME" || true
    die "API did not become healthy within 5 minutes."
  }

  local dashboard_check
  dashboard_check="$(mktemp)"
  if ! curl --location --fail --silent --max-time 10 "http://127.0.0.1:$PORT/" -o "$dashboard_check" ||
     ! grep -qi '<html' "$dashboard_check"; then
    rm -f "$dashboard_check"
    die "API is healthy, but the dashboard root page did not return HTML."
  fi
  rm -f "$dashboard_check"

  local username password
  username="$(sed -n 's/^SUDO_USERNAME=//p' .env.test | tail -n1)"
  password="$(sed -n 's/^SUDO_PASSWORD=//p' .env.test | tail -n1)"
  log "Installation completed successfully."
  printf '\nPanel URL (SSH tunnel only): http://localhost:%s\n' "$PORT"
  printf 'Username: %s\nPassword: %s\n' "$username" "$password"
  printf '\nOn your computer run:\nssh -L %s:127.0.0.1:%s root@YOUR_SERVER_IP\n' "$PORT" "$PORT"
  printf '\nThen open http://localhost:%s in your browser.\n' "$PORT"
  printf 'Data is stored in %s/data and is preserved by update/uninstall.\n' "$INSTALL_DIR"
}

status() {
  as_root
  cd "$INSTALL_DIR" || die "Artemis is not installed in $INSTALL_DIR."
  docker compose -f "$COMPOSE_FILE" ps
  curl --fail --silent --max-time 3 "http://127.0.0.1:$PORT/health" || true
  printf '\n'
}

logs() {
  as_root
  cd "$INSTALL_DIR" || die "Artemis is not installed in $INSTALL_DIR."
  docker compose -f "$COMPOSE_FILE" logs --tail 150 -f
}

uninstall() {
  as_root
  cd "$INSTALL_DIR" || die "Artemis is not installed in $INSTALL_DIR."
  log "Stopping and removing only the Artemis test container and its dedicated network..."
  docker compose -f "$COMPOSE_FILE" down
  log "Artemis container removed. Data and credentials remain in $INSTALL_DIR."
}

usage() {
  cat <<EOF
Artemis Panel installer

Usage:
  bash install.sh [install|update|status|logs|uninstall]

install/update  Build and start Artemis (default)
status          Show container and API status
logs            Follow Artemis logs
uninstall       Stop Artemis and remove its container/network; preserve data
EOF
}

case "${1:-install}" in
  install|update) install_or_update ;;
  status) status ;;
  logs) logs ;;
  uninstall) uninstall ;;
  -h|--help|help) usage ;;
  *) usage; exit 2 ;;
esac
