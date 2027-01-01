# Artemis Panel

A proxy management panel built on [PasarGuard 5.6.0](https://github.com/PasarGuard/panel), licensed under AGPL-3.0.

[فارسی](README-fa.md)

## What Artemis adds

- **Host names and order per admin.** Each admin renames and reorders hosts for their own view and their own users' subscriptions. Master hosts are not changed.
- **Owner-only host management.** Only the owner creates, edits or deletes hosts.
- **Paste an Xray inbound.** Cores page, *Paste inbound*: JSON is checked for structure, duplicate tags and port clashes before it is saved.
- A new identity, theme and icon set.

## Install with Docker

Do not use the PasarGuard install script or image: they install PasarGuard, not Artemis.

```bash
git clone https://github.com/AlisanX17/Artemis-Panel.git
cd Artemis-Panel
cp .env.example .env    # then edit it
(cd dashboard && bun install)
./build_dashboard.sh    # needs bun and Node.js 22.18+
docker compose up -d --build
docker compose exec pasarguard pasarguard-cli --help
```

Nodes are the unchanged [PasarGuard Node](https://github.com/PasarGuard/node).

## Upgrade an existing PasarGuard 5.6.0

1. Stop the panel and back up the database and `/var/lib/pasarguard`.
2. Keep your `.env`, switch to this code and build as above.
3. The database migration runs on start (`alembic upgrade head`). It only adds the `admin_host_preferences` table.

To go back, run `alembic downgrade 1a2b3c4d5e6f` with the Artemis code, then start PasarGuard again.

Service names, data paths and environment variables keep their PasarGuard names so existing installs keep working.

## Development

```bash
uv sync --frozen
uv run pytest -n 4
cd dashboard && bun install && bun run typecheck && bun test
```
