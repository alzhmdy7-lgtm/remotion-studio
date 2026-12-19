# Remotion Studio

بيئة Remotion قابلة لإعادة التثبيت والعمل محلياً على Windows 11. القالب المرئي `StudioStarter` فحص تقني فقط؛ ليس تصميماً نهائياً ولا يفرض فكرة فيديو.

## المتطلبات
- Windows 11 x64.
- Node.js 22.12.0 (الإصدار المثبت في `.nvmrc`) وnpm.
- Git.
- `ffprobe` اختياري لفحص ملفات الفيديو خارج Remotion.

## التثبيت والتشغيل
من PowerShell داخل مجلد المشروع:

```powershell
nvm install 22.12.0
nvm use 22.12.0
node --version
npm --version
npm ci
npm run dev
```

افتح عنوان localhost الذي يظهر في الطرفية. لا تنسخ `node_modules` من مشروع آخر؛ أعد إنشاءها دائماً باستخدام `npm ci`.

## هيكل الإنتاج
| المسار | المسؤولية |
|---|---|
| `src/scenes` | جذور المشاهد وتركيبها |
| `src/components` | مكونات مرئية قابلة لإعادة الاستخدام |
| `src/animations` | توقيت الإطارات ومنحنيات الحركة |
| `src/camera` | تحويلات الكاميرا ومساراتها والاهتزاز المحدود |
| `src/effects` | الانتقالات وأدوات SVG والمؤثرات |
| `src/typography` | النصوص وRTL والخطوط |
| `src/audio` | أدوات التوقيت والمزامنة للصوت الذي يقدمه المستخدم |
| `src/utils` | التحقق والمساعدات العامة |
| `public` | الصور والشعارات والخطوط والصوت |
| `previews` | إطارات المعاينة وContact Sheet |
| `renders` | ملفات الفيديو النهائية بعد الاعتماد |

### أدوات جاهزة
- `rangeProgress` و`rangeValue` و`secondsToFrames`: تحويل الزمن إلى إطارات وتدرج مضبوط.
- `motionEasing`: منحنيات دخول وخروج وحركة عامة.
- `cameraTransform` و`interpolateCamera`: كاميرا قابلة للتحكم عبر keyframes.
- `CameraRig`: يجمع حركة الكاميرا مع اهتزاز اختياري مضبوط.
- `CameraPath`: مسار كاميرا بإطارات مفتاحية مع منحنى easing اختياري.
- `ParticleField`: جسيمات SVG حتمية لا تعتمد على العشوائية أثناء الرندر.
- `StrokeReveal`: كشف تدريجي لمسارات SVG.
- `MaskReveal`: كشف العناصر بقناع متحرك بأربعة اتجاهات.
- `LightSweep`: انعكاس ضوئي متحرك للشعارات والعناصر.
- `handheldShake`: اهتزاز حتمي محدود؛ لا تستخدمه باستمرار أو للزينة.
- `transitionProgress`: غلاف دخول وخروج للمشهد.
- `SvgFrame` و`SvgPath`: عناصر SVG دقيقة قابلة لإعادة الاستخدام.
- `ArabicText`: حاوية RTL؛ أضف خطاً محلياً مرخصاً ومناسباً للمشروع.
- `validateWordTimings` و`activeWordAt`: فحص توقيت الكلمات وربطها بالإطارات. لا تنشئ تعليقاً صوتياً تلقائياً.
- `validateAssetManifest`: فحص بنية قائمة الأصول ومساراتها.
- `publicAsset`: حل مسار آمن نسبي إلى `public/` باستخدام `staticFile()`.
- `Layer`: طبقة مرئية مع تحكم في الموضع والحجم والدوران والشفافية.
- `SvgGeometry`: أشكال SVG هندسية (دائرة، مستطيل، قطع ناقص، خط، مضلع، ومسار) مع توقيت دخول وخروج مضبوط بالإطارات.
- `CaptionTrack`: عرض الكلمات بتوقيتها المقدم مع تمييز الكلمة الحالية.

جميع أدوات الحركة يجب أن تعتمد على frame من Remotion. تجنب CSS transitions وtimers وMath.random داخل المشاهد.

