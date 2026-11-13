"use client";

import { useEffect, useState } from "react";
import { Archive, Boxes, CheckCircle2, FileJson, FileSpreadsheet, FolderTree, Images, Layers, Loader2, Package } from "lucide-react";
import AdminHeader from "@/components/admin/AdminHeader";
import { adminApi } from "@/lib/adminApi";

interface Summary {
  products: number;
  activeProducts: number;
  categories: number;
  variants: number;
  images: number;
}

type FileKey = "all" | "products" | "variants" | "categories" | "json";

const SINGLE_FILES: { key: FileKey; title: string; text: string; icon: typeof Package }[] = [
  { key: "products", title: "Products (CSV)", text: "Every product with all details: prices, stock, flags, description, ingredients, image links.", icon: FileSpreadsheet },
  { key: "categories", title: "Categories (CSV)", text: "Every category with description, image link, status, sort order and product count.", icon: FolderTree },
  { key: "variants", title: "Sizes / Variants (CSV)", text: "One row for each size or option of every product, with its own price and stock.", icon: Layers },
  { key: "json", title: "Full backup (JSON)", text: "Complete copy of categories and products, including variants and images.", icon: FileJson },
];

/** Download a file from an admin endpoint (needs the login token, so a plain link won't work). */
async function downloadFile(path: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`/api${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || "Download failed");
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") || "")?.[1] || "download";
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
  return name;
}

export default function BulkDownloadPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [withImages, setWithImages] = useState(false);
  const [busy, setBusy] = useState<FileKey | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  useEffect(() => {
    adminApi.get<Summary>("/admin/export?file=summary").then(setSummary).catch(() => setSummary(null));
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const run = async (key: FileKey) => {
    if (busy) return;
    setBusy(key);
    setNotice(null);
    try {
      const name = await downloadFile(`/admin/export?file=${key}${key === "all" && withImages ? "&images=1" : ""}`);
      setNotice({ text: `Downloaded ${name}` });
    } catch (e) {
      setNotice({ text: e instanceof Error ? e.message : "Download failed", error: true });
    } finally {
      setBusy(null);
    }
  };

  const stats = [
    { label: "Products", value: summary?.products, sub: summary ? `${summary.activeProducts} active` : "", icon: Package },
    { label: "Categories", value: summary?.categories, sub: "", icon: FolderTree },
    { label: "Sizes / variants", value: summary?.variants, sub: "", icon: Layers },
    { label: "Product images", value: summary?.images, sub: "", icon: Images },
  ];

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#f7f9f8]">
      <AdminHeader title="Bulk Download" />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6 lg:p-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Bulk download</h2>
            <p className="mt-1 text-sm text-slate-500">
              Download the complete catalogue — every product and category with all details, including inactive ones.
            </p>
          </div>

          <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {stats.map(({ label, value, sub, icon: Icon }) => (
              <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><Icon size={18} /></span>
                  <p className="text-sm font-semibold text-slate-500">{label}</p>
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-950">{value ?? "—"}</p>
                {sub && <p className="text-xs text-slate-500">{sub}</p>}
              </div>
            ))}
          </section>

          {/* Main action: everything in one ZIP */}
          <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-4">
                <span className="h-fit rounded-2xl bg-emerald-700 p-3 text-white"><Archive size={24} /></span>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-950">Download everything (ZIP)</h3>
                  <p className="mt-1 max-w-2xl text-sm text-slate-500">
                    One file with <b>products.csv</b>, <b>categories.csv</b>, <b>product-variants.csv</b> and a full <b>catalog.json</b> backup.
                    The CSV files open directly in Excel or Google Sheets.
                  </p>
                  <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={withImages}
                      onChange={(e) => setWithImages(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
                    />
                    Include product and category images
                    <span className="font-normal text-slate-400">(bigger file, takes longer)</span>
                  </label>
                </div>
              </div>
              <button
                onClick={() => run("all")}
                disabled={!!busy}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
              >
                {busy === "all" ? <Loader2 size={18} className="animate-spin" /> : <Boxes size={18} />}
                {busy === "all" ? "Preparing download…" : "Bulk download"}
              </button>
            </div>
          </section>

          {/* Individual files */}
          <section>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">Or download one file</h3>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {SINGLE_FILES.map(({ key, title, text, icon: Icon }) => (
                <div key={key} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <span className="w-fit rounded-xl bg-slate-100 p-2.5 text-slate-700"><Icon size={18} /></span>
                  <p className="mt-3 font-bold text-slate-900">{title}</p>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-500">{text}</p>
                  <button
                    onClick={() => run(key)}
                    disabled={!!busy}
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
                  >
                    {busy === key ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
                    {busy === key ? "Preparing…" : "Download"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {notice && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg ${notice.error ? "bg-rose-600" : "bg-slate-900"}`}
        >
          {!notice.error && <CheckCircle2 size={16} />}
          {notice.text}
        </div>
      )}
    </div>
  );
}
