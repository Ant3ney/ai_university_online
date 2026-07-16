import type { ReactNode } from "react";
import { Icon, type IconName } from "@/app/components/icons";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div className="max-w-[740px]">
        <p className="dashboard-eyebrow">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-[30px]">
          {title}
        </h2>
        <p className="mt-2 max-w-[680px] text-sm leading-6 text-[#798193]">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  detail,
  icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  detail: string;
  icon: IconName;
  tone?: "blue" | "amber" | "mint" | "violet";
}) {
  const tones = {
    blue: "bg-[#eef0ff] text-[#4557f6]",
    amber: "bg-[#fff4df] text-[#b7791f]",
    mint: "bg-[#eaf8f2] text-[#2e936b]",
    violet: "bg-[#f2edff] text-[#7a5bc7]",
  };

  return (
    <article className="dashboard-card flex items-center gap-4 p-4 sm:p-5">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl ${tones[tone]}`}
      >
        <Icon name={icon} className="size-5" />
      </span>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#687184]">
          {label}
        </p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xl font-semibold tracking-[-0.03em] text-[#354057]">
            {value}
          </span>
          <span className="text-[10px] text-[#687184]">{detail}</span>
        </div>
      </div>
    </article>
  );
}

export function Tag({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "blue" | "amber" | "mint" | "violet" | "red";
}) {
  const tones = {
    neutral: "bg-[#f2f3f6] text-[#737c8e]",
    blue: "bg-[#eef0ff] text-[#4557f6]",
    amber: "bg-[#fff2dc] text-[#a96d1e]",
    mint: "bg-[#e9f8f1] text-[#287e5e]",
    violet: "bg-[#f1ecff] text-[#7253bc]",
    red: "bg-[#fff0f0] text-[#c4545b]",
  };

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.11em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