## إنشاء Composition
1. أنشئ مكون المشهد داخل `src/scenes` أو مكوناً مشتركاً داخل `src/components`.
2. سجل Composition في `src/Root.tsx` وحدد المقاس وFPS والمدة.
3. استخدم `useCurrentFrame()` و`useVideoConfig()` لتوليد الحركة.
4. أضف الأصول إلى `public/` واستدعها عبر `staticFile()`.
5. افحص التكوين بصرياً عبر المعاينات قبل أي رندر نهائي.

## المعاينات الفعلية — إلزامية
توليد 20 إطاراً موزعاً على الفيديو:

```powershell
npm run render:preview -- --composition=StudioStarter --duration=180 --count=20
node scripts/contact-sheet.mjs previews/StudioStarter
```

لتحديد نقاط انتقال بعينها:

```powershell
npm run render:preview -- --composition=StudioStarter --duration=180 --frames=0,24,48,72,90,120,150,179
```

ينتج السكربت صور PNG حقيقية وملف `frames.json`، وينشئ contact-sheet بصيغة SVG. تحفظ الملفات تحت `previews/<composition>/`.

**بوابة الموافقة:** يجب عرض الإطارات الفعلية للمستخدم ومراجعته لها وانتظار موافقة صريحة. إذا حدث تعديل بصري جوهري، أعد توليد المعاينات. الصمت أو تشغيل Workflow أو نجاح الفحص ليس موافقة.

## التحقق من المشروع والأصول

```powershell
npm run validate:project
npm run validate:assets
```

يقرأ فاحص الأصول الملف `assets.manifest.json` ويتحقق من المسارات والملفات الموجودة داخل `public/`. أضف كل أصل إلى القائمة قبل اعتماده في مشهد؛ الأصول المطلوبة المفقودة تؤدي إلى فشل الفحص، ويمكن تعريف أصل اختياري باستخدام `required: false`. يجب أن يحتوي كل عنصر على `id` و`path` و`kind` (`image` أو `video` أو `audio` أو `font` أو `logo`). يفحص المدقق كذلك الروابط الرمزية التي قد تشير إلى خارج `public/`.

## فحص الفيديو
```powershell
npm run inspect -- .\renders\output.mp4
```

يتطلب `ffprobe` في PATH، ويعرض المدة والأبعاد وFPS والترميز ومسارات الصوت المتاحة. خيارات المقارنة اختيارية، والمدة بالثواني. إذا لم يوجد FFprobe أو فشل التنفيذ، سيظهر خطأ صريح.

## الفحوص
```powershell
npm test
npm run typecheck
npm run compositions
```

## GitHub Actions
- Workflow التحقق يعمل على تغييرات الفرع/طلبات الدمج ويشغل تثبيتاً نظيفاً وفحوص TypeScript وRemotion.
- Workflow المعاينة يدوي من تبويب Actions باسم **Remotion Preview Frames**.
- اختر Composition والمدة وعدد الإطارات أو قائمة إطارات مخصصة.
- تُرفع PNG وContact Sheet وmanifest كـ Artifact لمدة سبعة أيام.
- لا يوجد رندر نهائي تلقائي عند push أو PR.

تشغيل المعاينة: افتح [Remotion Preview Frames](https://github.com/alzhmdy7-lgtm/remotion-studio/actions/workflows/preview-frames.yml) ثم اختر Run workflow.

## الأصول والخطوط
- `public/fonts`: ملفات خطوط مرخصة محلياً.
- `public/images`: صور.
- `public/logos`: شعارات.
- `public/audio`: ملفات صوت يضيفها المستخدم.
- لا تضع مفاتيح API أو أسراراً داخل المستودع.
- لا تستبدل خط الهوية بخط عشوائي، ولا تستخدم أصولاً غير موجودة أو placeholders.

## ملاحظات Windows
- استخدم Node 22.12.0 لتطابق بيئة CI.
- إذا ظهر خطأ حزم، تحقق أولاً من `node --version` ثم نفّذ `npm ci`.
- إذا تعذر فحص ملف فيديو، تحقق من تثبيت FFmpeg وإضافة مجلد `bin` إلى PATH.
- لا تحتاج إلى Vercel لتشغيل هذا المستودع أو رندر GitHub Actions.

## الرندر النهائي
أمر `npm run render:final` مقفول عمداً في هذا التهيئة. لا يتم فتحه أو تشغيله إلا بعد مراجعة المستخدم للمعاينات وموافقته الصريحة في المحادثة. لا تعتبر نجاح الاختبارات التقنية إذناً بالرندر النهائي.
