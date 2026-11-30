#!/usr/bin/env bash
# Start the platform. Usage: ops/run.sh /etc/swm/swm.env   (python3 >= 3.10, standard library only, no pip packages)
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f "${1:-}" ] && { set -a; . "$1"; set +a; }
umask 077
python3 swm_platform.py migrate
exec python3 swm_platform.py
