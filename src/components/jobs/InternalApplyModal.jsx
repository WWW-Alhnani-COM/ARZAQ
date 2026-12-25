import { useState } from "react";
import { submitJobApplication } from "../../firebase/applicationsService";

const initial = { fullName: "", email: "", phone: "", message: "" };
const fieldClass = "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100";
export default function InternalApplyModal({ job, onClose }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.fullName.trim().length < 3) return setError("يرجى إدخال الاسم الكامل.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError("يرجى إدخال بريد إلكتروني صحيح.");
    if (!/^[0-9+\s()-]{7,20}$/.test(form.phone.trim())) return setError("يرجى إدخال رقم هاتف صحيح.");
    if (form.message.trim().length > 2000) return setError("الرسالة يجب ألا تتجاوز 2000 حرف.");
    setBusy(true);
    try {
      await submitJobApplication({ job, ...form });
      setSuccess(true);
    } catch (err) {
      setError(err?.code === "permission-denied" ? "تعذر إرسال الطلب. تحقق من إعدادات صلاحيات Firebase." : "تعذر إرسال الطلب حالياً. يرجى المحاولة لاحقاً.");
    } finally { setBusy(false); }
  }
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="internal-apply-title" className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 sm:rounded-2xl" onClick={(event) => event.stopPropagation()}>
      <div className="mb-5 flex items-start justify-between gap-3"><div><h2 id="internal-apply-title" className="font-display text-lg font-bold" style={{ color: "var(--teal-900)" }}>التقديم عبر أرزاق</h2><p className="mt-1 text-sm text-gray-500">{job.jobTitle} — {job.organizationName}</p></div><button type="button" onClick={onClose} aria-label="إغلاق" className="text-xl text-gray-400">×</button></div>
      {success ? <div className="rounded-xl bg-green-50 p-5 text-center"><p className="font-bold text-green-800">تم استلام طلبك بنجاح.</p><p className="mt-2 text-sm text-green-700">ستتم مراجعة الطلب من فريق أرزاق.</p><button type="button" onClick={onClose} className="btn-primary mt-5 rounded-xl px-6 py-2.5 text-sm font-bold">إغلاق</button></div> : <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">الاسم الكامل<input required minLength={3} maxLength={120} autoComplete="name" className={fieldClass+" mt-1.5"} value={form.fullName} onChange={(e)=>set("fullName",e.target.value)} /></label>
        <label className="block text-sm font-semibold">البريد الإلكتروني<input required type="email" maxLength={254} autoComplete="email" dir="ltr" className={fieldClass+" mt-1.5 text-left"} value={form.email} onChange={(e)=>set("email",e.target.value)} /></label>
        <label className="block text-sm font-semibold">رقم الهاتف<input required type="tel" maxLength={20} autoComplete="tel" dir="ltr" className={fieldClass+" mt-1.5 text-left"} value={form.phone} onChange={(e)=>set("phone",e.target.value)} /></label>
        <label className="block text-sm font-semibold">رسالة أو نبذة عنك (اختياري)<textarea maxLength={2000} rows={4} className={fieldClass+" mt-1.5"} value={form.message} onChange={(e)=>set("message",e.target.value)} /></label>
        <p className="text-xs leading-6 text-gray-500">بإرسال الطلب، توافق على مشاركة بياناتك مع فريق أرزاق لغرض مراجعة طلب التوظيف فقط.</p>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} type="submit" className="btn-primary w-full rounded-xl py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60">{busy ? "جارٍ إرسال الطلب..." : "إرسال طلب التوظيف"}</button>
      </form>}
    </section>
  </div>;
}
