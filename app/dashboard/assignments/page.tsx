import type { Metadata } from "next";
import { Icon } from "@/app/components/icons";
import { MetricCard, PageHeader, Tag } from "@/app/components/course-ui";

export const metadata: Metadata = {
  title: "Assignments",
  description: "Course homework, projects, deadlines, and submissions.",
};

const assignments = [
  {
    number: "07",
    title: "Object Event Flow Trace",
    description:
      "Trace one object event from its map template through active state, movement callback, and trigger dispatch.",
    due: "Tomorrow · 11:59 PM",
    points: "40 points",
    objectives: "LO-3.1 · LO-3.2",
    status: "Due soon",
    tone: "amber" as const,
  },
  {
    number: "06",
    title: "Input Dispatch Diagram",
    description:
      "Map the input path from the hardware abstraction layer to the active overworld handler.",
    due: "Submitted Jul 10",
    points: "38 / 40",
    objectives: "LO-3.1",
    status: "Graded",
    tone: "mint" as const,
  },
  {
    number: "05",
    title: "Overworld Runtime Brief",
    description:
      "Explain how map loading, object templates, and the field loop cooperate at runtime.",
    due: "Submitted Jul 03",
    points: "36 / 40",
    objectives: "LO-2.3 · LO-2.4",
    status: "Graded",
    tone: "mint" as const,
  },
  {
    number: "08",
    title: "Story System Design Memo",
    description:
      "Propose a small story-state feature using the course source conventions and control-flow patterns.",
    due: "Jul 23 · 11:59 PM",
    points: "50 points",
    objectives: "LO-3.3 · LO-3.4",
    status: "Upcoming",
    tone: "blue" as const,
  },
];

export default function AssignmentsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Coursework"
        title="Assignments"
        description="Homework and projects turn each module’s source focus into a concrete artifact. Open an assignment to see its prompt, objectives, rubric, and submission requirements."
        action={
          <button
            data-demo-action
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-[#172033]/[0.08] bg-white px-4 text-[12px] font-semibold text-[#596275] shadow-sm transition hover:border-[#4557f6]/25 hover:text-[#4557f6]"
          >
            <Icon name="calendar" className="size-4" />
            Course calendar
          </button>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Due this week"
          value="2"
          detail="items"
          icon="clock"
          tone="amber"
        />
        <MetricCard
          label="Submitted"
          value="6"
          detail="of 8"
          icon="check"
          tone="mint"
        />
        <MetricCard
          label="Average"
          value="91%"
          detail="homework"
          icon="target"
        />
        <MetricCard
          label="Course weight"
          value="30%"
          detail="of grade"
          icon="assignments"
          tone="violet"
        />
      </div>

      <section className="mt-5 dashboard-card">
        <div className="dashboard-card-header flex-wrap gap-4">
          <div>
            <p className="dashboard-eyebrow">All coursework</p>
            <h3 className="mt-1.5 dashboard-card-title">Assignment list</h3>
          </div>
          <div className="flex items-center gap-2">
            {[
              ["All", true],
              ["Open", false],
              ["Submitted", false],
            ].map(([label, active]) => (
              <button
                key={label as string}
                data-demo-action
                aria-pressed={Boolean(active)}
                className={`h-10 rounded-lg px-3 text-[11px] font-semibold transition ${
                  active
                    ? "bg-[#172033] text-white"
                    : "text-[#7d8596] hover:bg-[#f2f3f6]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#172033]/[0.065]">
          {assignments.map((assignment) => (
            <article
              key={assignment.number}
              className="group grid gap-4 px-5 py-5 transition hover:bg-[#fafbfc] sm:px-6 lg:grid-cols-[54px_minmax(0,1fr)_140px_90px] lg:items-center"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-[#f1f2f5] font-mono text-[12px] font-semibold text-[#667084] transition group-hover:bg-[#eef0ff] group-hover:text-[#4557f6]">
                {assignment.number}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="text-xs font-semibold text-[#354057]">
                    {assignment.title}
                  </h4>
                  <Tag tone={assignment.tone}>{assignment.status}</Tag>
                </div>
                <p className="mt-2 max-w-[660px] text-[11px] leading-4 text-[#687184]">
                  {assignment.description}
                </p>
                <p className="mt-2 font-mono text-[10px] font-medium text-[#687184]">
                  {assignment.objectives}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#596275]">
                  {assignment.due}
                </p>
                <p className="mt-1 text-[10px] text-[#6f788a]">
                  {assignment.points}
                </p>
              </div>
              <button
                data-demo-action
                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#dfe2e8] bg-white px-3 py-2 text-[11px] font-semibold text-[#566074] transition group-hover:border-[#4557f6]/25 group-hover:text-[#4557f6]"
              >
                Open
                <Icon name="chevron-right" className="size-3" />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
