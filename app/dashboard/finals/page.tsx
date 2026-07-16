import type { Metadata } from "next";
import { Icon } from "@/app/components/icons";
import { MetricCard, PageHeader, Tag } from "@/app/components/course-ui";

export const metadata: Metadata = {
  title: "Finals",
  description: "Final exam and capstone project requirements.",
};

export default function FinalsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Week 24 culmination"
        title="Finals"
        description="The course concludes with a cumulative final exam and a capstone technical-design artifact that connects architecture, source evidence, and practical reasoning."
        action={<Tag tone="violet">Unlocks in Week 22</Tag>}
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Final week"
          value="24"
          detail="course close"
          icon="calendar"
          tone="violet"
        />
        <MetricCard
          label="Milestones"
          value="2"
          detail="exam + project"
          icon="target"
        />
        <MetricCard
          label="Current progress"
          value="29%"
          detail="of course"
          icon="dashboard"
        />
        <MetricCard
          label="Course weight"
          value="20%"
          detail="final exam"
          icon="finals"
          tone="amber"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <article className="dashboard-card overflow-hidden">
          <div className="relative overflow-hidden bg-[#202b43] p-6 text-white sm:p-7">
            <div className="blueprint-dark-grid absolute inset-0 opacity-[0.16]" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-[#8a6cdb]">
                  <Icon name="finals" className="size-[22px]" />
                </span>
                <Tag tone="violet">Locked</Tag>
              </div>
              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a394e8]">
                Milestone 01 · Final exam
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
                Cumulative Systems Architecture
              </h3>
              <p className="mt-3 text-[12px] leading-5 text-[#9da8bb]">
                Demonstrate command of the full runtime: world systems, data,
                battle architecture, UI, persistence, integration, and source
                verification.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#172033]/[0.065] border-b border-[#172033]/[0.065]">
            {[
              ["2 hours", "Time limit"],
              ["Week 24", "Availability"],
              ["20%", "Grade weight"],
            ].map(([value, label]) => (
              <div key={label} className="p-4 text-center">
                <p className="text-xs font-semibold text-[#465064]">{value}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-[#687184]">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between p-5 sm:px-6">
            <p className="inline-flex items-center gap-2 text-[10px] text-[#667084]">
              <Icon name="lock" className="size-3.5" />
              Study guide available in Week 20
            </p>
            <button disabled className="text-[11px] font-semibold text-[#a1a7b2]">
              View exam
            </button>
          </div>
        </article>

        <article className="dashboard-card overflow-hidden">
          <div className="relative overflow-hidden bg-[#4557f6] p-6 text-white sm:p-7">
            <div className="cta-grid absolute inset-0 opacity-[0.12]" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-white/15">
                  <Icon name="assignments" className="size-[22px]" />
                </span>
                <Tag tone="blue">Preview available</Tag>
              </div>
              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.15em] text-[#cbd0ff]">
                Milestone 02 · Course project
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
                Capstone Technical Design
              </h3>
              <p className="mt-3 text-[12px] leading-5 text-[#d5d9ff]">
                Produce a source-grounded technical design for a small RPG
                system, with architecture, control flow, data contracts,
                verification, and implementation plan.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#172033]/[0.065] border-b border-[#172033]/[0.065]">
            {[
              ["5 parts", "Deliverables"],
              ["Week 24", "Due date"],
              ["Rubric", "Assessment"],
            ].map(([value, label]) => (
              <div key={label} className="p-4 text-center">
                <p className="text-xs font-semibold text-[#465064]">{value}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-[#687184]">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between p-5 sm:px-6">
            <p className="inline-flex items-center gap-2 text-[10px] text-[#667084]">
              <Icon name="check" className="size-3.5 text-[#32986e]" />
              Requirements and rubric visible now
            </p>
            <button
              data-demo-action
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4557f6]"
            >
              Preview project
              <Icon name="arrow-right" className="size-3" />
            </button>
          </div>
        </article>
      </div>

      <section className="mt-5 dashboard-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="dashboard-eyebrow">Capstone path</p>
            <h3 className="mt-1.5 dashboard-card-title">Five deliverables</h3>
          </div>
          <p className="text-[11px] text-[#687184]">
            Milestones open as the matching course modules are completed.
          </p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[
            ["01", "System scope", "Week 16"],
            ["02", "Architecture map", "Week 18"],
            ["03", "Source evidence", "Week 20"],
            ["04", "Verification plan", "Week 22"],
            ["05", "Final design", "Week 24"],
          ].map(([number, title, week]) => (
            <div
              key={number}
              className="rounded-xl border border-[#172033]/[0.07] bg-[#fafbfc] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-[#4557f6]">
                  {number}
                </span>
                <Icon name="lock" className="size-3 text-[#b0b6c1]" />
              </div>
              <p className="mt-5 text-[11px] font-semibold text-[#4a5467]">
                {title}
              </p>
              <p className="mt-1 text-[10px] text-[#687184]">{week}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
