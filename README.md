# Artemis Panel

An independently maintained Artemis-branded build based on [PasarGuard](https://github.com/PasarGuard/panel).

## Installation

Supported installer target: Ubuntu with `apt`. Run as root:

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/AlisanX17/Artemis-Panel/main/install.sh)
```

The installer installs the required dependencies, downloads Artemis to `/opt/artemis`, builds the dashboard, creates administrator credentials when needed, starts the panel, and checks its health.

**Important:** The current installer is a test deployment. It binds the panel to `127.0.0.1:18000` (localhost only); it does not expose the dashboard publicly or configure a domain/HTTPS. Connect from your computer with:

```bash
ssh -L 18000:127.0.0.1:18000 root@YOUR_SERVER_IP
```

Then open [http://localhost:18000](http://localhost:18000).

The installer prints the administrator username and password after a successful installation. Keep the password private.

## Management

After installation, use the installed script:

```bash
bash /opt/artemis/install.sh status
bash /opt/artemis/install.sh logs
bash /opt/artemis/install.sh update
bash /opt/artemis/install.sh uninstall
```

Uninstall removes the Artemis container and its dedicated Compose network but preserves `/opt/artemis/data` and the environment file. Back up your data before making changes.

## Data and configuration

- Application directory: `/opt/artemis`
- Persistent data: `/opt/artemis/data`
- Environment and credentials: `/opt/artemis/.env.test`

Do not publish or share the environment file; it contains administrator credentials and configuration secrets.

## Credits and license

Artemis Panel is based on [PasarGuard](https://github.com/PasarGuard/panel). This repository contains upstream-derived code licensed under **GNU Affero General Public License v3.0 (AGPL-3.0)**. Preserve applicable copyright and license notices and comply with the license when modifying or distributing the software.
