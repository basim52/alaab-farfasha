# Firebase لألعاب فرفشة

مشروع مستقل خاص بالموقع: **alaab-farfasha-hub** (منفصل عن الأكاديمية وعن point-catcher).

- `firestore.rules`: العدادات تزيد +1 فقط، اللايك مستند واحد لكل مستخدم (`games/{id}/likes/{uid}`) ولازم يتغير معه العداد بنفس الدفعة، ولوحة الإحصائيات للمالك فقط (`basim5252@gmail.com` بإيميل موثّق).
- `firebase.json`: القواعد + تفعيل الدخول بقوقل (`firebase deploy --only auth`).
- بيانات الإعداد للمتصفح في `../fx/firebase-config.js` (قيم عامة، الحماية في القواعد).

## البيانات
| المسار | المحتوى | القراءة |
|---|---|---|
| `stats/site` | `entries` (دخولات، مرة لكل جلسة)، `signins` | عامة |
| `daily/YYYY-MM-DD` | `entries` بتوقيت الرياض | المالك |
| `users/{uid}` | `first`, `last`, `visits` (بدون اسم أو إيميل) | صاحبه + المالك |
| `games/{id}` | `views` (فتح صفحة اللعبة)، `plays` (بقي 20 ثانية يلعب)، `likes` | عامة |
| `games/{id}/likes/{uid}` | `at`, `uid` | صاحبه |

## النشر
```bash
cd firebase
npx -y firebase-tools deploy --only firestore,auth --project alaab-farfasha-hub --non-interactive
```

## الاختبار
`test/run.sh` (محاكيات محلية، ما تلمس المشروع الحقيقي): اختبارات القواعد + Playwright على 4 مقاسات، والصور في `docs/screenshots/landing/`.
