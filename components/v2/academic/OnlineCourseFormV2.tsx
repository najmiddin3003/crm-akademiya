"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImageIcon, Loader2, Upload, Video, X } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { Field, MoneyField, Segmented, TextInput, fieldCls } from "@/components/v2/form/fields";
import { NoticeBar, PageHead, PageShell } from "@/components/v2/students/lists/listKit";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useEduCategories } from "@/hooks/useEduCategories";
import { COURSE_LANGUAGES, COURSE_LEVELS } from "@/lib/onlineCourses";
import { coverUrlOf, isFreeCourse, useOnlineCourseDoc, type OnlineCourseDoc } from "./onlineCourseDoc";

// YANGI VERSIYA — ONLAYN KURS: YARATISH VA TAHRIRLASH (/online-courses/add, /online-courses/:id/edit;
// 63-qism, rasmsiz — v2 forma qolipi). Eski versiya — components/online-courses/CourseWizard.tsx
// (4 bosqichli g'ilofchi, o'zgarmadi). Bu yerda bitta sahifa, bo'limlar kartalarda, pastda saqlash qatori.
//
// • Maydonlar eskisidagidek (/api/online-courses): nom, nima o'rgatiladi, tavsif, til, bosqich,
//   kategoriya, muqova rasmi, reklama video, uchta «talablar» matni, narx. Qo'shimcha — USTOZ
//   (ro'yxatdagi «Tuzilma» qalami bilan bir maydon, /api/online-course-admin).
// • Eski 4-bosqich «Kurs materiallari» (bo'lim nomi + natija) YO'Q: yangi versiyada kurs tuzilmasi —
//   modullar va video darslar — «Onlayn kurslar» ro'yxatidagi «Tuzilma»da yuritiladi; eski bo'limlar
//   o'sha yerda modul bo'lib ko'rinadi (lib/onlineCourseAdmin.ts → modulesOf).
// • Yangi kurs QORALAMA bo'lib yaratiladi (eski g'ilofchi darhol «Faol» qilardi — o'quvchi kabinetida
//   darssiz kurs chiqib qolardi). Tahrirlash holatni o'zgartirmaydi (eskisi har saqlashda «Faol» qilardi).

const IMAGE = { types: ["image/png", "image/jpeg"], max: 5 * 1024 * 1024, wrong: "Faqat JPG yoki PNG", big: "Rasm hajmi 5 MB dan oshmasin" };
const VIDEO = { types: ["video/mp4", "video/webm", "video/quicktime"], max: 50 * 1024 * 1024, wrong: "Faqat MP4, WEBM yoki MOV", big: "Video hajmi 50 MB dan oshmasin" };
const AREA = fieldCls("default", "h-auto! py-2 leading-5");

export default function OnlineCourseFormV2({ courseId }: { courseId?: number }) {
  const { t } = useT();
  const doc = useOnlineCourseDoc(courseId ?? null);

  if (courseId !== undefined && !doc.course) {
    return (
      <PageShell flow>
        <BackLink href="/online-courses">{t("Onlayn kurslar")}</BackLink>
        {doc.loading ? (
          <div className="flex items-center gap-2 text-v2-small text-v2-text-3">
            <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
          </div>
        ) : (
          <NoticeBar
            action={
              doc.error ? (
                <button type="button" onClick={doc.reload} className={secondaryBtn}>
                  {t("Qayta urinish")}
                </button>
              ) : undefined
            }
          >
            {doc.error ? t("Ma'lumot olinmadi") : t("Kurs topilmadi — o'chirilgan bo'lishi mumkin.")}
          </NoticeBar>
        )}
      </PageShell>
    );
  }
  return <FormBody key={doc.course?.id ?? "new"} editing={doc.course ?? undefined} />;
}

