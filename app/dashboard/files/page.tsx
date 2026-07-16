import type { Metadata } from "next";
import { CourseFiles } from "@/app/components/course-files";
import { PageHeader } from "@/app/components/course-ui";

export const metadata: Metadata = {
  title: "Course files",
  description: "Syllabus, study guides, lecture notes, labs, and source files.",
};

export default function FilesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Course library"
        title="Files"
        description="Find every learner-facing artifact in the course package—from the syllabus and reading list to current lecture notes, labs, assignments, study guides, and source indexes."
      />
      <CourseFiles />
    </div>
  );
}
