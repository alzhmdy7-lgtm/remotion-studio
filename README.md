# Remotion Studio

بيئة Remotion قابلة لإعادة التثبيت والعمل محلياً على Windows 11. المشروع يبدأ بقالب تقني تجريبي فقط؛ لا يمثل هوية أو تصميم فيديو نهائي.

## المتطلبات
- Windows 11 بنظام x64.
- Node.js 22 LTS (الإصدار المحدد في `.nvmrc`). Remotion يتطلب Node 16 على الأقل؛ نستخدم Node 22 لبيئة الأدوات.
- Git وnpm.
- FFmpeg/ffprobe عند فحص ملفات الفيديو خارج آلية Remotion.

## التثبيت على Windows PowerShell
```powershell
nvm install 22.12.0
nvm use 22.12.0
node --version
npm --version
npm ci
```
إذا لم تستخدم nvm-windows، ثبّت Node.js 22 LTS يدوياً ثم افتح PowerShell جديداً.

## تشغيل Remotion Studio
```powershell
npm run dev
```
افتح عنوان localhost الذي يظهر في الطرفية. Composition الاختباري اسمه `StudioStarter`، ومقاسه الافتراضي 1920×1080 و30fps و6 ثوانٍ.

## إضافة Composition
1. أنشئ مكوناً داخل `src/`.
2. سجّله في `src/Root.tsx` باستخدام `Composition`.
3. ضع الصور والخطوط والصوت داخل `public/` واستخدم `staticFile()`.
4. اجعل كل حركة معتمدة على إطار Remotion؛ لا تستخدم CSS transitions/animations للرندر.

## معاينات فعلية قبل أي رندر نهائي
```powershell
npm run render:preview -- --composition=StudioStarter --duration=180 --count=20
node scripts/contact-sheet.mjs previews/StudioStarter
```
يمكن تحديد `--duration` بعدد الإطارات، و`--count` بين 2 و60. ولتحديد إطارات مخصصة عند الانتقالات استخدم `--frames=0,24,48,90,120,179` بدلاً من التوزيع التلقائي؛ يجب أن تكون الأرقام فريدة وضمن مدة الـComposition. تحفظ صور PNG الفعلية وContact Sheet بصيغة SVG في `previews/<composition>/`.

**بوابة اعتماد إلزامية:** اعرض الصور نفسها للمستخدم، وانتظر موافقته الصريحة في المحادثة. إذا طلب تعديلات، عدّل وأعد المعاينات. لا تعتبر الصمت موافقة. أمر `render:final` مقفول عمداً في هذا التهيئة ولا يشغّل رندراً.

## فحص ملف فيديو
```powershell
npm run inspect -- .\renders\output.mp4
```
يتطلب ذلك وجود `ffprobe` في PATH. تظهر رسالة خطأ صريحة إذا لم يكن متاحاً أو فشل الفحص.

## GitHub Actions
Workflow الفحص يعمل على Pull Requests وعمليات الدفع إلى فرع التهيئة. Workflow المعاينة منفصل ويُشغّل يدوياً من تبويب Actions عبر `Remotion Preview Frames`؛ حدّد Composition ومدته وعدد الإطارات، أو أدخل أرقام إطارات مخصصة مفصولة بفواصل لتغطية انتقالات محددة. يرفع صور PNG وContact Sheet وملف `frames.json` كـ Artifact لمدة 7 أيام. لا يوجد رندر نهائي تلقائي.

## الأصول
- `public/fonts`: الخطوط المرخصة محلياً.
- `public/images`: الصور.
- `public/logos`: الشعارات.
- `public/audio`: ملفات الصوت التي يضيفها المستخدم.
- `previews`: المعاينات المؤقتة.
- `renders`: مخرجات الفيديو.
لا تضع مفاتيح API أو أسراراً في Git.
