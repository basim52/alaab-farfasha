# ألعاب فرفشة 🎮

موقع واحد يجمع ألعاب [OpenGame](https://github.com/nexu-io/opengame) بعد تعريبها وضبطها للجوال والتابلت.

- `index.html` الصفحة الرئيسية: بحث + تصنيفات (الجميع/خفيفة/ألغاز/سباق/أكشن/قفز ومغامرة).
- `play.html?g=<id>` يشغّل اللعبة داخل إطار مع زر رجوع وملء الشاشة وطريقة اللعب.
- `games/<id>/` ملفات اللعبة من OpenGame (مع سطر يحمّل طبقة التعريب).
- `ar/shim.js` طبقة التعريب: تترجم نصوص الواجهة (DOM و Canvas) من قاموس، بدون تغيير منطق اللعبة.
- `i18n/` القواميس (`common.json` + `games/<id>.json`) والكتالوج `catalog.json`.
- `tools/build.py` يعيد بناء `games.json` والقواميس وينسخ الألعاب من نسخة OpenGame.

## الدفعات

انظر [BATCHES.md](BATCHES.md).

## الترخيص

الألعاب من OpenGame (© nexu-io) برخصة Apache 2.0، والتعديلات موضحة في [NOTICE](NOTICE). نص الرخصة في [LICENSE](LICENSE).
