import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../context/DataContext";

export default function ScholarshipsPage() {
  const { scholarships = [], loading } = useData();
  const [query, setQuery] = useState("");
  const items = useMemo(() => scholarships.filter((item) => item.status === "published" && (!query || [item.title, item.provider, item.description, item.countries, item.fields].join(" ").toLowerCase().includes(query.toLowerCase()))), [scholarships, query]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <header className="mb-7">
        <p className="mb-2 text-sm font-bold" style={{ color: "var(--orange-600)" }}>ARZAQ / المنح الدراسية</p>
        <h1 className="font-display text-2xl font-extrabold" style={{ color: "var(--teal-900)" }}>المنح الدراسية</h1>
        <p className="mt-2 text-sm text-gray-500">اكتشف فرص المنح المتاحة وتعرّف على شروطها ومواعيد التقديم.</p>
      </header>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم المنحة أو الجهة أو التخصص..." className="mb-6 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--teal-100)]" />
      {loading ? <p className="py-12 text-center text-sm text-gray-500">جارٍ تحميل المنح...</p> : items.length ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => <article key={item.id} className="card rounded-2xl p-5">
            <div className="mb-3 flex items-start justify-between gap-3"><span className="badge rounded-full px-3 py-1 text-xs">منحة دراسية</span>{item.deadline && <time className="text-xs text-gray-400">آخر موعد: {item.deadline}</time>}</div>
            <h2 className="font-display text-lg font-bold" style={{ color: "var(--teal-900)" }}>{item.title}</h2>
            {item.provider && <p className="mt-1 text-sm font-medium text-gray-500">{item.provider}</p>}
            <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm leading-7 text-gray-600">{item.description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-500">{item.countries && <span>الدول: {item.countries}</span>}{item.fields && <span>• التخصصات: {item.fields}</span>}</div>
            <Link to={`/scholarships/${item.slug || item.id}`} className="btn-primary mt-5 inline-flex rounded-xl px-4 py-2.5 text-sm font-bold">تفاصيل المنحة</Link>
          </article>)}
        </div>
      ) : <div className="card rounded-2xl p-10 text-center text-sm text-gray-500">لا توجد منح منشورة حاليًا.</div>}
    </div>
  );
}
