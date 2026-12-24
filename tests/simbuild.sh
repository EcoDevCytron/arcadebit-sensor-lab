#!/bin/sh
# Simulator build: sh tests/simbuild.sh [extra.ts ...]
# Like the ARCADE:BIT skill's simbuild.sh, but keeps the Jacdac packages:
# only the hardware package is swapped for tests/simstub.ts.
set -e
cd "$(dirname "$0")/.."
SIM=.sim
mkdir -p $SIM
rm -f $SIM/*.ts
cp *.ts $SIM/
cp tests/simstub.ts $SIM/zz_simstub.ts
cp tests/simkeys.ts $SIM/keys.ts
# the sim board has no nrf52 pin names
sed -i "s/DAL.P0_6/6/; s/DAL.P1_8/40/" $SIM/main.ts
EXTRA=""
for f in "$@"; do cp "$f" "$SIM/"; EXTRA="$EXTRA $(basename "$f")"; done
node -e '
const fs = require("fs"), [extra] = process.argv.slice(1)
const j = JSON.parse(fs.readFileSync("pxt.json", "utf8"))
delete j.dependencies["hw---arcadebit"]
j.dependencies.game = "*"
j.files = ["zz_simstub.ts"].concat(j.files, extra.split(" ").filter(x => x))
fs.writeFileSync(".sim/pxt.json", JSON.stringify(j, null, 4))
' "$EXTRA"
[ -e $SIM/node_modules ] || cmd //c "mklink /J .sim\\node_modules node_modules" >/dev/null
cd $SIM
[ -d pxt_modules ] || npx pxt install >/dev/null
npx pxt build 2>&1 | grep -v "^  target\|^  pxt-core\|^Using\|^building" || true
ls -la built/debug/binary.js
