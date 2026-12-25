import { useState } from "react";
import { useData } from "../../context/DataContext";
import ConfirmDeleteButton from "../../components/common/ConfirmDeleteButton";

const blank = { title: "", provider: "", description: "", eligibility: "", fields: "", countries: "", deadline: "", documents: "", applicationUrl: "", applicationMethods: ["external"], status: "draft" };
const input = "w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm";
export default function AdminScholarshipsPage() {
  const { scholarships = [], addScholarship, updateScholarship, deleteScholarship } = useData();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const start = (item = null) => { setEditing(item); setForm(item ? { ...blank, ...item, applicationMethods: item.applicationMethods || (item.applicationUrl ? ["external"] : []) } : blank); setOpen(true); };
  const toggleMethod = (method) => set("applicationMethods", form.applicationMethods.includes(method) ? form.applicationMethods.filter((value) => value !== method) : [...form.applicationMethods, method]);
  async function save(event) {
    event.preventDefault();
    const payload = { ...form, slug: (form.title || "").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") };
    if (editing) await updateScholarship(editing.id, payload); else await addScholarship(payload);
    setOpen(false); setEditing(null); setForm(blank);
  }
  return <div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className="font-display text-xl font-extrabold" style={{ color: "var(--teal-900)" }}>إدارة المنح الدراسية</h1><p className="mt-1 text-xs text-gray-500">إدارة بيانات المنح وطرق التقديم لكل منحة بشكل مستقل.</p></div><button onClick={() => start()} className="btn-primary rounded-xl px-4 py-2.5 text-sm font-bold">+ إضافة منحة</button></div>
    <div className="card overflow-x-auto rounded-2xl"><table className="admin-table w-full text-sm"><thead><tr><th>المنحة</th><th>الجهة المانحة</th><th>آخر موعد</th><th>الحالة</th><th>الإجراءات</th></tr></thead><tbody>{scholarships.map((item) => <tr key={item.id}><td className="font-semibold">{item.title}</td><td>{item.provider || "—"}</td><td>{item.deadline || "—"}</td><td>{item.status === "published" ? "منشورة" : "مسودة"}</td><td><div className="flex gap-2"><button onClick={() => start(item)} className="btn-outline rounded-lg px-3 py-1.5 text-xs">تعديل</button><ConfirmDeleteButton onConfirm={() => deleteScholarship(item.id)} /></div></td></tr>)}</tbody></table>{!scholarships.length && <p className="p-8 text-center text-sm text-gray-400">لا توجد منح بعد.</p>}</div>
    {open && <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3" onClick={() => setOpen(false)}><div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
      <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">{editing ? "تعديل المنحة" : "إضافة منحة"}</h2><button onClick={() => setOpen(false)} aria-label="إغلاق">×</button></div>
      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2"><label className="text-xs font-semibold">اسم المنحة<input required className={input+" mt-1"} value={form.title} onChange={(e)=>set("title",e.target.value)} /></label><label className="text-xs font-semibold">الجهة المانحة<input className={input+" mt-1"} value={form.provider} onChange={(e)=>set("provider",e.target.value)} /></label><label className="text-xs font-semibold">آخر موعد<input type="date" className={input+" mt-1"} value={form.deadline} onChange={(e)=>set("deadline",e.target.value)} /></label><label className="text-xs font-semibold">الدول المستهدفة<input className={input+" mt-1"} value={form.countries} onChange={(e)=>set("countries",e.target.value)} /></label><label className="text-xs font-semibold md:col-span-2">التخصصات<input className={input+" mt-1"} value={form.fields} onChange={(e)=>set("fields",e.target.value)} /></label></div>
        <label className="block text-xs font-semibold">الوصف<textarea rows="3" className={input+" mt-1"} value={form.description} onChange={(e)=>set("description",e.target.value)} /></label><label className="block text-xs font-semibold">شروط الأهلية<textarea rows="3" className={input+" mt-1"} value={form.eligibility} onChange={(e)=>set("eligibility",e.target.value)} /></label><label className="block text-xs font-semibold">المستندات المطلوبة<textarea rows="2" className={input+" mt-1"} value={form.documents} onChange={(e)=>set("documents",e.target.value)} /></label>
        <label className="block text-xs font-semibold">رابط التقديم الرسمي<input type="url" dir="ltr" className={input+" mt-1"} value={form.applicationUrl} onChange={(e)=>set("applicationUrl",e.target.value)} placeholder="https://" /></label>
        <fieldset className="rounded-xl border border-gray-200 p-3"><legend className="px-1 text-xs font-bold">طرق التقديم لهذه المنحة</legend><div className="flex flex-wrap gap-4 text-sm"><label><input type="checkbox" checked={form.applicationMethods.includes("external")} onChange={()=>toggleMethod("external")} /> رابط خارجي</label><label><input type="checkbox" checked={form.applicationMethods.includes("internal")} onChange={()=>toggleMethod("internal")} /> تقديم عبر أرزاق</label></div></fieldset>
        <label className="block text-xs font-semibold">حالة النشر<select className={input+" mt-1"} value={form.status} onChange={(e)=>set("status",e.target.value)}><option value="draft">مسودة</option><option value="published">منشورة</option><option value="paused">موقوفة</option></select></label>
        <div className="flex gap-2 border-t pt-4"><button className="btn-primary rounded-xl px-5 py-2.5 text-sm font-bold" type="submit">حفظ</button><button type="button" onClick={()=>setOpen(false)} className="btn-outline rounded-xl px-5 py-2.5 text-sm">إلغاء</button></div>
      </form>
    </div></div>}
  </div>;
}
