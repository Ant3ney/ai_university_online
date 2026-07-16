import type { Metadata } from "next";
import { Icon } from "@/app/components/icons";
import { MetricCard, PageHeader, Tag } from "@/app/components/course-ui";

export const metadata: Metadata = {
  title: "Labs",
  description: "Hands-on course labs, expected outputs, and rubrics.",
};

const labs = [
  {
    week: "Week 07",
    number: "Lab 07",
    title: "Trace an Object Event",
    description:
      "Instrument one NPC movement path and document the handoff from object template to callback to map trigger.",
    steps: 6,
    time: "90 min",
    due: "Sunday",
    progress: 0,
    tone: "blue" as const,
    status: "Ready",
  },
  {
    week: "Week 06",
    number: "Lab 06",
    title: "Input Handler Call Graph",
    description:
      "Build and annotate a call graph for the overworld input dispatch path.",
    steps: 5,
    time: "75 min",
    due: "Completed",
    progress: 100,
    tone: "mint" as const,
    status: "Complete",
  },
  {
    week: "Week 05",
    number: "Lab 05",
    title: "Map Runtime Observation",
    description:
      "Observe and explain the field loop, object updates, and map transition boundary.",
    steps: 7,
    time: "2 hours",
    due: "Completed",
    progress: 100,
    tone: "mint" as const,
    status: "Complete",
  },
  {
    week: "Week 08",
    number: "Lab 08",
    title: "Script State Experiment",
    description:
      "Design a controlled experiment around flags, variables, and script re-entry behavior.",
    steps: 8,
    time: "2 hours",
    due: "Unlocks Jul 20",
    progress: 0,
    tone: "neutral" as const,
    status: "Locked",
  },
];

export default function LabsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Hands-on learning"
        title="Labs"
        description="Each lab turns a lecture concept into observable, source-level work. Follow the setup, complete the steps, verify the expected output, and submit against the rubric."
        action={
          <button
            data-demo-action
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-[#4557f6] px-4 text-[12px] font-semibold text-white shadow-[0_8px_20px_rgba(69,87,246,0.18)] transition hover:-translate-y-0.5 hover:bg-[#3548ed]"
          >
            <Icon name="play" className="size-4" />
            Continue Lab 07
          </button>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Completed"
          value="6"
          detail="of 24"
          icon="check"
          tone="mint"
        />
        <MetricCard
          label="Current lab"
          value="07"
          detail="week 07"
          icon="labs"
        />
        <MetricCard
          label="Average"
          value="90%"
          detail="lab work"
          icon="target"
          tone="violet"
        />
        <MetricCard
          label="Course weight"
          value="20%"
          detail="of grade"
          icon="assignments"
          tone="amber"
        />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {labs.map((lab) => (
          <article
            key={lab.number}
            className="dashboard-card group overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_35px_rgba(34,43,67,0.08)]"
          >
            <div className="flex items-start gap-4 p-5 sm:p-6">
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl ${
                  lab.status === "Complete"
                    ? "bg-[#eaf8f2] text-[#2e946c]"
                    : lab.status === "Locked"
                      ? "bg-[#f1f2f5] text-[#9aa1af]"
                      : "bg-[#eef0ff] text-[#4557f6]"
                }`}
              >
                <Icon
                  name={lab.status === "Locked" ? "lock" : "labs"}
                  className="size-5"
                />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="dashboard-eyebrow">
                    {lab.week} · {lab.number}
                  </p>
                  <Tag tone={lab.tone}>{lab.status}</Tag>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-[#354057]">
                  {lab.title}
                </h3>
                <p className="mt-2 text-[11px] leading-5 text-[#818a9c]">
                  {lab.description}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 border-y border-[#172033]/[0.06] bg-[#fafbfc] px-5 py-3 text-[10px] text-[#667084] sm:px-6">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="assignments" className="size-3" />
                {lab.steps} steps
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="clock" className="size-3" />
                {lab.time}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="calendar" className="size-3" />
                {lab.due}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 p-5 sm:px-6">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eceef2]">
                  <div
                    className="h-full rounded-full bg-[#4557f6]"
                    style={{ width: `${lab.progress}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] font-semibold text-[#8c94a4]">
                  {lab.progress}%
                </span>
              </div>
              <button
                data-demo-action={lab.status !== "Locked" ? true : undefined}
                disabled={lab.status === "Locked"}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4557f6] disabled:text-[#a4aab5]"
              >
                {lab.status === "Complete" ? "Review" : "Open lab"}
                <Icon name="arrow-right" className="size-3" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
