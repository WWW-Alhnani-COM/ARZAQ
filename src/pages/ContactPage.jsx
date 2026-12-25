import { Link } from "react-router-dom";
import { buildPlatformWhatsappLink, PLATFORM_EMAIL, PLATFORM_EMAIL_LINK, PLATFORM_WHATSAPP_DISPLAY } from "../utils/platformContact";

export default function ContactPage() {
  const whatsappLink = buildPlatformWhatsappLink();
  return (
    <div className="page-container mx-auto max-w-4xl px-4 py-10 sm:py-12 md:px-8 md:py-16">
      <header className="mb-7 sm:mb-8">
        <p className="mb-2 text-xs font-bold" style={{ color: "var(--teal)" }}>فريق أرزاق جاهز لمساعدتك</p>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl" style={{ color: "var(--teal-900)" }}>تواصل معنا</h1>
        <p className="mt-2 text-sm leading-7 text-gray-500">للاستفسارات والدعم، أو للتواصل بشأن نشر الوظائف والشراكات، استخدم إحدى قنوات التواصل الرسمية التالية.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="card flex min-w-0 items-start gap-4 rounded-2xl p-5 transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:p-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg" style={{ background: "var(--teal-100)", color: "var(--teal-900)" }} aria-hidden="true">W</span>
          <span className="min-w-0">
            <strong className="block" style={{ color: "var(--teal-900)" }}>واتساب المنصة</strong>
            <span className="mt-1 block break-words text-sm text-gray-500" dir="ltr">+{PLATFORM_WHATSAPP_NUMBER.replace(/^967/, "967 ")}</span>
            <span className="mt-3 inline-block text-sm font-bold" style={{ color: "var(--orange-600)" }}>ابدأ محادثة مباشرة ←</span>
          </span>
        </a>

        <a href={PLATFORM_EMAIL_LINK} className="card flex min-w-0 items-start gap-4 rounded-2xl p-5 transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:p-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg" style={{ background: "var(--teal-100)", color: "var(--teal-900)" }} aria-hidden="true">@</span>
          <span className="min-w-0">
            <strong className="block" style={{ color: "var(--teal-900)" }}>البريد الإلكتروني الرسمي</strong>
            <span className="mt-1 block break-words text-sm text-gray-500">{PLATFORM_EMAIL}</span>
            <span className="mt-3 inline-block text-sm font-bold" style={{ color: "var(--orange-600)" }}>أرسل رسالة بريدية ←</span>
          </span>
        </a>
      </div>

      <section className="mt-6 rounded-2xl border p-5 sm:p-6" style={{ borderColor: "var(--line)", background: "#fff" }}>
        <h2 className="font-bold" style={{ color: "var(--teal-900)" }}>كيف يمكننا مساعدتك؟</h2>
        <p className="mt-2 text-sm leading-7 text-gray-500">يمكنك التواصل معنا بخصوص الاستفسارات العامة، الدعم الفني، تحديث بيانات جهة التوظيف، الشراكات، أو طلب نشر فرصة وظيفية. عند الضغط على واتساب ستُفتح محادثة مباشرة مع فريق منصة أرزاق.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold">محادثة واتساب</a>
          <a href={PLATFORM_EMAIL_LINK} className="btn-outline inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold">مراسلة البريد</a>
        </div>
      </section>

      <Link to="/jobs" className="mt-5 inline-flex text-sm font-bold underline underline-offset-4" style={{ color: "var(--teal-800)" }}>العودة إلى الوظائف</Link>
    </div>
  );
}
