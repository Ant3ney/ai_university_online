"use client";

import { useActionState, useState } from "react";
import { Icon } from "@/app/components/icons";
import { connectCatalogCourse } from "@/app/get-started/actions";

const initialState = { status: "idle", message: "" } as const;

export function CourseSetupForm({ exampleUrl }: { exampleUrl: string }) {
  const [state, formAction, pending] = useActionState(
    connectCatalogCourse,
    initialState,
  );
  const [courseUrl, setCourseUrl] = useState("");

  return (
    <form action={formAction} className="mt-7">
      <label
        htmlFor="course-url"
        className="text-[11px] font-semibold text-[#4f596b]"
      >
        AIU Catalog course URL
      </label>
      <div className="mt-2 rounded-2xl border border-[#dfe2e9] bg-white p-2 shadow-[0_8px_30px_rgba(38,47,70,0.05)] transition focus-within:border-[#4557f6]/50 focus-within:ring-4 focus-within:ring-[#4557f6]/[0.08]">
        <div className="flex items-center gap-2 px-2">
          <Icon name="book" className="size-[18px] shrink-0 text-[#697285]" />
          <input
            id="course-url"
            name="courseUrl"
            type="url"
            value={courseUrl}
            onChange={(event) => setCourseUrl(event.target.value)}
            placeholder="https://ai-university.anthonycavuoti.com/courses/..."
            autoComplete="url"
            spellCheck={false}
            aria-invalid={state.status === "error"}
            aria-describedby="course-url-help course-url-error"
            required
            className="h-11 min-w-0 flex-1 bg-transparent text-[12px] text-[#293248] outline-none placeholder:text-[#667084]"
          />
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <p id="course-url-help" className="text-[11px] text-[#626c7e]">
          Course page and API URLs are both supported.
        </p>
        <button
          type="button"
          onClick={() => setCourseUrl(exampleUrl)}
          className="inline-flex h-11 items-center rounded-lg px-2 text-[11px] font-semibold text-[#4557f6] transition hover:bg-[#f0f2ff] hover:text-[#3043da]"
        >
          Use example course
        </button>
      </div>

      <div
        id="course-url-error"
        className={`mt-4 rounded-xl border border-[#efc9cb] bg-[#fff5f5] px-3.5 py-3 text-[11px] leading-5 text-[#a3444a] ${
          state.status === "error" ? "block" : "hidden"
        }`}
        role="alert"
      >
        {state.message}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="group mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#4557f6] px-5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(69,87,246,0.24)] transition hover:-translate-y-0.5 hover:bg-[#3548ed] disabled:pointer-events-none disabled:opacity-70"
      >
        {pending ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Reading course data…
          </>
        ) : (
          <>
            Connect course
            <Icon
              name="arrow-right"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </>
        )}
      </button>

      <p className="mt-4 text-center text-[10px] leading-4 text-[#5f687a]">
        The classroom reads public metadata and published course files. It does
        not modify the Catalog or repository.
      </p>
    </form>
  );
}
