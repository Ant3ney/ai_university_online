import type { ReactNode } from "react";
import { DashboardShell } from "@/app/components/dashboard-shell";
import { requireCurrentCourseRuntime } from "@/app/lib/current-course";

export default async function ClassroomLayout({
  children,
}: {
  children: ReactNode;
}) {
  const runtime = await requireCurrentCourseRuntime();

  return (
    <DashboardShell
      course={runtime.course}
      currentLecture={runtime.currentLecture}
      lectureCount={runtime.lectureCount}
      weeks={runtime.weeks}
    >
      {children}
    </DashboardShell>
  );
}
