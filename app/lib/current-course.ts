import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  loadCourseRuntime,
  loadLectureDetail,
  type CourseRuntime,
  type LectureDetail,
} from "@/app/lib/aiu-catalog";

export const courseCookieName = "aiu_course_ref";

export const getCurrentCourseReference = cache(async () => {
  const cookieStore = await cookies();
  return cookieStore.get(courseCookieName)?.value ?? null;
});

export const getCurrentCourseRuntime = cache(
  async (): Promise<CourseRuntime | null> => {
    const reference = await getCurrentCourseReference();
    if (!reference) return null;
    return loadCourseRuntime(reference);
  },
);

export const getCurrentLectureDetail = cache(
  async (lectureId?: string): Promise<LectureDetail | null> => {
    const reference = await getCurrentCourseReference();
    if (!reference) return null;
    return loadLectureDetail(reference, lectureId);
  },
);

export async function requireCurrentCourseRuntime(): Promise<CourseRuntime> {
  const reference = await getCurrentCourseReference();
  if (!reference) redirect("/get-started");

  let runtime: CourseRuntime | null = null;
  try {
    runtime = await loadCourseRuntime(reference);
  } catch {
    // The setup route gives the learner a recoverable reconnect path.
  }
  if (!runtime) redirect("/get-started?issue=course-unavailable");
  return runtime;
}

export async function requireCurrentLectureDetail(
  lectureId?: string,
): Promise<LectureDetail> {
  const reference = await getCurrentCourseReference();
  if (!reference) redirect("/get-started");

  let lecture: LectureDetail | null = null;
  try {
    lecture = await loadLectureDetail(reference, lectureId);
  } catch {
    // Reconnect instead of leaving a broken classroom route at a generic 500.
  }
  if (!lecture) redirect("/get-started?issue=course-unavailable");
  return lecture;
}
