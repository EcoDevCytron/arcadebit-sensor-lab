#!/bin/sh
# Simulator tests: sh tests/run_sim.sh <steps.json> [outdir] [extra.ts ...]
# needs the MakeCode toolchain in node_modules and Edge/Chrome (BROWSER)
set -e
cd "$(dirname "$0")/.."
STEPS=$1; OUT=${2:-tests/out}; shift; [ $# -gt 0 ] && shift
# the skill sits next to this project, or in a sibling category folder ("../../ARCADEBIT Infra/...")
SK=${SKILL_TOOLS:-$(for d in ../ArcadeBit_GameDev_Skill ../../*/ArcadeBit_GameDev_Skill; do [ -d "$d" ] && { echo "$d"; break; }; done)/arcadebit-gamedev/tools}
sh tests/simbuild.sh "$@"
export NODE_PATH=${NODE_PATH:-node_modules}
export BROWSER=${BROWSER:-"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"}
node "$SK/simrun.js" .sim/built/debug/binary.js "$OUT" 1 "$STEPS"
