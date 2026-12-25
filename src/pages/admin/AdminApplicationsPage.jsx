import { useEffect, useState } from "react";
import { subscribeToApplications, updateApplicationStatus } from "../../firebase/applicationsService";

const statusLabels = { new: "جديد", reviewing: "قيد المراجعة", accepted: "مقبول", rejected: "مرفوض" };
const statusStyles = { new: "bg-blue-50 text-blue-700", reviewing: "bg-amber-50 text-amber-700", accepted: "bg-green-50 text-green-700", rejected: "bg-red-50 text-red-700" };
export default function AdminApplicationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  useEffect(() => {
    const unsubscribe = subscribeToApplications((rows) => { setItems(rows); setLoading(false); setError(""); }, () => { setError("تعذر تحميل الطلبات. تحقق من صلاحيات Firestore."); setLoading(false); });
    return unsubscribe;
  }, []);
  async function changeStatus(item, status) {
    try { await updateApplicationStatus(item.type, item.id, status); }
    catch { setError("تعذر تحديث حالة الطلب."); }
  }
  const visible = items.filter((item) => (filter === "all" || item.status === filter) && (typeFilter === "all" || item.type === typeFilter));
  return <section>
    <header className="mb-5"><h1 className="font-display text-xl font-extrabold" style={{ color: "var(--teal-900)" }}>طلبات التقديم الواردة</h1><p className="mt-1 text-xs text-gray-500">طلبات الوظائف والمنح المرسلة عبر نماذج أرزاق الداخلية. لا تظهر بيانات المتقدمين للعامة.</p></header>
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm font-semibold">النوع<select value={typeFilter} onChange={(e)=>setTypeFilter(e.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option value="all">الكل</option><option value="job">وظائف</option><option value="scholarship">منح</option></select></label>
      <label className="flex items-center gap-2 text-sm font-semibold">الحالة<select value={filter} onChange={(e)=>setFilter(e.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option value="all">كل الحالات</option>{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <span className="text-xs text-gray-400">الإجمالي: {items.length}</span>
    </div>
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <p className="py-12 text-center text-sm text-gray-500">جارٍ تحميل الطلبات...</p> : visible.length ? <div className="space-y-3">{visible.map((item)=><article key={item.type+":"+item.id} className="card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="mb-1 flex flex-wrap items-center gap-2"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold text-gray-600">{item.type === "job" ? "طلب وظيفة" : "طلب منحة"}</span><h2 className="font-bold text-gray-800">{item.fullName}</h2></div><p className="mt-1 text-sm text-gray-500">{item.type === "job" ? item.jobTitle : item.scholarshipTitle} — {item.type === "job" ? item.organizationName : (item.provider || "أرزاق")}</p><p className="mt-1 text-xs text-gray-400">{item.submittedAt?.toDate ? item.submittedAt.toDate().toLocaleString("ar") : "وقت الإرسال غير متاح"}</p></div><span className={"rounded-full px-3 py-1 text-xs font-bold "+(statusStyles[item.status] || "bg-gray-100 text-gray-600")}>{statusLabels[item.status] || item.status}</span></div>
      <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2"><p><span className="text-gray-400">البريد: </span><a className="text-teal-700" href={"mailto:"+item.email}>{item.email}</a></p><p><span className="text-gray-400">الهاتف: </span><a className="text-teal-700" dir="ltr" href={"tel:"+item.phone}>{item.phone}</a></p></div>
      {item.message && <p className="mt-3 whitespace-pre-line rounded-xl bg-gray-50 p-3 text-sm leading-7 text-gray-700">{item.message}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2"><label className="text-xs font-semibold" htmlFor={"status-"+item.type+"-"+item.id}>حالة الطلب</label><select id={"status-"+item.type+"-"+item.id} value={item.status} onChange={(e)=>changeStatus(item,e.target.value)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs">{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></div>
    </article>)}</div> : <div className="card rounded-2xl p-10 text-center text-sm text-gray-500">لا توجد طلبات في هذه القائمة.</div>}
  </section>;
}
