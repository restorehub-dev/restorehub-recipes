#!/usr/bin/env bash
# Apply a preset to a server. Usage: scripts/apply.sh <security|verify-page|widget|firewall> <file.json> <serverId>
# Needs RESTOREHUB_API_KEY with servers:write / verify-page:write / widget:write / firewall:write.
set -euo pipefail
kind=$1 file=$2 server=$3
api=${RESTOREHUB_API_URL:-https://api.restorehub.net/api/v1}
call() { curl -sS -w '\n%{http_code}\n' -X "$1" "$api$2" -H "Authorization: Bearer $RESTOREHUB_API_KEY" -H "content-type: application/json" -d "$3"; }
case $kind in
  security)    call PUT "/servers/$server/security" "$(cat "$file")" ;;
  verify-page) call PUT "/servers/$server/verify-page" "$(cat "$file")" ;;
  widget)      # always preview first; widget PUT clears webhookUrl/successRedirectUrl when omitted
               call PUT "/servers/$server/widget?dryRun=1" "$(cat "$file")"
               read -rp "Save these changes? [y/N] " ok; [[ $ok == y ]] && call PUT "/servers/$server/widget" "$(cat "$file")" ;;
  firewall)    jq -c '.[]' "$file" | while read -r rule; do call POST "/servers/$server/firewall" "$rule"; done ;;
  *) echo "unknown kind: $kind" >&2; exit 2 ;;
esac
