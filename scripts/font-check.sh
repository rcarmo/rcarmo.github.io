#!/usr/bin/env bash
# Shared font probe. Awk consumes the full fc-list stream, avoiding SIGPIPE
# when a matching font appears early under set -o pipefail.
have_fonts() {
  command -v fc-list >/dev/null || return 1
  fc-list | awk 'BEGIN{IGNORECASE=1} /Inter/{found=1} END{exit !found}' >/dev/null || return 1
  fc-list | awk 'BEGIN{IGNORECASE=1} /JetBrains Mono/{found=1} END{exit !found}' >/dev/null
}
if [[ ${BASH_SOURCE[0]} == "$0" ]]; then
  set -euo pipefail
  have_fonts
fi
