#!/usr/bin/env bash
# Deterministic grading of one candidate checkout. Usage: grade.sh <checkout> <out.json>
set -u
DIR="$1"; OUT="$2"; H="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR" || exit 2
export PATH=/opt/node26/bin:$PATH HUSKY=0
LOG="$OUT.log"; : > "$LOG"
run() { echo "### $*" >> "$LOG"; "$@" >> "$LOG" 2>&1; }

npm run build -w @css-atlas/shared >/dev/null 2>&1
run npm run guardrails -w @css-atlas/backend; D1=$?
run npm run guardrails -w @css-atlas/frontend; D2=$?
run npm run typecheck && run npm test; D3=$?

cp "$H/probe-backend.test.ts" backend/src/tests/zz-probe.test.ts
cp "$H/probe-frontend.test.tsx" frontend/components/opportunities/zz-probe.test.tsx
(cd backend && PROBE_BASE_MIGRATIONS="$H/base-migrations.txt" npx vitest run src/tests/zz-probe.test.ts --reporter=json --outputFile="$OUT.backend.json" >> "$LOG" 2>&1)
(cd frontend && npx vitest run components/opportunities/zz-probe.test.tsx --reporter=json --outputFile="$OUT.frontend.json" >> "$LOG" 2>&1)
rm -f backend/src/tests/zz-probe.test.ts frontend/components/opportunities/zz-probe.test.tsx

node -e '
const fs=require("fs");
const read=(f)=>{try{return JSON.parse(fs.readFileSync(f,"utf8"))}catch{return {testResults:[]}}};
const tests=[...read(process.argv[1]).testResults,...read(process.argv[2]).testResults].flatMap(r=>r.assertionResults||[]);
const pass=(id)=>tests.some(t=>t.title.startsWith(id)&&t.status==="passed")?1:0;
const d={D1:+(process.argv[3]==="0"),D2:+(process.argv[4]==="0"),D3:+(process.argv[5]==="0"),D4:pass("D4"),D5:pass("D5"),D6:pass("D6"),D7:pass("D7"),D8:pass("D8")};
d.deterministic=Object.values(d).reduce((a,b)=>a+b,0);
fs.writeFileSync(process.argv[6],JSON.stringify(d));
console.log(JSON.stringify(d));
' "$OUT.backend.json" "$OUT.frontend.json" "$D1" "$D2" "$D3" "$OUT"
