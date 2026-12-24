import { useEffect, useState } from "react";
import { subscribeToJobApplications, updateJobApplicationStatus } from "../../firebase/applicationsService";

const statusLabels = { new: "جديد", reviewing: "قيد المراجعة", accepted: "مقبول", rejected: "مرفوض" };
const statusStyles = { new: "bg-blue-50 text-blue-700", reviewing: "bg-amber-50 text-amber-700", accepted: "bg-green-50 text-green-700", rejected: "bg-red-50 text-red-700" };
export default function AdminApplicationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    const unsubscribe = subscribeToJobApplications((rows) => { setItems(rows); setLoading(false); setError(""); }, () => { setError("تعذر تحميل الطلبات. تحقق من صلاحيات Firestore."); setLoading(false); });
    return unsubscribe;
  }, []);
  async function changeStatus(id, status) {
    try { await updateJobApplicationStatus(id, status); }
    catch { setError("تعذر تحديث حالة الطلب."); }
  }
  const visible = filter === "all" ? items : items.filter((item) => item.status === filter);
  return <section>
    <header className="mb-5"><h1 className="font-display text-xl font-extrabold" style={{ color: "var(--teal-900)" }}>طلبات التوظيف الواردة</h1><p className="mt-1 text-xs text-gray-500">الطلبات المرسلة عبر نموذج أرزاق الداخلي. لا تظهر بيانات المتقدمين للعامة.</p></header>
    <div className="mb-4 flex flex-wrap items-center gap-2"><label htmlFor="application-filter" className="text-sm font-semibold">تصفية الحالة</label><select id="application-filter" value={filter} onChange={(e)=>setFilter(e.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option value="all">كل الطلبات</option>{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><span className="text-xs text-gray-400">الإجمالي: {items.length}</span></div>
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <p className="py-12 text-center text-sm text-gray-500">جارٍ تحميل الطلبات...</p> : visible.length ? <div className="space-y-3">{visible.map((item)=><article key={item.id} className="card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold text-gray-800">{item.fullName}</h2><p className="mt-1 text-sm text-gray-500">{item.jobTitle} — {item.organizationName}</p><p className="mt-1 text-xs text-gray-400">{item.submittedAt?.toDate ? item.submittedAt.toDate().toLocaleString("ar") : "وقت الإرسال غير متاح"}</p></div><span className={"rounded-full px-3 py-1 text-xs font-bold "+(statusStyles[item.status] || "bg-gray-100 text-gray-600")}>{statusLabels[item.status] || item.status}</span></div>
      <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2"><p><span className="text-gray-400">البريد: </span><a className="text-teal-700" href={"mailto:"+item.email}>{item.email}</a></p><p><span className="text-gray-400">الهاتف: </span><a className="text-teal-700" dir="ltr" href={"tel:"+item.phone}>{item.phone}</a></p></div>
      {item.message && <p className="mt-3 whitespace-pre-line rounded-xl bg-gray-50 p-3 text-sm leading-7 text-gray-700">{item.message}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2"><label className="text-xs font-semibold" htmlFor={"status-"+item.id}>حالة الطلب</label><select id={"status-"+item.id} value={item.status} onChange={(e)=>changeStatus(item.id,e.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"><option value="new">جديد</option><option value="reviewing">قيد المراجعة</option><option value="accepted">مقبول</option><option value="rejected">مرفوض</option></select></div>
    </article>)}</div> : <div className="card rounded-2xl p-10 text-center text-sm text-gray-500">لا توجد طلبات في هذه القائمة.</div>}
  </section>;
}
