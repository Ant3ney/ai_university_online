import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/app/components/course-ui";
import { LiveClassroom } from "@/app/components/live-classroom";
import {
  requireCurrentCourseRuntime,
  requireCurrentLectureDetail,
} from "@/app/lib/current-course";

export const metadata: Metadata = {
  title: "Classroom",
  description: "Join your prepared AIU lecture session.",
};

export default async function LiveClassPage({
  searchParams,
}: {
  searchParams: Promise<{ lecture?: string | string[] }>;
}) {
  const runtime = await requireCurrentCourseRuntime();

  const { lecture: rawLecture } = await searchParams;
  const requestedLecture =
    typeof rawLecture === "string" ? rawLecture : undefined;
  const selectedLecture = runtime.lectures.find(
    (lecture) => lecture.id === requestedLecture,
  );
  if (rawLecture && !selectedLecture) redirect("/dashboard/live-class");
  const lecture = await requireCurrentLectureDetail(selectedLecture?.id);

  return (
    <div>
      <PageHeader
        eyebrow="Catalog-backed lecture"
        title="Join the classroom"
        description={`This session is assembled from ${runtime.course.title}'s published objectives, transcript, presentation cues, and source references.`}
      />
      <LiveClassroom
        key={lecture.id}
        course={runtime.course}
        lecture={lecture}
        lectureCount={runtime.lectureCount}
      />
    </div>
  );
}
