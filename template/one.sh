#!/bin/bash
# Runs one heavy job at a time (renders, speech recognition): bash one.sh <command...>. Others wait for their turn.
# shortcut: a force-killed job leaves .busy behind; remove that empty folder by hand if nothing is running.
L="$(cd "$(dirname "$0")" && pwd)/.busy"; n=0
until mkdir "$L" 2>/dev/null; do sleep 2; n=$((n+2)); [ $n -ge 540 ] && { echo "still busy after 9 min, try again"; exit 75; }; done
trap 'rmdir "$L"' EXIT; "$@"
