import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useData } from "../context/DataContext";
import ScholarshipApplyModal from "../components/scholarships/ScholarshipApplyModal";

export default function ScholarshipDetailPage() {
  const { slug } = useParams();
  const { scholarships = [] } = useData();
  const [showInternalApply, setShowInternalApply] = useState(false);
  const item = scholarships.find((entry) => (entry.slug || entry.id) === slug && entry.status === "published");
  if (!item) return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="text-xl font-bold">المنحة غير متاحة</h1><Link className="btn-primary mt-5 inline-flex rounded-xl px-5 py-3" to="/scholarships">العودة إلى المنح</Link></div>;
  const methods = Array.isArray(item.applicationMethods) ? item.applicationMethods : (item.applicationUrl ? ["external"] : []);
  return <div className="mx-auto max-w-4xl px-4 py-8 md:px-8">
    <Link to="/scholarships" className="text-sm text-gray-500">← جميع المنح</Link>
    <article className="card mt-5 rounded-2xl p-6 md:p-9">
      <span className="badge rounded-full px-3 py-1 text-xs">منحة دراسية</span>
      <h1 className="mt-3 font-display text-2xl font-extrabold" style={{ color: "var(--teal-900)" }}>{item.title}</h1>
      {item.provider && <p className="mt-2 text-gray-500">{item.provider}</p>}
      <div className="mt-6 space-y-6 text-sm leading-8 text-gray-600">
        {item.description && <section><h2 className="mb-2 font-bold text-gray-800">نبذة عن المنحة</h2><p className="whitespace-pre-line">{item.description}</p></section>}
        {item.eligibility && <section><h2 className="mb-2 font-bold text-gray-800">شروط الأهلية</h2><p className="whitespace-pre-line">{item.eligibility}</p></section>}
        {item.fields && <section><h2 className="mb-2 font-bold text-gray-800">التخصصات</h2><p>{item.fields}</p></section>}
        {item.countries && <section><h2 className="mb-2 font-bold text-gray-800">الدول المستهدفة</h2><p>{item.countries}</p></section>}
        {item.documents && <section><h2 className="mb-2 font-bold text-gray-800">المستندات المطلوبة</h2><p className="whitespace-pre-line">{item.documents}</p></section>}
        {item.deadline && <p><strong>آخر موعد للتقديم:</strong> {item.deadline}</p>}
      </div>
      <section className="mt-8 border-t pt-6" style={{ borderColor: "var(--line)" }}>
        <h2 className="mb-3 font-bold text-gray-800">طريقة التقديم</h2>
        <div className="flex flex-wrap gap-3">
          {methods.includes("external") && item.applicationUrl && <a href={item.applicationUrl} target="_blank" rel="noreferrer" className="btn-primary inline-flex rounded-xl px-6 py-3 text-sm font-bold">التقديم عبر الموقع الرسمي ↗</a>}
          {methods.includes("internal") && <button type="button" onClick={() => setShowInternalApply(true)} className="btn-primary inline-flex rounded-xl px-6 py-3 text-sm font-bold">التقديم عبر أرزاق</button>}
        </div>
        {!methods.some((method) => (method === "external" && item.applicationUrl) || method === "internal") && <p className="text-sm text-gray-500">لم يتم تحديد طريقة تقديم إلكترونية لهذه المنحة.</p>}
      </section>
    </article>
    {showInternalApply && methods.includes("internal") && <ScholarshipApplyModal scholarship={item} onClose={() => setShowInternalApply(false)} />}
  </div>;
}
