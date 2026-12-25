# أرزاق | ARZAQ — الوثيقة التقنية (Firebase Architecture)

هذه الوثيقة تكمّل النموذج الأولي (`index.html`) وتوثّق كل ما يلزم لربط الواجهة الأمامية بـ Firebase كخدمة Backend وحيدة، دون أي حسابات مستخدمين وبدون أي خادم تقليدي.

---

## 1. مبدأ النظام
- لا يوجد Register / Login / Profile لزوار الموقع أو للشركات.
- طرق التقديم على الوظائف تُحدد لكل إعلان: واتساب أو رابط خارجي أو تقديم داخلي، ويمكن الجمع بين الطرق المدعومة.
- المنح الدراسية لها مجموعة مستقلة وطرق تقديم خارجية أو داخلية محددة لكل منحة.
- Firebase Authentication يُستخدم فقط لحسابين إداريين: **Main Admin** و **Ads Admin** (عبر custom claims).
- كل البيانات العامة (وظائف، تصنيفات، مدن، جهات، إعلانات، إحصائيات) تُخزَّن في Firestore.

---

## 2. مخطط Firestore (Schema)

```
jobs (collection)
  {jobId}
    jobTitle: string
    organizationName: string
    organizationLogo: string (Storage URL)
    category: string
    city: string
    workMode: "حضوري" | "عن بُعد" | "هجين"
    jobType: "دوام كامل" | "دوام جزئي" | "تدريب" | "عقد مؤقت"
    experienceLevel: string
    salary: string | null
    description: string
    responsibilities: string[]
    requirements: string[]
    skills: string[]
    languages: string[]
    benefits: string[]
    applicationMethods: ["whatsapp" | "external" | "internal"] (optional; legacy defaults to whatsapp)
    applicationUrl: string (optional)
    whatsappNumber: string (optional; per-job override)
    publishDate: timestamp
    expiryDate: timestamp
    featured: boolean
    status: "draft" | "published" | "paused" | "archived"
    slug: string (unique, indexed)
    createdAt: timestamp
    updatedAt: timestamp

scholarships (collection)
  {scholarshipId}
    title, provider, description, eligibility, fields, countries, documents: string
    deadline: date string
    applicationUrl: string
    applicationMethods: ["external" | "internal"]
    status: "draft" | "published" | "paused"
    slug: string
    createdAt, updatedAt: timestamp

job_applications (collection)
  {applicationId}
    jobId, jobTitle, organizationName: string
    fullName, email, phone, message: string
    status: "new" | "reviewing" | "accepted" | "rejected"
    submittedAt, reviewedAt: timestamp
    -- Personal data: visible only to Main Admin; public create is validated.

scholarship_applications (collection)
  {applicationId}
    scholarshipId, scholarshipTitle, provider: string
    fullName, email, phone, message: string
    status: "new" | "reviewing" | "accepted" | "rejected"
    submittedAt, reviewedAt: timestamp
    -- Personal data: visible only to Main Admin; public create is validated.

categories (collection)
  {categoryId}: { name, slug, order }

cities (collection)
  {cityId}: { name, slug }

organizations (collection)
  {orgId}: { name, logo (Storage URL), description, website }

advertisements (collection)
  {adId}: { title, imageUrl (Storage URL), targetUrl, active, startDate, endDate }

advertisement_placements (collection)
  {placementId}: { adId, page, position, priority }

advertisement_impressions (collection)   -- write-only, no personal data
  {eventId}: { adId, page, timestamp }

advertisement_clicks (collection)        -- write-only, no personal data
  {eventId}: { adId, page, timestamp }

job_views (collection)                   -- write-only analytics, no personal data
  {eventId}: { jobId, timestamp, referrer? }

whatsapp_clicks (collection)             -- write-only analytics, no personal data
  {eventId}: { jobId, timestamp }
  -- NOTE: applicant name/phone are NEVER written here. They only ever
  -- leave the browser inside the wa.me deep link sent to WhatsApp.

admins (collection, metadata only — optional)
  {uid}: { displayName, role: "main" | "ads", createdAt }
```

---

## 3. أدوار Firebase Authentication

| الدور | الوصول | آلية التمييز |
|---|---|---|
| Main Admin | `/admin` — إدارة المحتوى والوظائف والمنح وطلبات التقديم | مستند `admins/{uid}` بحقل `role: "main"` |
| Ads Admin | `/ads-admin` — إدارة الإعلانات ومواضعها فقط | مستند `admins/{uid}` بحقل `role: "ads"` |
| الزوار | قراءة عامة فقط، بلا تسجيل دخول | بدون Auth |

يقرأ التطبيق دور المشرف من مستند `admins/{uid}` بعد تسجيل الدخول عبر Firebase Authentication. يجب إنشاء مستندات المشرفين يدوياً ومنح الدور المناسب من بيئة إدارية موثوقة.

---

## 4. Firestore Security Rules

القواعد التنفيذية لهذا الفرع موجودة في `firestore.rules`. تستخدم هذه القواعد مستند `admins/{uid}` لتحديد الدور بما يتوافق مع `src/firebase/authService.js`.

