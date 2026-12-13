"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Pencil, Plus, X } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, TextInput } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { invalidateEduCategories } from "@/hooks/useEduCategories";
import type { EduCategory } from "@/lib/eduCategories";

// YANGI VERSIYA — SOZLAMALAR → O'QUV → «O'QUVCHI TOIFALARI» (91-qism, 13.12.2026, rasmsiz — Sozlamalar
// ro'yxatlari qolipida). Eski versiyada — components/eduCategories/EduCategoriesPage.tsx va EduCategoryModal.tsx
// o'zgarmadi. Ma'lumot va so'rovlar eskisidek: GET /api/edu-categories (faqat nomi), POST (qo'shish) va
// PATCH /api/edu-categories/:id (tahrir) — tanasi `{ name }`, DELETE /api/edu-categories/:id; o'zgargach
// `invalidateEduCategories()` (o'quvchi kartasi ro'yxati keshi). Bu — o'quvchi kartasidagi «Kategoriya»
// maydoni; kurs kategoriyalari (narxlar bilan) — /edu-category sahifasida.

function CategoryDialog({ category, onClose, onSaved }: { category: EduCategory | null; onClose: () => void; onSaved: (c: EduCategory) => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { showSuccess, showError } = useToast();
  const [name, setName] = useState(category?.name || "");
  const [nameErr, setNameErr] = useState("");
  const [saving, setSaving] = useState(false);
  const dirty = name.trim() !== (category?.name ?? "");

  async function submit() {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameErr(t("Kategoriya nomini kiriting"));
      return;
    }
    setSaving(true);
    const url = category ? `/api/edu-categories/${category.id}` : "/api/edu-categories";
    const method = category ? "PATCH" : "POST";
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: trimmed }) });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      // Kesh bekor qilinadi: keyin mount bo'ladigan iste'molchilar yangi ro'yxatni oladi (lib/referenceCache.ts).
      invalidateEduCategories();
      onSaved(data.category as EduCategory);
      showSuccess(category ? t("Kategoriya yangilandi") : t("Kategoriya qo'shildi"));
      setSaving(false);
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  return (
    <V2Dialog
      title={category ? t("Kategoriyani tahrirlash") : t("Kategoriya qo'shish")}
      subtitle={t("O'quvchi kartasidagi «Kategoriya» maydonida tanlanadi")}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void submit()}
      width={440}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={secondaryBtn}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={saving} className={`${primaryBtn} disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden />}
            {category ? t("Saqlash") : t("Kategoriya qo'shish")}
          </button>
        </>
      )}
    >
      <Field label={t("Nomi")} htmlFor="edu-cat-v2-name" error={nameErr || undefined}>
        <TextInput
          id="edu-cat-v2-name"
          value={name}
          state={nameErr ? "error" : "default"}
          onChange={(e) => {
            setName(e.target.value);
            if (nameErr) setNameErr("");
          }}
          autoComplete="off"
          autoFocus
        />
      </Field>
    </V2Dialog>
  );
}

export default function StudentCategoriesV2() {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const [categories, setCategories] = useState<EduCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<EduCategory | "new" | null>(null);
  const [del, setDel] = useState<EduCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/edu-categories")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d.ok) setCategories(d.categories);
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function confirmDelete() {
    if (!del || deleting) return;
    const c = del;
    setDeleting(true);
    try {
      const res = await fetch(`/api/edu-categories/${c.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "O'chirilmadi"));
        return;
      }
      invalidateEduCategories();
      setCategories((prev) => prev.filter((x) => x.id !== c.id));
      showSuccess(t("Kategoriya o'chirildi"));
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setDeleting(false);
      setDel(null);
    }
  }

  return (
    <div className="space-y-4 p-4 sm:p-6 lg:px-8">
      <Link href="/edu-category" className="inline-flex items-center gap-1 text-v2-small font-semibold text-v2-brand-text hover:underline">
        <ArrowLeft className="size-3.5" aria-hidden /> {t("Kurs kategoriyalari")}
      </Link>
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-v2-small text-v2-text-2">{t("O'quv")}</div>
          <h1 className="text-v2-page text-v2-text">{t("O'quvchi toifalari")}</h1>
          <p className="max-w-[640px] text-v2-small text-v2-text-2">{t("O'quvchi kartasidagi «Kategoriya» maydoni shu ro'yxatdan tanlanadi.")}</p>
        </div>
        <button type="button" onClick={() => setEdit("new")} className={primaryBtn}>
          <Plus className="size-4" aria-hidden /> {t("Kategoriya qo'shish")}
        </button>
      </div>

      <section className="rounded-v2-lg border border-v2-border bg-v2-surface px-4 shadow-v2-sm sm:px-5">
        {categories.length > 0 ? (
          <ul className="divide-y divide-v2-border">
            {categories.map((c, i) => (
              <li key={c.id} className="flex items-center gap-3 py-2.5">
                <span className="w-8 text-v2-small tabular-nums text-v2-text-3">{i + 1}</span>
                <span className="min-w-0 flex-1 text-v2-small font-semibold text-v2-text">{c.name}</span>
                <button type="button" onClick={() => setEdit(c)} aria-label={`${c.name} — ${t("Tahrirlash")}`} title={t("Tahrirlash")} className="flex size-8 items-center justify-center rounded-v2-sm text-v2-text-2 hover:bg-v2-surface-2">
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button type="button" onClick={() => setDel(c)} aria-label={`${c.name} — ${t("O'chirish")}`} title={t("O'chirish")} className="flex size-8 items-center justify-center rounded-v2-sm text-v2-text-2 hover:bg-v2-surface-2">
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-v2-small text-v2-text-3">
            <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
          </div>
        ) : (
          <p className="py-10 text-center text-v2-small text-v2-text-3">{t("Kategoriya topilmadi")}</p>
        )}
      </section>

      {edit && (
        <CategoryDialog
          category={edit === "new" ? null : edit}
          onClose={() => setEdit(null)}
          onSaved={(c) => setCategories((prev) => (edit === "new" ? [c, ...prev] : prev.map((x) => (x.id === c.id ? c : x))))}
        />
      )}
      {del && (
        <V2Confirm
          title={t("Rostdan ham o'chirmoqchimisiz?")}
          body={t("«{n}» ro'yxatdan olib tashlanadi.", { n: del.name })}
          confirmLabel={deleting ? t("O'chirilmoqda…") : t("O'chirish")}
          onConfirm={() => void confirmDelete()}
          onCancel={() => !deleting && setDel(null)}
        />
      )}
    </div>
  );
}
