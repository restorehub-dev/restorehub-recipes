# Restore Hub recipes

[![ci](https://github.com/restorehub-dev/restorehub-recipes/actions/workflows/ci.yml/badge.svg)](https://github.com/restorehub-dev/restorehub-recipes/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Ready-made JSON presets for [Restore Hub](https://restorehub.net). Each file is a request body you can
send as-is to the v1 API (or paste into the dashboard). CI checks every file against the API's field rules.

| Folder | Endpoint | Scope |
|---|---|---|
| [verify-pages/](verify-pages) | `PUT /api/v1/servers/{id}/verify-page` | `verify-page:write` |
| [widgets/](widgets) | `PUT /api/v1/servers/{id}/widget` (dry-run first) | `widget:write` |
| [security/](security) | `PUT /api/v1/servers/{id}/security` | `servers:write` |
| [firewall/](firewall) | `POST /api/v1/servers/{id}/firewall`, one call per rule | `firewall:write` |

## Presets

**Verify pages**: `minimal-dark` (Discord blurple on near-black), `gaming-community` (green, particles), `brand-light` (black on white).
`backgroundEffect` is one of `NONE`, `PARTICLES`, `GRADIENT_WAVE`, `FIREWORKS`, `BOUNCING_LOGO`, `MATRIX_RAIN`.

**Widgets**
- `login-only`: sign-in button only, no auto-pull, no token sharing. Change `allowedOrigins`.
- `role-gated-store`: requests `guilds.members.read` so `/widget/membership` can see roles; webhooks for role changes. Pair with [restorehub-discord-gated-discounts](https://github.com/restorehub-dev/restorehub-discord-gated-discounts).
- `auto-join-backup-guild`: every sign-in joins the user to `autoPullTargetGuildId` with a role (it also re-adds people who left). Replace the example IDs.

Widget PUT clears `webhookUrl` and `successRedirectUrl` when omitted, so include them if you use them.

**Security**
- `baseline`: VPN block, alt detection, Turnstile captcha, 7-day account age, Tor and known scammers blocked.
- `raid-lockdown`: everything on, 30-day account age, datacenters blocked. Use during an attack, then go back to baseline.
- `open-community`: captcha + alt detection, lets VPN users in.

**Firewall**: `block-tor-and-hosting-asns` (common hosting ASNs, for alt farms), `allow-office-ip` (template). Rule `type` is `IP`, `ASN`, `COUNTRY` or `USER_AGENT`; `action` is `BLOCK` or `ALLOW`.

## Apply

```bash
export RESTOREHUB_API_KEY=rh_...
scripts/apply.sh security security/baseline.json <serverId>
scripts/apply.sh widget widgets/login-only.json <serverId>     # shows the dry-run diff and asks before saving
scripts/apply.sh firewall firewall/block-tor-and-hosting-asns.json <serverId>   # needs jq
```

Or with the [GitHub Action](https://github.com/restorehub-dev/restorehub-github-action) `widget-dry-run` command.

## Contribute a preset

Add a JSON file in the right folder, run `npm test`, open a PR. Use example IDs (`111111111111111111`) and `example.com`, never real ones.

MIT License.
