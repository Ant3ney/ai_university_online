import type { Metadata } from "next";
import { Icon } from "@/app/components/icons";
import { MetricCard, PageHeader, Tag } from "@/app/components/course-ui";

export const metadata: Metadata = {
  title: "Quizzes",
  description: "Course mastery checks, quiz windows, and results.",
};

const quizzes = [
  {
    number: "04",
    title: "Input, Events & Story",
    coverage: "Lectures 11–14 · 12 questions",
    date: "Opens Friday · 5:00 PM",
    time: "20 minutes",
    score: "—",
    status: "Upcoming",
    tone: "blue" as const,
  },
  {
    number: "03",
    title: "Overworld Map Runtime",
    coverage: "Lectures 7–10 · 10 questions",
    date: "Completed Jul 03",
    time: "18 min used",
    score: "88%",
    status: "Complete",
    tone: "mint" as const,
  },
  {
    number: "02",
    title: "Map Loading & Object Events",
    coverage: "Lectures 3–6 · 12 questions",
    date: "Completed Jun 19",
    time: "16 min used",
    score: "84%",
    status: "Complete",
    tone: "mint" as const,
  },
  {
    number: "01",
    title: "Runtime Shell & Source Contracts",
    coverage: "Lectures 1–2 · 10 questions",
    date: "Completed Jun 05",
    time: "14 min used",
    score: "86%",
    status: "Complete",
    tone: "mint" as const,
  },
];

export default function QuizzesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Mastery checks"
        title="Quizzes"
        description="Short, focused checks every two weeks help confirm that the core architecture and source paths are clear before the course moves forward."
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Completed"
          value="3"
          detail="of 12"
          icon="check"
          tone="mint"
        />
        <MetricCard
          label="Next quiz"
          value="04"
          detail="this Friday"
          icon="quizzes"
        />
        <MetricCard
          label="Average"
          value="86%"
          detail="quiz score"
          icon="target"
          tone="violet"
        />
        <MetricCard
          label="Course weight"
          value="15%"
          detail="of grade"
          icon="assignments"
          tone="amber"
        />
      </div>

      <section className="mt-5 overflow-hidden rounded-[22px] bg-[#202b43] text-white shadow-[0_14px_38px_rgba(30,40,61,0.14)]">
        <div className="blueprint-dark-grid relative p-6 sm:p-7">
          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#4557f6]">
                <Icon name="quizzes" className="size-6" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91a0ff]">
                    Quiz 04 · Opens Friday
                  </p>
                  <Tag tone="amber">Upcoming</Tag>
                </div>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em]">
                  Input, Events & Story
                </h3>
                <p className="mt-2 text-[11px] leading-5 text-[#9aa6ba]">
                  12 questions · 20 minutes · 2 attempts · Lectures 11–14
                </p>
              </div>
            </div>
            <button
              data-demo-action
              className="inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-white px-4 text-[11px] font-semibold text-[#3547df] transition hover:-translate-y-0.5"
            >
              <Icon name="book" className="size-4" />
              Review objectives
            </button>
          </div>
        </div>
      </section>

      <section className="mt-5 dashboard-card">
        <div className="dashboard-card-header">
          <div>
            <p className="dashboard-eyebrow">Assessment history</p>
            <h3 className="mt-1.5 dashboard-card-title">All quizzes</h3>
          </div>
          <span className="text-[11px] text-[#687184]">
            Highest attempt counts
          </span>
        </div>
        <div className="divide-y divide-[#172033]/[0.065]">
          {quizzes.map((quiz) => (
            <div
              key={quiz.number}
              className="group grid gap-4 px-5 py-5 transition hover:bg-[#fafbfc] sm:px-6 lg:grid-cols-[50px_minmax(0,1fr)_160px_80px_90px] lg:items-center"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-[#f1f2f6] font-mono text-[11px] font-semibold text-[#687184]">
                {quiz.number}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-xs font-semibold text-[#354057]">
                    {quiz.title}
                  </p>
                  <Tag tone={quiz.tone}>{quiz.status}</Tag>
                </div>
                <p className="mt-1.5 text-[11px] text-[#667084]">
                  {quiz.coverage}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#596275]">
                  {quiz.date}
                </p>
                <p className="mt-1 text-[10px] text-[#6f788a]">{quiz.time}</p>
              </div>
              <p
                className={`text-lg font-semibold tracking-[-0.03em] ${
                  quiz.score === "—" ? "text-[#a7adb8]" : "text-[#2f936b]"
                }`}
              >
                {quiz.score}
              </p>
              <button
                data-demo-action
                className="inline-flex w-fit items-center gap-1.5 text-[11px] font-semibold text-[#4557f6]"
              >
                {quiz.score === "—" ? "Preview" : "Results"}
                <Icon name="chevron-right" className="size-3" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
