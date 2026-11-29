# Artemis Panel

An independently maintained Artemis-branded build based on the [PasarGuard panel](https://github.com/PasarGuard/panel).

> **Status:** Artemis customizations are under active development. The Docker Compose configuration in this repository is a test deployment, not yet a one-command production installer. Read the notes below before deploying.

## Contents

- [Requirements](#requirements)
- [Quick start (test deployment)](#quick-start-test-deployment)
- [Build and update](#build-and-update)
- [Stop and remove](#stop-and-remove)
- [Back up and restore](#back-up-and-restore)
- [Troubleshooting](#troubleshooting)
- [Credits and license](#credits-and-license)

## Requirements

The tested workflow in this repository uses:

- Ubuntu 24.04 (or another compatible Linux distribution)
- Git
- Docker Engine and the Docker Compose plugin
- Bun, for building the dashboard
- Python 3.14 is provided by the Docker image; you do not need to install it on the host

Install Docker using the official instructions: https://docs.docker.com/engine/install/

Install Bun using the official instructions: https://bun.sh/docs/installation

## Quick start (test deployment)

The commands below match the current `docker-compose.test.yml` and the Artemis test instance. They expose the panel on port `18000` and persist its data in the repository's `data/` directory.

### 1. Clone the repository

```bash
git clone https://github.com/AlisanX17/Artemis-Panel.git
cd Artemis-Panel
```

### 2. Create the test environment file

```bash
cp .env.example .env.test
```

Edit `.env.test` and configure the required settings for your environment. Do not commit this file: it may contain passwords, tokens, or other secrets.

### 3. Build the dashboard

Build the frontend on the host before building the Docker image. The Docker build expects the generated dashboard files under `dashboard/build`.

```bash
cd dashboard
bun install --frozen-lockfile
VITE_BASE_API=/ bun run build
cp build/index.html build/404.html
cd ..
```

### 4. Build and start Artemis

```bash
docker compose -f docker-compose.test.yml build artemis
docker compose -f docker-compose.test.yml up -d artemis
```

The test compose file maps host port `18000` to container port `8000`. Open:

```
http://YOUR_SERVER_IP:18000/dashboard/
```

### 5. Check service health

```bash
docker compose -f docker-compose.test.yml ps
curl -sS -o /dev/null -w "HTTP Status: %{http_code}\n" http://127.0.0.1:18000/dashboard/
```

The container should report `healthy` and the dashboard request should return HTTP `200`.

## Build and update

To update an existing test deployment, first back up the database and environment file (see [Back up and restore](#back-up-and-restore)). Then:

```bash
cd Artemis-Panel
git pull
cd dashboard
bun install --frozen-lockfile
VITE_BASE_API=/ bun run build
cp build/index.html build/404.html
cd ..
docker compose -f docker-compose.test.yml build artemis
docker compose -f docker-compose.test.yml up -d --no-deps --force-recreate artemis
docker compose -f docker-compose.test.yml ps
```

Run the commands from the actual repository directory. If your deployment uses a different branch, check out that branch before building.

After an update, verify the application and review the container logs:

```bash
docker compose -f docker-compose.test.yml logs --tail=100 artemis
curl -sS -o /dev/null -w "HTTP Status: %{http_code}\n" http://127.0.0.1:18000/dashboard/
```

## Stop and remove

Stop the test service without deleting its persistent data:

```bash
docker compose -f docker-compose.test.yml stop artemis
```

Start it again:

```bash
docker compose -f docker-compose.test.yml start artemis
```

Remove the test container and its Compose network while preserving the host-side `data/` directory:

```bash
docker compose -f docker-compose.test.yml down
```

> **Data safety:** Do not add `-v` to the `down` command if you need to keep data. Do not delete the `data/` directory. The test database is stored under `data/` and is mounted into the container at `/var/lib/pasarguard`.

## Back up and restore

### Back up

Stop writes to the application before making a consistent SQLite database copy. For the test deployment:

```bash
cd Artemis-Panel
docker compose -f docker-compose.test.yml stop artemis
mkdir -p backups
cp -a data "backups/data-$(date +%Y%m%d-%H%M%S)"
cp -a .env.test "backups/env.test-$(date +%Y%m%d-%H%M%S)"
docker compose -f docker-compose.test.yml start artemis
```

Keep backups outside the public repository and protect them because they may contain personal or operational data.

### Restore

Stop the service, preserve the current data directory, and restore a known-good backup into `data/`. Do not overwrite the only copy of the current database.

Example (replace the backup directory with the actual directory name):

```bash
docker compose -f docker-compose.test.yml stop artemis
mv data "data.before-restore-$(date +%Y%m%d-%H%M%S)"
cp -a backups/data-YYYYMMDD-HHMMSS data
docker compose -f docker-compose.test.yml start artemis
docker compose -f docker-compose.test.yml ps
```

## Troubleshooting

- **Dashboard still shows old branding:** rebuild the dashboard, check `dashboard/build/index.html` contains the expected title, rebuild the image, and recreate the container. Then hard-refresh the browser.
- **Container is unhealthy:** inspect `docker compose -f docker-compose.test.yml logs --tail=200 artemis`.
- **Dashboard returns a non-200 response:** check container health, logs, port mapping, and `DASHBOARD_PATH` / `VITE_BASE_API` settings.
- **Build fails:** confirm Bun is installed and run `bun install --frozen-lockfile` from the `dashboard/` directory.

## Credits and license

Artemis Panel is based on [PasarGuard](https://github.com/PasarGuard/panel). We appreciate the upstream maintainers and contributors, and everyone helping with Artemis development.

Special thanks to [@AmirLabs1796]([https://github.com/AmirLabs1796](https://github.com/AmirLabs1796) for contributing help to the project.

This repository contains upstream-derived code. The upstream project is licensed under **GNU Affero General Public License v3.0 (AGPL-3.0)**. Preserve applicable copyright and license notices, and review the license terms before modifying, deploying, or distributing this software.

- Upstream repository: https://github.com/PasarGuard/panel
- Upstream documentation: https://docs.pasarguard.org/
- AGPL-3.0: https://www.gnu.org/licenses/agpl-3.0.html