- الزائر يستطيع إنشاء طلب توظيف أو طلب منحة جديد فقط، مع تحقق صارم من الحقول والأطوال والحالة ووقت الخادم.
- قراءة طلبات التوظيف أو تعديلها أو حذفها محصورة بالمشرف العام.
- بيانات الوظائف والمنح المنشورة قابلة للقراءة العامة؛ إدارتها للمشرف العام.
- إدارة الإعلانات لمشرف الإعلانات؛ أما الإحصائيات فكتابتها عامة وقراءتها إدارية.
- مستند المشرف قابل للقراءة من صاحبه فقط، ولا يمكن إنشاء أو تعديل مستندات المشرفين من العميل.

نشر القواعد: `npx firebase-tools deploy --only firestore:rules --project arzaq-platform` بعد تسجيل الدخول ومراجعة الصلاحيات. لا تعتبر حماية الطلبات نافذة قبل نشر هذه القواعد على مشروع Firebase الفعلي. فعّل Firebase App Check للحد من إساءة استخدام واجهة الكتابة العامة.

---

## 5. Storage Security Rules (مسودة)

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /organizations/{allPaths=**} { allow read: if true; allow write: if request.auth != null; }
    match /ads/{allPaths=**}           { allow read: if true; allow write: if request.auth != null; }
  }
}
```

---

## 6. Firebase Functions (اختياري لكنه مُستحسن)

- `logAnalyticsEvent` (Callable/HTTP): يستقبل `{jobId, type}` ويكتب إلى `job_views` أو `whatsapp_clicks` — طبقة تحقق خفيفة قبل الكتابة المباشرة من العميل.
- `setAdminRole` (Callable, قابل للاستدعاء من Main Admin فقط): يضبط custom claims لمشرف جديد.
- `onJobWrite` (Firestore Trigger): يحدّث `updatedAt` تلقائيًا ويتحقق من تفرّد الـ `slug`.

---

## 7. الفهرسة (Indexes) المطلوبة في Firestore

- `jobs`: مركّب على (`status`, `featured`, `publishDate` DESC) لصفحة الوظائف المميزة.
- `jobs`: مركّب على (`status`, `category`, `publishDate` DESC).
- `jobs`: مركّب على (`status`, `city`, `publishDate` DESC).
- `jobs`: حقل `slug` (unique lookup لصفحة `/jobs/[slug]`).

> بحث النص الحر (title/skills/description) لا يدعمه Firestore native بكفاءة لمجموعات بيانات كبيرة؛ الحل الموصى به عند النمو هو فهرسة خارجية (Algolia/Typesense) تُغذّى من `onJobWrite`. النموذج الحالي يستخدم فلترة من جهة العميل، وهي كافية لحجم بيانات صغير-متوسط.

---

## 8. SEO

- كل وظيفة تُقدَّم عبر SSR/SSG (Next.js على Firebase Hosting + Cloud Functions أو `output: export` مع ISR بديل) بحيث تُفهرَس محركات البحث المسار `/jobs/[slug]` مباشرة.
- `<title>` و meta description ديناميكيان من `jobTitle` + `organizationName` + `city`.
- بيانات مهيكلة (Structured Data) بنوع `JobPosting` (schema.org) لكل صفحة وظيفة، مبنية من نفس حقول Firestore.
- Sitemap ديناميكي يُولَّد من مجموعة `jobs` (الوظائف المنشورة فقط).

---

## 9. تسلسل التنفيذ الموصى به

1. تهيئة مشروع Firebase (Firestore + Auth + Storage + Hosting + Functions).
2. إنشاء المجموعات (collections) أعلاه وتحميل بيانات أولية (categories, cities).
3. نشر Security Rules (Firestore + Storage) كما هو موضّح أعلاه.
4. إنشاء حساب Main Admin يدويًا في Firebase Auth Console + تعيين `role: "main"` عبر Function.
5. بناء واجهات `/admin` و `/ads-admin` (نماذج CRUD) مرتبطة بـ Firestore عبر الـ SDK.
6. ربط صفحات الزوار (`/`, `/jobs`, `/jobs/[slug]`, ...) بقراءات Firestore الحقيقية بدل البيانات الوهمية في `index.html`.
7. تفعيل أحداث `job_views` و `whatsapp_clicks` من صفحة الوظيفة ومودال التقديم.
8. اختبار تدفق واتساب على Android وiPhone وDesktop.
9. ربط SSR/SSG + structured data + sitemap.
10. النشر عبر Firebase Hosting وربط الدومين.

---

## 10. بيانات التواصل الرسمية للمنصة

- رقم واتساب المنصة: `+967 785 146 275`.
- البريد الإلكتروني الرسمي: `arzaq.jobs@gmail.com`.
- مصدر بيانات التواصل في الواجهة: `src/utils/platformContact.js`.
- تستخدم صفحات «من نحن» و«تواصل معنا» والتذييل هذه القيم المركزية لإنشاء روابط واتساب والبريد المباشرة.
- قد يحتوي إعلان وظيفة بعينه على `whatsappNumber` مخصص لصاحب العمل؛ عند وجوده يُستخدم لتوجيه طلبات التقديم لذلك الإعلان، وإلا يُستخدم رقم واتساب المنصة.
