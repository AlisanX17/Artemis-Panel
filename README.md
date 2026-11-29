# Artemis Panel

A standalone, early-stage visual shell for Artemis Panel.

## Current scope

- Responsive dashboard layout
- Minimal black, white, and silver themes
- Browser-persisted theme selection
- Navigation shell and preview-only dashboard cards
- No backend or VPN service integration yet

## Run locally

This first iteration is static HTML, CSS, and JavaScript. You can open `index.html` directly in a browser, or serve the directory with any static HTTP server.

For example, with Python:

```bash
python -m http.server 8080
```

Then open http://localhost:8080.

## Project status

This is a UI prototype for review. All metrics are sample values. User, inbound, node, traffic, authentication, and service-management features are not implemented.

## Upstream and licensing

Artemis is intended to be developed as a customized interface and derivative project based on PasarGuard. The upstream project is licensed under **GNU Affero General Public License v3.0 (AGPL-3.0)**. Retain required copyright and license notices for upstream material, make the corresponding source available as required by AGPL-3.0 when network users interact with a modified version, and review the license obligations before distributing or deploying the derivative.

- Upstream: https://github.com/PasarGuard/panel
- License: https://www.gnu.org/licenses/agpl-3.0.html

This initial UI shell contains independently authored frontend prototype files and does not yet include the PasarGuard backend or application source.
