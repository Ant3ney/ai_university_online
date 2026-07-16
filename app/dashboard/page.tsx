import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/app/components/icons";
import { requireCurrentCourseRuntime } from "@/app/lib/current-course";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your AIU course dashboard and next learning steps.",
};

function plural(value: number, singular: string, pluralForm = `${singular}s`) {
  return `${value} ${value === 1 ? singular : pluralForm}`;
}

function durationLabel(hours: number) {
  if (!hours) return "Self-paced";
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

const walkthroughMenus: Array<{
  label: string;
  description: string;
  href: string;
  icon: IconName;
}> = [
  {
    label: "Assignments",
    description: "Submission flow preview",
    href: "/dashboard/assignments",
    icon: "assignments",
  },
  {
    label: "Quizzes",
    description: "Assessment flow preview",
    href: "/dashboard/quizzes",
    icon: "quizzes",
  },
  {
    label: "Labs",
    description: "Hands-on work preview",
    href: "/dashboard/labs",
    icon: "labs",
  },
];

export default async function DashboardPage() {
  const runtime = await requireCurrentCourseRuntime();

  const { course, currentLecture, lectureCount, lectures, weeks } = runtime;
  const sequence = lectures.slice(0, 4);
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
  const lectureSummary = currentLecture.objectives[0] ?? course.description;

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="dashboard-eyebrow">{today}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-[30px]">
            Welcome, Alex.
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#798193]">
            Your Catalog course is connected. The first published lecture is
            ready to begin.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-xl border border-[#172033]/[0.07] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#596275] shadow-sm">
            <Icon name="calendar" className="size-4 text-[#7b8496]" />
            Week {String(currentLecture.week).padStart(2, "0")} of {weeks}
          </span>
          <span className="inline-flex items-center gap-2 rounded-xl bg-[#e9f8f1] px-3.5 py-2 text-[12px] font-semibold text-[#27815e]">
            <span className="size-1.5 rounded-full bg-[#38a777]" />
            Catalog connected
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.7fr)]">
        <div className="min-w-0 space-y-5">
          <section className="relative overflow-hidden rounded-[24px] bg-[#4557f6] p-6 text-white shadow-[0_18px_45px_rgba(69,87,246,0.2)] sm:p-8">
            <div className="cta-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
            <div className="pointer-events-none absolute -right-20 -top-24 size-[310px] rounded-full bg-white/10 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-[650px]">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#cfd3ff]">
                  <span className="size-1.5 rounded-full bg-[#f5c35f] shadow-[0_0_0_4px_rgba(245,195,95,0.12)]" />
                  Start learning · Lecture {currentLecture.number}
                </div>
                <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-[30px]">
                  {currentLecture.title}
                </h3>
                <p className="mt-3 max-w-[590px] text-sm leading-6 text-[#f0f1ff]">
                  {lectureSummary}
                </p>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-[#f0f1ff]">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="clock" className="size-3.5" />
                    {durationLabel(currentLecture.durationHours)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="target" className="size-3.5" />
                    {plural(currentLecture.objectives.length, "objective")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="files" className="size-3.5" />
                    {plural(
                      currentLecture.sourceRefs.length,
                      "source reference",
                    )}
                  </span>
                </div>
              </div>
              <Link
                href="/dashboard/live-class"
                className="group inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-semibold text-[#3547df] shadow-[0_10px_25px_rgba(32,43,122,0.18)] transition hover:-translate-y-0.5"
              >
                <span className="grid size-6 place-items-center rounded-full bg-[#eef0ff]">
                  <Icon name="play" className="ml-0.5 size-3" />
                </span>
                Open lecture
                <Icon
                  name="arrow-right"
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
            <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-5 text-[11px] font-medium text-[#d4d8ff]">
              <span>{course.code}</span>
              <span className="hidden size-1 rounded-full bg-white/30 sm:block" />
              <span>{course.subject}</span>
              <span className="hidden size-1 rounded-full bg-white/30 sm:block" />
              <span>Published by {course.instructor}</span>
            </div>
          </section>

          <section className="dashboard-card">
            <div className="dashboard-card-header">
              <div>
                <p className="dashboard-eyebrow">Published sequence</p>
                <h3 className="mt-1.5 dashboard-card-title">
                  First lectures
                </h3>
              </div>
              <span className="text-[11px] font-medium text-[#667084]">
                {lectureCount} total
              </span>
            </div>
            <div className="divide-y divide-[#172033]/[0.065]">
              {sequence.map((lecture, index) => {
                const current = index === 0;
                return (
                  <Link
                    key={lecture.id}
                    href={`/dashboard/live-class?lecture=${encodeURIComponent(lecture.id)}`}
                    aria-label={`Open lecture ${lecture.number}: ${lecture.title}`}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-[#fafbfc] sm:px-6"
                  >
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                        current
                          ? "bg-[#eef0ff] text-[#4557f6]"
                          : "bg-[#f2f3f6] text-[#8a93a4]"
                      }`}
                    >
                      <Icon name="lecture" className="size-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="text-xs font-semibold text-[#354057]">
                          {lecture.title}
                        </p>
                        {current && (
                          <span className="rounded-full bg-[#eef0ff] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#4557f6]">
                            Ready
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-[#667084]">
                        Lecture {lecture.number} · Week {lecture.week}, day {lecture.day}
                        {lecture.durationHours
                          ? ` · ${durationLabel(lecture.durationHours)}`
                          : ""}
                      </p>
                    </div>
                    <Icon
                      name="chevron-right"
                      className="size-4 text-[#c1c6d0] transition group-hover:translate-x-0.5 group-hover:text-[#4557f6]"
                    />
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="dashboard-card">
            <div className="dashboard-card-header">
              <div>
                <p className="dashboard-eyebrow">Prototype areas</p>
                <h3 className="mt-1.5 dashboard-card-title">
                  Walkthrough coursework
                </h3>
              </div>
              <span className="rounded-full bg-[#fff2dc] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.11em] text-[#95621d]">
                Demo data
              </span>
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
              {walkthroughMenus.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group rounded-2xl border border-[#172033]/[0.07] bg-[#fafbfc] p-4 transition hover:border-[#4557f6]/20 hover:bg-[#f5f6ff]"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-white text-[#667084] shadow-sm transition group-hover:text-[#4557f6]">
                    <Icon name={item.icon} className="size-4" />
                  </span>
                  <p className="mt-4 text-xs font-semibold text-[#354057]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-[10px] leading-4 text-[#778094]">
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="dashboard-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="dashboard-eyebrow">Catalog course</p>
                <h3 className="mt-1.5 text-sm font-semibold leading-5 text-[#354057]">
                  {course.shortTitle}
                </h3>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#eef0ff] text-[11px] font-bold text-[#4557f6]">
                {course.initials}
              </span>
            </div>
            <p className="mt-4 line-clamp-4 text-[11px] leading-5 text-[#667084]">
              {course.description}
            </p>
            <dl className="mt-5 space-y-3 border-t border-[#eceef2] pt-5">
              {[
                ["Instructor", course.instructor],
                ["Level", course.level],
                ["Course code", course.code],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 text-[11px]">
                  <dt className="text-[#858d9c]">{label}</dt>
                  <dd className="text-right font-semibold text-[#4d576b]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={course.webUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4557f6] hover:text-[#3043da]"
            >
              View Catalog record
              <Icon name="arrow-up-right" className="size-3" />
            </a>
          </section>

          <section className="relative overflow-hidden rounded-[22px] bg-[#202b43] p-5 text-white shadow-[0_14px_35px_rgba(30,40,62,0.14)] sm:p-6">
            <div className="blueprint-dark-grid pointer-events-none absolute inset-0 opacity-[0.16]" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-xl bg-[#4557f6]">
                  <Icon name="sparkles" className="size-[17px]" />
                </span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-[#909cb1]">
                  Course runner
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold">
                Your first session is prepared.
              </h3>
              <p className="mt-2 text-[12px] leading-5 text-[#9aa6ba]">
                I loaded {plural(currentLecture.objectives.length, "objective")}, {" "}
                {plural(currentLecture.sourceRefs.length, "source reference")},
                and the published transcript for lecture {currentLecture.number}.
              </p>
              <Link
                href="/dashboard/live-class"
                className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-[#b7c0ff] hover:text-white"
              >
                Review session plan
                <Icon name="arrow-right" className="size-3" />
              </Link>
            </div>
          </section>

          <section className="dashboard-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="dashboard-eyebrow">Published scope</p>
                <h3 className="mt-1.5 dashboard-card-title">Course rail</h3>
              </div>
              <Icon name="lecture" className="size-5 text-[#4557f6]" />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[
                [String(lectureCount), "Lectures"],
                [String(weeks), "Weeks"],
                [String(course.sessions), "Sessions"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-xl bg-[#f6f7f9] px-2 py-3">
                  <p className="text-sm font-semibold text-[#354057]">{value}</p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#7c8494]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
            <Link
              href="/get-started"
              className="mt-5 flex h-10 items-center justify-center gap-2 rounded-xl border border-[#dfe2e8] text-[11px] font-semibold text-[#596275] transition hover:border-[#4557f6]/30 hover:text-[#4557f6]"
            >
              Change course
              <Icon name="chevron-right" className="size-3.5" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
