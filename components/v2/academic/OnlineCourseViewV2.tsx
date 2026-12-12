"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckSquare, ListTree, Loader2, Pencil, PlayCircle, Plus, Trash2, Users, X } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field } from "@/components/v2/form/fields";
import { useReportData } from "@/components/v2/reports/reportHooks";
import { Badge, NoticeBar, PageHead, PageShell, fmtNum } from "@/components/v2/students/lists/listKit";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import { useEduCategories } from "@/hooks/useEduCategories";
import { groupLabel, type Group } from "@/lib/groups";
import { fmtDur, type OnlineCoursesPayload } from "@/lib/onlineCourseAdminTypes";
import { coverUrlOf, isFreeCourse, useOnlineCourseDoc } from "./onlineCourseDoc";

// YANGI VERSIYA — ONLAYN KURS SAHIFASI (/online-courses/:id, 63-qism, rasmsiz). Eski versiya —
// components/online-courses/CourseDetail.tsx (o'zgarmadi). Ro'yxatdagi «Kurs ma'lumotlari» shu yerga olib keladi.
//
// • Chapda — kurs haqida (muqova, reklama video, tavsif), talablar, tuzilma (modullar → darslar; tahrirlash —
//   ro'yxatdagi «Tuzilma»da). O'ngda — ko'rsatkichlar (online_progress), narx, asosiy ma'lumot, biriktirilgan
//   guruhlar.
// • Eski sahifadagi «Sotib olganlar» / «Topshiriqlar» tablari YO'Q — ularning ma'lumot manbai yo'q edi (eski sahifa
//   ham shuni yozardi). O'rniga ro'yxatdagi ko'rsatkichlar.
// • «E'lon qilish» — ro'yxatdagi bilan bir qoida: kamida bitta videoli dars bo'lsin (/api/online-course-admin).
// • «Kurs biriktirish» — faqat GURUH (eski oynadagi «Kurs» rejimi — kategoriya — formadagi «Kategoriya» bilan bitta
//   maydon edi). O'chirish — eski ro'yxatdagidek; yangi ro'yxatda yo'q edi.

const NO_BREAK = "whitespace-pre-wrap break-words";

