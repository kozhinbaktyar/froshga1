ARDUEXEL BUSINESS - وەشانی جیاکراوە و PWA

فایلەکان:
- index.html: پەڕەی سەرەکی
- style.css: هەموو ستایلی CSS
- app.js: کۆدی سەرەکی JavaScript
- firebase.js: پەیوەندی Firebase Realtime Database
- manifest.webmanifest: ناسنامەی ئەپ و شێوازی دەرکەوتن
- sw.js: Service Worker بۆ پاشەکەوتکردنی فایلە بنەڕەتییەکان
- pwa.js: تۆمارکردنی Service Worker و پشتگیری دامەزراندن
- icon.svg: ئایکۆنی ئەپ

دامەزراندن:
1) هەموو فایلەکان لە هەمان فۆڵدەر دابنێ.
2) فۆڵدەرەکە لەسەر هاستێکی HTTPS وەک GitHub Pages یان Netlify بڵاو بکەرەوە.
3) لە مۆبایل لینکەکە بکەرەوە.
4) لە مێنیوی وێبگەڕەکە Install App یان Add to Home Screen هەڵبژێرە.

تێبینی گرنگ:
- PWA پێویستی بە HTTPS هەیە بۆ Service Worker.
- کۆدی Firebase لە براوزەرەوە دەخوێندرێتەوە؛ پاراستنی داتابەیس دەبێت لە Firebase Realtime Database Rules بە ڕێکخستنی دروست بێت. هیچ کات .read=true و .write=true بۆ داتای تایبەتی بەکارمەهێنە.
- وەشانی ئێستا بنەمای سیستەمەکە و هەمان localStorage/Firebase دەپارێزێت.
- فایلەکانی سەرەکی بۆ ئۆفڵاین cache دەکرێن، بەڵام Firebase و OCR/Barcode وەبەستە بە ئینتەرنێت و خزمەتگوزاری دەرەکییەکانن.
