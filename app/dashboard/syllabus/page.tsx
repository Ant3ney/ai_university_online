import type { Metadata } from "next";
import { Icon } from "@/app/components/icons";
import { PageHeader, Tag } from "@/app/components/course-ui";

export const metadata: Metadata = {
  title: "Syllabus",
  description: "Course overview, outcomes, schedule, and grading policy.",
};

const modules = [
  ["01", "Runtime Shell & Source Contracts", "Weeks 01–02"],
  ["02", "Overworld Map Runtime", "Weeks 03–05"],
  ["03", "Input, Events & Story", "Weeks 06–08"],
  ["04", "Creature & Party Data", "Weeks 09–11"],
  ["05", "Battle Architecture", "Weeks 12–16"],
  ["06", "Items, Menus & UI", "Weeks 17–19"],
  ["07", "Persistence, Link & Integration", "Weeks 20–21"],
  ["08", "Comparison & Verification", "Weeks 22–24"],
];

const outcomes = [
  "Map a large RPG codebase from its runtime shell to its major subsystems.",
  "Trace control flow through concrete files, functions, state, callbacks, and scripts.",
  "Explain the data contracts behind world, creature, battle, UI, and persistence systems.",
  "Evaluate architecture claims against primary source evidence.",
  "Produce a practical, source-grounded technical design for an RPG system.",
];

export default function SyllabusPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Course guide"
        title="Syllabus"
        description="The complete contract for this course: what you will learn, how the 24 weeks are organized, what work is expected, and how mastery is assessed."
        action={
          <button
            data-demo-action
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-[#172033]/[0.08] bg-white px-4 text-[12px] font-semibold text-[#596275] shadow-sm transition hover:border-[#4557f6]/25 hover:text-[#4557f6]"
          >
            <Icon name="download" className="size-4" />
            Download syllabus
          </button>
        }
      />

      <section className="relative mt-6 overflow-hidden rounded-[24px] bg-[#202b43] p-6 text-white shadow-[0_16px_42px_rgba(30,40,62,0.16)] sm:p-8">
        <div className="blueprint-dark-grid pointer-events-none absolute inset-0 opacity-[0.18]" />
        <div className="pointer-events-none absolute -right-20 -top-28 size-[360px] rounded-full bg-[#4557f6]/20 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-[760px]">
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone="blue">Advanced</Tag>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78869c]">
                AIU · Technical Design
              </span>
            </div>
            <h3 className="mt-5 text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-[34px]">
              Creature Collector RPG: Technical Design
            </h3>
            <p className="mt-4 max-w-[700px] text-[12px] leading-6 text-[#a4afc1]">
              Learn how a production-scale creature-collector RPG is organized,
              how its systems collaborate at runtime, and how to move from a
              high-level architecture map to precise source-level reasoning.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["24", "Weeks"],
              ["48", "Lectures"],
              ["24", "Labs"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="min-w-[76px] rounded-xl border border-white/10 bg-white/[0.05] p-3 text-center"
              >
                <p className="text-lg font-semibold">{value}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#7e8ba1]">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <div className="space-y-5">
          <section className="dashboard-card p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eef0ff] text-[#4557f6]">
                <Icon name="target" className="size-5" />
              </span>
              <div>
                <p className="dashboard-eyebrow">Learning outcomes</p>
                <h3 className="mt-1.5 dashboard-card-title">
                  By the end of this course, you can…
                </h3>
              </div>
            </div>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2">
              {outcomes.map((outcome, index) => (
                <li
                  key={outcome}
                  className={`flex gap-3 rounded-xl border border-[#172033]/[0.065] bg-[#fafbfc] p-4 ${
                    index === outcomes.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <span className="font-mono text-[10px] font-bold text-[#4557f6]">
                    0{index + 1}
                  </span>
                  <span className="text-[11px] leading-5 text-[#697285]">
                    {outcome}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="dashboard-card">
            <div className="dashboard-card-header">
              <div>
                <p className="dashboard-eyebrow">Course schedule</p>
                <h3 className="mt-1.5 dashboard-card-title">
                  Eight module arcs
                </h3>
              </div>
              <span className="text-[11px] text-[#687184]">
                2 lectures + 1 lab each week
              </span>
            </div>
            <div className="grid sm:grid-cols-2">
              {modules.map(([number, title, weeks], index) => (
                <div
                  key={number}
                  className={`flex items-center gap-4 px-5 py-4 sm:px-6 ${
                    index < modules.length - 2
                      ? "border-b border-[#172033]/[0.065]"
                      : ""
                  } ${index % 2 === 0 ? "sm:border-r" : ""}`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-xl font-mono text-[10px] font-semibold ${
                      number === "03"
                        ? "bg-[#4557f6] text-white"
                        : Number(number) < 3
                          ? "bg-[#eaf8f2] text-[#2f946b]"
                          : "bg-[#f1f2f5] text-[#7e8798]"
                    }`}
                  >
                    {number}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold text-[#4a5467]">
                      {title}
                    </p>
                    <p className="mt-1 text-[10px] text-[#687184]">{weeks}</p>
                  </div>
                  {number === "03" && (
                    <span className="ml-auto size-1.5 shrink-0 rounded-full bg-[#4557f6]" />
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="dashboard-card p-5 sm:p-6">
            <p className="dashboard-eyebrow">Grading policy</p>
            <h3 className="mt-1.5 dashboard-card-title">Course weights</h3>
            <div className="mt-5 flex h-2 overflow-hidden rounded-full">
              <span className="w-[30%] bg-[#4557f6]" />
              <span className="w-[15%] bg-[#8b6bd8]" />
              <span className="w-[20%] bg-[#3cad7d]" />
              <span className="w-[15%] bg-[#efa94c]" />
              <span className="w-[20%] bg-[#ed7278]" />
            </div>
            <div className="mt-5 space-y-4">
              {[
                ["Assignments", "30%", "bg-[#4557f6]"],
                ["Quizzes", "15%", "bg-[#8b6bd8]"],
                ["Labs / activities", "20%", "bg-[#3cad7d]"],
                ["Midterm", "15%", "bg-[#efa94c]"],
                ["Final exam", "20%", "bg-[#ed7278]"],
              ].map(([label, value, color]) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`size-2 rounded-full ${color}`} />
                  <span className="flex-1 text-[11px] text-[#667084]">
                    {label}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#4d576a]">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="dashboard-card p-5 sm:p-6">
            <p className="dashboard-eyebrow">Course rhythm</p>
            <h3 className="mt-1.5 dashboard-card-title">A typical week</h3>
            <div className="mt-5 space-y-3">
              {[
                ["Monday", "Lecture · Concepts & architecture", "lecture"],
                ["Wednesday", "Lecture · Source walkthrough", "lecture"],
                ["Friday", "Lab · Expected output + rubric", "labs"],
                ["Sunday", "Assignment checkpoint", "assignments"],
              ].map(([day, item, icon]) => (
                <div
                  key={day}
                  className="flex items-center gap-3 rounded-xl bg-[#f7f8fa] p-3"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-[#4557f6] shadow-sm">
                    <Icon
                      name={icon as "lecture" | "labs" | "assignments"}
                      className="size-4"
                    />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold text-[#4f596c]">
                      {day}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#687184]">{item}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