function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-1 text-v2-small text-v2-text-2 hover:text-v2-brand">
      <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden /> {children}
    </Link>
  );
}

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-v2-lg border border-v2-border bg-v2-surface p-4 shadow-v2-sm sm:p-5">
      <h2 className="text-v2-body font-semibold text-v2-text">{title}</h2>
      {hint && <p className="mt-0.5 text-v2-small text-v2-text-2">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function FormBody({ editing }: { editing?: OnlineCourseDoc }) {
  const { t } = useT();
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const { categories, loading: catsLoading } = useEduCategories();

  const [name, setName] = useState(editing?.name ?? "");
  const [what, setWhat] = useState(editing?.what ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [teacher, setTeacher] = useState(editing?.teacher ?? "");
  const [language, setLanguage] = useState(editing?.language ?? "");
  const [level, setLevel] = useState(editing?.level ?? "");
  const [categoryId, setCategoryId] = useState(editing?.categoryId != null ? String(editing.categoryId) : "");
  const [learn, setLearn] = useState(editing?.learn ?? "");
  const [requirements, setRequirements] = useState(editing?.requirements ?? "");
  const [audience, setAudience] = useState(editing?.audience ?? "");
  const [free, setFree] = useState(editing ? isFreeCourse(editing) : true);
  const [price, setPrice] = useState(editing?.price ? String(editing.price) : "");
  const [cover, setCover] = useState(editing?.cover ?? "");
  const [video, setVideo] = useState(editing?.video ?? "");
  const [uploading, setUploading] = useState<"cover" | "video" | null>(null);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const nameErr = tried && !name.trim() ? t("Kurs nomini kiriting") : "";
  const priceErr = tried && !free && !Number(price) ? t("Narxni kiriting yoki «Bepul»ni tanlang") : "";
  const back = editing ? `/online-courses/${editing.id}` : "/online-courses";

  /** Tanlangan fayl darhol yuklanadi (Cloudinary) — eskisidagi bilan bir xil qoidalar. */
  async function upload(kind: "cover" | "video", file: File | undefined) {
    if (!file) return;
    const rules = kind === "cover" ? IMAGE : VIDEO;
    if (!rules.types.includes(file.type)) return showError(t(rules.wrong));
    if (file.size > rules.max) return showError(t(rules.big));
    setUploading(kind);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "kurslar");
    const data = await fetch(kind === "cover" ? "/api/upload/image" : "/api/upload/video", { method: "POST", body: fd })
      .then((r) => r.json())
      .catch(() => null);
    setUploading(null);
    if (!data?.ok) return showError(t(data?.error || (kind === "cover" ? "Rasm yuklanmadi" : "Video yuklanmadi")));
    if (kind === "cover") setCover(String(data.url));
    else setVideo(String(data.url));
  }

  async function save() {
    setTried(true);
    if (!name.trim()) return showError(t("Kurs nomini kiriting"));
    if (!free && !Number(price)) return showError(t("Narxni kiriting yoki «Bepul»ni tanlang"));
    const values = {
      name: name.trim(),
      what: what.trim(),
      description,
      language,
      level,
      categoryId: categoryId ? Number(categoryId) : null,
      learn,
      requirements,
      audience,
      free,
      price: free ? 0 : Number(price) || 0,
      cover,
      video,
    };
    setSaving(true);
    const res = await fetch(editing ? `/api/online-courses/${editing.id}` : "/api/online-courses", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      // Yangi kurs — qoralama; tahrirda `published` yuborilmaydi (holat o'zgarmaydi).
      body: JSON.stringify(editing ? values : { ...values, sections: [], published: false }),
    })
      .then((r) => r.json())
      .catch(() => null);
    if (!res?.ok) {
      setSaving(false);
      return showError(t(res?.error || "Saqlab bo'lmadi"));
    }
    const id = Number(res.course?.id ?? editing?.id);
    // Ustoz — ro'yxatdagi «Tuzilma» maydoni (boshqa so'rov). Kurs saqlangan, shuning uchun xato bo'lsa faqat aytiladi.
    if (teacher.trim() !== (editing?.teacher ?? "").trim()) {
      const r2 = await fetch("/api/online-course-admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, teacher }) })
        .then((r) => r.json())
        .catch(() => null);
      if (!r2?.ok) showError(t("Kurs saqlandi, lekin ustoz saqlanmadi — «Tuzilma»dan qayta yozing"));
    }
    setSaving(false);
    if (editing) {
      showSuccess(t("Saqlandi"));
      router.push(`/online-courses/${id}`);
    } else {
      showSuccess(t("Kurs yaratildi — endi modul va darslarni qo'shing"));
      router.push(`/online-courses?course=${id}`);
    }
  }

  const busy = saving || uploading !== null;

  return (
    <PageShell flow>
      <BackLink href={back}>{editing ? editing.name : t("Onlayn kurslar")}</BackLink>
      <PageHead
        title={editing ? t("Kursni tahrirlash") : t("Yangi onlayn kurs")}
        subtitle={
          editing
            ? t("O'zgarishlar saqlanganda kurs holati (Faol yoki Qoralama) o'zgarmaydi")
            : t("Kurs qoralama bo'lib saqlanadi — keyin «Tuzilma»da modul va video darslarni qo'shib, e'lon qilasiz")
        }
      />

      <div className="w-full max-w-[880px] space-y-4">
        <Card title={t("Asosiy")}>
          <Field label={t("Kurs nomi")} htmlFor="oc-name" error={nameErr}>
            <TextInput id="oc-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} state={nameErr ? "error" : "default"} placeholder={t("Masalan: IELTS Writing · Task 1")} />
          </Field>
          <Field label={t("Kursda asosan nima o'rgatiladi?")} optional htmlFor="oc-what">
            <TextInput id="oc-what" value={what} onChange={(e) => setWhat(e.target.value)} maxLength={160} placeholder={t("Bir jumla bilan")} />
          </Field>
          <Field label={t("Kurs tavsifi")} optional htmlFor="oc-desc">
            <textarea id="oc-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className={AREA} />
          </Field>
          <Field label={t("Ustoz")} optional htmlFor="oc-teacher" hint={t("Kurs kartasida va o'quvchi kabinetida ko'rinadi")}>
            <TextInput id="oc-teacher" value={teacher} onChange={(e) => setTeacher(e.target.value)} maxLength={80} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t("Kurs tili")} optional>
              <V2Select label={t("Kurs tili")} value={language} onChange={setLanguage} placeholder={t("Tanlanmagan")} options={COURSE_LANGUAGES.map((l) => ({ value: l, label: l }))} searchable={false} />
            </Field>
            <Field label={t("Kurs bosqichi")} optional>
              <V2Select label={t("Kurs bosqichi")} value={level} onChange={setLevel} placeholder={t("Tanlanmagan")} options={COURSE_LEVELS.map((l) => ({ value: l, label: t(l) }))} searchable={false} />
            </Field>
            <Field
              label={t("Kategoriya")}
              optional
              hint={
                !catsLoading && categories.length === 0 ? (
                  <>
                    {t("Kategoriya yo'q —")}{" "}
                    <Link href="/edu-category" className="text-v2-brand hover:underline">
                      {t("O'quv bo'limi → Kategoriya")}
                    </Link>
                  </>
                ) : undefined
              }
            >
              <V2Select label={t("Kategoriya")} value={categoryId} onChange={setCategoryId} placeholder={catsLoading ? t("Yuklanmoqda…") : t("Tanlanmagan")} options={categories.map((c) => ({ value: String(c.id), label: c.name }))} />
            </Field>
          </div>
        </Card>

        <Card title={t("Muqova va reklama video")} hint={t("Fayl tanlanishi bilan yuklanadi; kurs «Saqlash»dan keyin yangilanadi")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <MediaPicker
              kind="cover"
              url={coverUrlOf(cover)}
              busy={uploading === "cover"}
              disabled={busy}
              hint={t("750×422 px · JPG yoki PNG · 5 MB gacha")}
              onPick={(f) => void upload("cover", f)}
              onClear={() => setCover("")}
            />
            <MediaPicker
              kind="video"
              url={video}
              busy={uploading === "video"}
              disabled={busy}
              hint={t("MP4, WEBM yoki MOV · 50 MB gacha")}
              onPick={(f) => void upload("video", f)}
              onClear={() => setVideo("")}
            />
          </div>
        </Card>

        <Card title={t("Kurs talablari")} hint={t("O'quvchi kursni tanlashdan oldin o'qiydi — bo'sh qolsa ko'rsatilmaydi")}>
          <Field label={t("Kursingizda o'quvchilar nimani o'rganadilar?")} optional htmlFor="oc-learn" hint={t("Kurs oxirida erishiladigan natijalar")}>
            <textarea id="oc-learn" value={learn} onChange={(e) => setLearn(e.target.value)} rows={3} className={AREA} />
          </Field>
          <Field label={t("Kursga kirish uchun qanday talablar yoki old shartlar mavjud?")} optional htmlFor="oc-req" hint={t("Kerakli ko'nikma, daraja yoki jihoz")}>
            <textarea id="oc-req" value={requirements} onChange={(e) => setRequirements(e.target.value)} rows={3} className={AREA} />
          </Field>
          <Field label={t("Bu kurs kim uchun?")} optional htmlFor="oc-aud" hint={t("Mo'ljallangan o'quvchilar")}>
            <textarea id="oc-aud" value={audience} onChange={(e) => setAudience(e.target.value)} rows={3} className={AREA} />
          </Field>
        </Card>

        <Card title={t("Narx")}>
          <div className="w-full sm:w-[320px]">
            <Segmented
              label={t("Narx")}
              value={free ? "free" : "paid"}
              onChange={(v) => setFree(v === "free")}
              options={[
                { value: "free", label: t("Bepul") },
                { value: "paid", label: t("Pullik") },
              ]}
            />
          </div>
          {!free && (
            <Field label={t("Kurs narxi")} htmlFor="oc-price" error={priceErr} className="sm:w-[320px]">
              <MoneyField id="oc-price" value={price} onChange={setPrice} state={priceErr ? "error" : "default"} />
            </Field>
          )}
        </Card>
      </div>

      {/* Saqlash qatori — sahifa pastiga yopishgan (CoinSystemV2 qolipi). */}
      <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-v2-border bg-v2-surface px-4 py-3 shadow-v2-md sm:-mx-5 sm:-mb-5 sm:px-5">
        {uploading && (
          <span className="mr-auto inline-flex items-center gap-1.5 text-v2-small text-v2-text-2">
            <Loader2 className="size-4 animate-spin" aria-hidden /> {uploading === "cover" ? t("Rasm yuklanmoqda…") : t("Video yuklanmoqda…")}
          </span>
        )}
        <Link href={back} className={secondaryBtn}>
          {t("Bekor qilish")}
        </Link>
        <button type="button" onClick={() => void save()} disabled={busy} className={`${primaryBtn} disabled:opacity-50`}>
          {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {editing ? t("Saqlash") : t("Kursni yaratish")}
        </button>
      </div>
    </PageShell>
  );
}

function MediaPicker({
  kind,
  url,
  busy,
  disabled,
  hint,
  onPick,
  onClear,
}: {
  kind: "cover" | "video";
  url: string;
  busy: boolean;
  disabled: boolean;
  hint: string;
  onPick: (f: File | undefined) => void;
  onClear: () => void;
}) {
  const { t } = useT();
  const ref = useRef<HTMLInputElement>(null);
  const Icon = kind === "cover" ? ImageIcon : Video;
  return (
    <div className="min-w-0">
      <div className="mb-1.5 text-v2-small font-medium text-v2-text">{kind === "cover" ? t("Kurs rasmi") : t("Reklama video")}</div>
      <div className="flex aspect-[750/422] items-center justify-center overflow-hidden rounded-v2-md border border-dashed border-v2-border-strong bg-v2-surface-2">
        {busy ? (
          <Loader2 className="size-6 animate-spin text-v2-text-3" aria-hidden />
        ) : url ? (
          kind === "cover" ? (
            // Balandlik INLINE: preflight `img { height: auto }` (eski g'ilofchidagi izoh).
            // eslint-disable-next-line @next/next/no-img-element -- yuklangan rasm (Cloudinary)
            <img src={url} alt={t("Kurs rasmi")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <video src={url} controls style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )
        ) : (
          <Icon className="size-8 text-v2-text-3" strokeWidth={1.5} aria-hidden />
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          ref={ref}
          type="file"
          accept={(kind === "cover" ? IMAGE : VIDEO).types.join(",")}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            onPick(f);
          }}
        />
        <button type="button" onClick={() => ref.current?.click()} disabled={disabled} className={`${secondaryBtn} disabled:opacity-50`}>
          <Upload className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
          {url ? (kind === "cover" ? t("Boshqa rasm") : t("Boshqa video")) : kind === "cover" ? t("Rasm yuklash") : t("Video yuklash")}
        </button>
        {url && !busy && (
          <button type="button" onClick={onClear} disabled={disabled} className={`${secondaryBtn} disabled:opacity-50`}>
            <X className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
            {t("Olib tashlash")}
          </button>
        )}
      </div>
      <p className="mt-1.5 text-v2-caption text-v2-text-3">{hint}</p>
    </div>
  );
}
