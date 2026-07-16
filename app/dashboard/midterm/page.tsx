import type { Metadata } from "next";
import { Icon } from "@/app/components/icons";
import { MetricCard, PageHeader, Tag } from "@/app/components/course-ui";

export const metadata: Metadata = {
  title: "Midterm",
  description: "Midterm coverage, readiness, format, and study plan.",
};

const coverage = [
  {
    module: "Module 01",
    title: "Runtime Shell & Source Contracts",
    weeks: "Weeks 01–02",
    readiness: 100,
    tone: "bg-[#3cad7d]",
  },
  {
    module: "Module 02",
    title: "Overworld Map Runtime",
    weeks: "Weeks 03–05",
    readiness: 92,
    tone: "bg-[#3cad7d]",
  },
  {
    module: "Module 03",
    title: "Input, Events & Story",
    weeks: "Weeks 06–08",
    readiness: 62,
    tone: "bg-[#4557f6]",
  },
  {
    module: "Module 04",
    title: "Creature & Party Data",
    weeks: "Weeks 09–11",
    readiness: 0,
    tone: "bg-[#dfe2e9]",
  },
];

export default function MidtermPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Week 12 assessment"
        title="Midterm"
        description="A cumulative source-reading and architecture assessment covering the first half of the course. Your study plan will update as each module is completed."
        action={
          <Tag tone="violet">
            <span className="mr-1.5 size-1.5 rounded-full bg-current opacity-60" />
            Locked until Week 12
          </Tag>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Exam week"
          value="12"
          detail="mid-course"
          icon="calendar"
          tone="violet"
        />
        <MetricCard
          label="Time limit"
          value="2 hr"
          detail="one attempt"
          icon="clock"
          tone="amber"
        />
        <MetricCard
          label="Current readiness"
          value="64%"
          detail="estimated"
          icon="target"
        />
        <MetricCard
          label="Course weight"
          value="15%"
          detail="of grade"
          icon="midterm"
          tone="mint"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.65fr)]">
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <div>
              <p className="dashboard-eyebrow">Coverage map</p>
              <h3 className="mt-1.5 dashboard-card-title">
                Four module arcs
              </h3>
            </div>
            <span className="text-[11px] text-[#687184]">Weeks 01–11</span>
          </div>
          <div className="divide-y divide-[#172033]/[0.065]">
            {coverage.map((item) => (
              <div
                key={item.module}
                className="grid gap-4 px-5 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_180px] lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-xs font-semibold text-[#354057]">
                      {item.title}
                    </p>
                    {item.readiness === 100 ? (
                      <Tag tone="mint">Ready</Tag>
                    ) : item.readiness === 0 ? (
                      <Tag>Not started</Tag>
                    ) : (
                      <Tag tone="blue">In progress</Tag>
                    )}
                  </div>
                  <p className="mt-1.5 text-[10px] font-medium text-[#687184]">
                    {item.module} · {item.weeks}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eceef2]">
                    <div
                      className={`h-full rounded-full ${item.tone}`}
                      style={{ width: `${item.readiness}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-[10px] font-semibold text-[#788194]">
                    {item.readiness}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="relative overflow-hidden rounded-[22px] bg-[#202b43] p-5 text-white sm:p-6">
            <div className="blueprint-dark-grid absolute inset-0 opacity-[0.16]" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-[#8a6cdb]">
                  <Icon name="midterm" className="size-5" />
                </span>
                <Icon name="lock" className="size-4 text-[#718098]" />
              </div>
              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#9d8ce8]">
                Exam format
              </p>
              <h3 className="mt-2 text-base font-semibold">
                Architecture + source trace
              </h3>
              <ul className="mt-5 space-y-3 text-[11px] text-[#9ba6b8]">
                {[
                  "20 concept and source-reading questions",
                  "2 short control-flow traces",
                  "1 architecture explanation",
                  "Open course source packet",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Icon
                      name="check"
                      className="mt-0.5 size-3 shrink-0 text-[#91a0ff]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="dashboard-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="dashboard-eyebrow">Study plan</p>
                <h3 className="mt-1.5 dashboard-card-title">Next steps</h3>
              </div>
              <span className="text-[11px] font-semibold text-[#4557f6]">
                2 of 5
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {[
                ["Review Module 01 guide", true],
                ["Retry Quiz 02 questions", true],
                ["Finish Module 03 lectures", false],
                ["Complete source trace practice", false],
                ["Open midterm study guide", false],
              ].map(([item, done]) => (
                <div key={item as string} className="flex items-center gap-3">
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full ${
                      done
                        ? "bg-[#e7f7f0] text-[#2f956d]"
                        : "border border-[#dfe2e8] text-transparent"
                    }`}
                  >
                    <Icon name="check" className="size-3" />
                  </span>
                  <span
                    className={`text-[11px] ${
                      done ? "text-[#687184] line-through" : "text-[#657084]"
                    }`}
                  >
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
