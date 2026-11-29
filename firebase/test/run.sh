#!/usr/bin/env bash
# يشغّل اختبارات قواعد Firestore + فحص الواجهة (Playwright) على محاكيات Firebase. يحتاج Java و Chrome.
set -e
cd "$(dirname "$0")" && npm i --silent && cd ..
npx -y firebase-tools emulators:exec --only auth,firestore --project demo-farfasha "cd test && node --test rules.test.mjs && node e2e-landing.mjs"
