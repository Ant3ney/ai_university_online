"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  CatalogError,
  loadCourseRuntime,
  loadLectureDetail,
  normalizeCatalogCourseUrl,
} from "@/app/lib/aiu-catalog";
import { courseCookieName } from "@/app/lib/current-course";

export type CourseSetupState = {
  status: "idle" | "error";
  message: string;
};

export async function connectCatalogCourse(
  _previousState: CourseSetupState,
  formData: FormData,
): Promise<CourseSetupState> {
  const rawValue = formData.get("courseUrl");
  if (typeof rawValue !== "string" || !rawValue.trim()) {
    return {
      status: "error",
      message: "Paste an AIU Catalog course URL to continue.",
    };
  }

  let apiUrl: string;
  try {
    apiUrl = normalizeCatalogCourseUrl(rawValue).apiUrl;
    await loadCourseRuntime(apiUrl);
    await loadLectureDetail(apiUrl);
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof CatalogError
          ? error.message
          : "The course could not be connected. Please try again.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(courseCookieName, apiUrl, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect("/dashboard");
}