function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-v2-lg border border-v2-border bg-v2-surface p-4 shadow-v2-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-v2-body font-semibold text-v2-text">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function OnlineCourseViewV2({ courseId }: { courseId: number }) {
  const { t } = useT();
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const doc = useOnlineCourseDoc(courseId);
  const admin = useReportData<OnlineCoursesPayload>("/api/online-course-admin");
  const groupsRes = useReportData<{ ok: boolean; groups: Group[] }>("/api/groups");
  const { categories } = useEduCategories();
  const [bindOpen, setBindOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const deleting = useRef(false);

  const c = doc.course;
  const row = admin.data?.rows.find((r) => r.id === courseId) ?? null;
  const groups = groupsRes.data?.groups ?? [];

  if (!c) {
    return (
      <PageShell flow>
        <BackLink />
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

  // Holat — ro'yxat API'sidan (u yerda ham o'zgartiriladi), kelmaguncha — hujjatdan.
  const published = row ? row.published : !!c.published;
  const ready = row?.ready ?? 0;
  const category = c.categoryId != null ? (categories.find((x) => x.id === c.categoryId)?.name ?? `#${c.categoryId}`) : "";
  const teacher = row?.teacher || c.teacher || "";
  const free = isFreeCourse(c);
  const cover = coverUrlOf(c.cover);
  const bound = (c.groupIds ?? []).map((id) => groups.find((g) => g.id === id) ?? ({ id, name: "", course: "" } as Pick<Group, "id" | "name" | "course">));
  const reqs = [
    { q: t("Kursingizda o'quvchilar nimani o'rganadilar?"), a: c.learn },
    { q: t("Kursga kirish uchun qanday talablar yoki old shartlar mavjud?"), a: c.requirements },
    { q: t("Bu kurs kim uchun?"), a: c.audience },
  ].filter((x) => x.a?.trim());

  async function setPublish(v: boolean) {
    setPublishing(true);
    const res = await fetch("/api/online-course-admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: courseId, published: v }) })
      .then((x) => x.json())
      .catch(() => null);
    setPublishing(false);
    if (!res?.ok) return showError(t(res?.error || "Saqlab bo'lmadi"));
    showSuccess(v ? t("E'lon qilindi") : t("Qoralamaga qaytarildi"));
    admin.reload();
    doc.reload();
  }

  async function unbind(groupId: number) {
    const res = await fetch(`/api/online-courses/${courseId}/bind?groupId=${groupId}`, { method: "DELETE" })
      .then((x) => x.json())
      .catch(() => null);
    if (!res?.ok) return showError(t(res?.error || "Biriktirishni bekor qilib bo'lmadi"));
    showSuccess(t("Biriktirish bekor qilindi"));
    doc.reload();
  }

  async function remove() {
    if (deleting.current) return;
    deleting.current = true;
    const res = await fetch(`/api/online-courses/${courseId}`, { method: "DELETE" })
      .then((x) => x.json())
      .catch(() => null);
    deleting.current = false;
    if (!res?.ok) return showError(t(res?.error || "O'chirib bo'lmadi"));
    setConfirmDel(false);
    showSuccess(t("Kurs o'chirildi"));
    router.push("/online-courses");
  }

  return (
    <PageShell flow>
      <BackLink />
      <PageHead
        title={c.name}
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <Badge tone={published ? "success" : "neutral"}>{published ? t("Faol") : t("Qoralama")}</Badge>
            {[teacher, category, c.language, c.level ? t(c.level) : ""].filter(Boolean).join(" · ")}
          </span>
        }
        actions={
          <>
            <Link href={`/online-courses?course=${courseId}`} className={secondaryBtn}>
              <ListTree className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
              {t("Tuzilma")}
            </Link>
            <Link href={`/online-courses/${courseId}/edit`} className={secondaryBtn}>
              <Pencil className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
              {t("Tahrirlash")}
            </Link>
            <button
              type="button"
              onClick={() => void setPublish(!published)}
              disabled={publishing || !row || (!published && !ready)}
              title={!published && row && !ready ? t("E'lon qilish uchun kamida bitta videoli dars kerak") : undefined}
              className={`${published ? secondaryBtn : primaryBtn} disabled:opacity-50`}
            >
              {publishing && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {published ? t("Qoralamaga qaytarish") : t("E'lon qilish")}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDel(true)}
              className={`${secondaryIcon} hover:border-v2-danger hover:bg-v2-danger-bg`}
              aria-label={t("Kursni o'chirish")}
              title={t("Kursni o'chirish")}
            >
              <Trash2 className="size-4 text-v2-danger" strokeWidth={1.75} aria-hidden />
            </button>
          </>
        }
      />

      {!published && row && !ready && (
        <NoticeBar>{t("Kurs qoralama — o'quvchilar ko'rmaydi. E'lon qilish uchun «Tuzilma»da kamida bitta videoli dars qo'shing.")}</NoticeBar>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <Card title={t("Kurs haqida")}>
            {(cover || c.video) && (
              <div className={`mb-4 grid gap-3 ${cover && c.video ? "sm:grid-cols-2" : "sm:max-w-[420px]"}`}>
                {cover && (
                  <div className="aspect-[750/422] overflow-hidden rounded-v2-md border border-v2-border bg-v2-surface-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- yuklangan rasm (Cloudinary) */}
                    <img src={cover} alt={t("Kurs rasmi")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                )}
                {c.video && (
                  <div className="aspect-[750/422] overflow-hidden rounded-v2-md border border-v2-border bg-v2-surface-2">
                    <video src={c.video} controls style={{ width: "100%", height: "100%", objectFit: "cover" }} aria-label={t("Reklama video")} />
                  </div>
                )}
              </div>
            )}
            {c.what?.trim() && <p className={`text-v2-body font-medium text-v2-text ${NO_BREAK}`}>{c.what}</p>}
            {c.description?.trim() ? (
              <p className={`mt-2 text-v2-small text-v2-text-2 ${NO_BREAK}`}>{c.description}</p>
            ) : (
              !c.what?.trim() && <p className="text-v2-small text-v2-text-3">{t("Tavsif yozilmagan — «Tahrirlash»da qo'shiladi.")}</p>
            )}
          </Card>

          {reqs.length > 0 && (
            <Card title={t("Kurs talablari")}>
              <div className="space-y-3">
                {reqs.map((x) => (
                  <div key={x.q}>
                    <div className="text-v2-small font-semibold text-v2-text">{x.q}</div>
                    <p className={`mt-0.5 text-v2-small text-v2-text-2 ${NO_BREAK}`}>{x.a}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card
            title={t("Tuzilma")}
            action={
              row && row.lessons > 0 ? (
                <span className="text-v2-small text-v2-text-2">
                  {[t("{n} dars", { n: row.lessons }), row.minutes ? fmtDur(row.minutes) : "", row.ready < row.lessons ? t("{n} tasi tayyor", { n: row.ready }) : ""].filter(Boolean).join(" · ")}
                </span>
              ) : undefined
            }
          >
            {!row ? (
              <div className="h-16 animate-pulse rounded-v2-md bg-v2-skeleton" aria-hidden />
            ) : row.modules.length === 0 ? (
              <p className="text-v2-small text-v2-text-3">{t("Modul va darslar hali yo'q — ular «Tuzilma»da qo'shiladi.")}</p>
            ) : (
              <ol className="divide-y divide-v2-border rounded-v2-md border border-v2-border">
                {row.modules.map((m, i) => {
                  const withVideo = m.lessons.filter((l) => l.video).length;
                  return (
                    <li key={m.id} className="flex items-center gap-3 px-3 py-2.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-v2-md bg-v2-brand-bg text-v2-small font-semibold text-v2-brand">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-v2-text">{m.name}</span>
                        <span className="flex flex-wrap items-center gap-x-3 text-v2-small text-v2-text-2">
                          <span className="inline-flex items-center gap-1">
                            <PlayCircle className="size-3.5 text-v2-info" strokeWidth={1.75} aria-hidden />
                            {m.lessons.length ? t("{n} dars", { n: m.lessons.length }) : t("dars yo'q")}
                            {m.lessons.length > 0 && withVideo < m.lessons.length && ` · ${t("{n} tasi tayyor", { n: withVideo })}`}
                          </span>
                          {m.testQuestions > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <CheckSquare className="size-3.5 text-v2-success" strokeWidth={1.75} aria-hidden />
                              {t("Test · {n} savol", { n: m.testQuestions })}
                            </span>
                          )}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
            <Link href={`/online-courses?course=${courseId}`} className={`${secondaryBtn} mt-3`}>
              <ListTree className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
              {t("Tuzilmani ochish")}
            </Link>
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <Card title={t("Ko'rsatkichlar")}>
            {!row ? (
              <div className="h-16 animate-pulse rounded-v2-md bg-v2-skeleton" aria-hidden />
            ) : (
              <>
                <dl className="grid grid-cols-3 gap-2 text-center">
                  <Stat label={t("O'quvchilar")} value={row.pupils ? String(row.pupils) : "—"} />
                  <Stat label={t("Tugatganlar")} value={row.pupils ? `${row.finished}` : "—"} sub={row.pupils ? `${Math.round((row.finished / row.pupils) * 100)}%` : undefined} />
                  <Stat label={t("O'rtacha test")} value={row.testAvg === null ? "—" : `${row.testAvg}%`} />
                </dl>
                <p className="mt-2 text-v2-caption text-v2-text-3">{t("O'quvchilar — kamida bitta darsni ochganlar; tugatganlar — barcha darslarni ko'rganlar.")}</p>
              </>
            )}
          </Card>

          <Card title={t("Narx")}>
            <div className="text-[20px] font-semibold tabular-nums text-v2-text">
              {free ? t("Bepul") : (
                <>
                  {fmtNum(Number(c.price) || 0)} <span className="text-v2-small font-normal text-v2-text-2">{t("so'm")}</span>
                </>
              )}
            </div>
          </Card>

          <Card title={t("Asosiy ma'lumot")}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-v2-small">
              <Info label={t("Ustoz")} value={teacher} />
              <Info label={t("Kategoriya")} value={category} />
              <Info label={t("Kurs tili")} value={c.language ?? ""} />
              <Info label={t("Kurs bosqichi")} value={c.level ? t(c.level) : ""} />
              {c.audienceNote?.trim() && <Info label={t("Kim uchun")} value={c.audienceNote} />}
            </dl>
          </Card>

          <Card
            title={t("Biriktirilgan guruhlar")}
            action={
              <button type="button" onClick={() => setBindOpen(true)} className={secondaryBtn}>
                <Plus className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
                {t("Biriktirish")}
              </button>
            }
          >
            {bound.length === 0 ? (
              <p className="text-v2-small text-v2-text-3">{t("Guruh biriktirilmagan.")}</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {bound.map((g) => (
                  <li key={g.id} className="inline-flex items-center gap-1.5 rounded-v2-md border border-v2-border bg-v2-surface-2 py-1 pl-2.5 pr-1 text-v2-small text-v2-text">
                    <Users className="size-3.5 text-v2-text-3" strokeWidth={1.75} aria-hidden />
                    {groupLabel(g)}
                    <button
                      type="button"
                      onClick={() => void unbind(g.id)}
                      className="inline-flex size-6 items-center justify-center rounded-v2-sm text-v2-text-3 hover:bg-v2-danger-bg hover:text-v2-danger"
                      aria-label={t("{name} — biriktirishni bekor qilish", { name: groupLabel(g) })}
                      title={t("Biriktirishni bekor qilish")}
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-v2-caption text-v2-text-3">
              {t("Hozircha faqat qayd: o'quvchi kabinetida barcha e'lon qilingan kurslar ko'rinadi, guruhga qarab cheklanmaydi.")}
            </p>
          </Card>
        </div>
      </div>

      {bindOpen && (
        <BindDialog
          courseId={courseId}
          groups={groups.filter((g) => !(c.groupIds ?? []).includes(g.id))}
          loading={groupsRes.loading}
          onClose={() => setBindOpen(false)}
          onDone={doc.reload}
        />
      )}

      {confirmDel && (
        <V2Confirm
          title={t("«{name}» kursi o'chirilsinmi?", { name: c.name })}
          body={
            <>
              {t("Kurs modullari va darslari bilan birga o'chadi — qaytarib bo'lmaydi.")}
              {row && row.pupils > 0 && (
                // O'quvchi progressi (online_progress) o'chirilmaydi, lekin kursi yo'q yozuv hech qayerda ko'rinmaydi.
                <span className="mt-2 block text-v2-warning">
                  {published
                    ? t("{n} ta o'quvchi bu kursni boshlagan — kurs ularning kabinetidan yo'qoladi, natijalari ham ko'rinmay qoladi.", { n: row.pupils })
                    : t("{n} ta o'quvchi bu kursni boshlagan — ularning natijalari ham ko'rinmay qoladi.", { n: row.pupils })}
                </span>
              )}
            </>
          }
          confirmLabel={t("O'chirish")}
          onConfirm={() => void remove()}
          onCancel={() => setConfirmDel(false)}
        />
      )}
    </PageShell>
  );
}

function BackLink() {
  const { t } = useT();
  return (
    <Link href="/online-courses" className="inline-flex w-fit items-center gap-1 text-v2-small text-v2-text-2 hover:text-v2-brand">
      <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden /> {t("Onlayn kurslar")}
    </Link>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-v2-md border border-v2-border px-2 py-2.5">
      <dd className="text-[18px] font-semibold tabular-nums text-v2-text">
        {value} {sub && <span className="text-v2-caption font-semibold text-v2-success">{sub}</span>}
      </dd>
      <dt className="text-v2-caption text-v2-text-2">{label}</dt>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-v2-text-2">{label}</dt>
      <dd className={value ? "text-v2-text" : "text-v2-text-3"}>{value || "—"}</dd>
    </>
  );
}

function BindDialog({ courseId, groups, loading, onClose, onDone }: { courseId: number; groups: Group[]; loading: boolean; onClose: () => void; onDone: () => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(close: () => void) {
    if (!value) return showError(t("Guruh tanlang"));
    setBusy(true);
    const res = await fetch(`/api/online-courses/${courseId}/bind`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ groupId: Number(value) }) })
      .then((x) => x.json())
      .catch(() => null);
    setBusy(false);
    if (!res?.ok) return showError(t(res?.error || "Biriktirib bo'lmadi"));
    const g = groups.find((x) => x.id === Number(value));
    showSuccess(t("Biriktirildi — {label}", { label: g ? groupLabel(g) : value }));
    close();
    onDone();
  }
  return (
    <V2Dialog
      title={t("Guruh biriktirish")}
      onClose={onClose}
      saving={busy}
      width={460}
      // Yagona maydon — ro'yxat: Enter uni ochadi, saqlamaydi; «Enter saqlash» yozuvi kerak emas.
      footerStart={<span aria-hidden />}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={secondaryBtn}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save(api.close)} disabled={busy || !value} className={`${primaryBtn} disabled:opacity-50`}>
            {t("Biriktirish")}
          </button>
        </>
      )}
    >
      <Field label={t("Guruh")} hint={!loading && groups.length === 0 ? t("Biriktiriladigan guruh qolmadi") : undefined}>
        <V2Select
          label={t("Guruh")}
          value={value}
          onChange={setValue}
          placeholder={loading ? t("Yuklanmoqda…") : t("Guruhni tanlang")}
          options={groups.map((g) => ({ value: String(g.id), label: groupLabel(g) }))}
          clearable={false}
        />
      </Field>
    </V2Dialog>
  );
}
