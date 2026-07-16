import type { Metadata } from "next";
import Link from "next/link";
import { Brand, BrandMark } from "@/app/components/brand";
import { CourseSetupForm } from "@/app/components/course-setup-form";
import { Icon } from "@/app/components/icons";
import { catalogExampleUrl } from "@/app/lib/aiu-catalog";

export const metadata: Metadata = {
  title: "Connect a course",
  description: "Connect an AIU Catalog course to the classroom walkthrough.",
};

export default async function GetStartedPage({
  searchParams,
}: {
  searchParams: Promise<{ issue?: string }>;
}) {
  const { issue } = await searchParams;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f7f5] text-[#172033]">
      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-[0.18]" />
      <div className="pointer-events-none absolute -left-40 top-24 size-[520px] rounded-full bg-[#4557f6]/[0.08] blur-3xl" />
      <div className="pointer-events-none absolute -right-44 bottom-[-140px] size-[560px] rounded-full bg-[#f4bd55]/[0.12] blur-3xl" />

      <header className="relative mx-auto flex h-[78px] w-full max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <Brand />
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-xs font-semibold text-[#697285] transition hover:bg-white hover:text-[#172033]"
        >
          <span className="rotate-180">
            <Icon name="arrow-right" className="size-3.5" />
          </span>
          Back home
        </Link>
      </header>

      <div className="relative mx-auto grid min-h-[calc(100vh-78px)] w-full max-w-[1180px] items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-20 lg:py-16">
        <section className="order-2 max-w-[620px] lg:order-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#4557f6]/15 bg-white/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#4557f6] shadow-sm backdrop-blur">
            <span className="size-1.5 rounded-full bg-[#4557f6]" />
            Test learner · one real course
          </div>
          <h1 className="mt-6 text-[40px] font-semibold leading-[1.04] tracking-[-0.055em] sm:text-[54px] lg:text-[62px]">
            Bring a Catalog course into the classroom.
          </h1>
          <p className="mt-6 max-w-[560px] text-[15px] leading-7 text-[#6f788a]">
            You’ll continue as Alex Morgan, our test student. Paste an AIU
            Catalog course URL and the classroom will read its published course
            record, ordered lecture plan, objectives, transcript, and source
            references.
          </p>

          <div className="mt-8 grid max-w-[570px] gap-3 sm:grid-cols-3">
            {[
              ["01", "Verify the course"],
              ["02", "Load its lecture rail"],
              ["03", "Prepare the classroom"],
            ].map(([number, label]) => (
              <div
                key={number}
                className="rounded-2xl border border-[#172033]/[0.07] bg-white/65 p-4 backdrop-blur-sm"
              >
                <span className="font-mono text-[10px] font-semibold text-[#4557f6]">
                  {number}
                </span>
                <p className="mt-2 text-[11px] font-semibold text-[#4d576b]">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="order-1 rounded-[28px] border border-[#172033]/[0.08] bg-white p-5 shadow-[0_28px_80px_rgba(31,40,63,0.13)] sm:p-7 lg:order-2">
          <div className="flex items-center justify-between gap-4 border-b border-[#eceef2] pb-5">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-[14px] bg-[#e9e8ff] text-[12px] font-bold text-[#4557f6]">
                AM
              </span>
              <div>
                <p className="text-[12px] font-semibold text-[#354057]">
                  Alex Morgan
                </p>
                <p className="mt-1 text-[10px] font-medium text-[#7a8394]">
                  Test student
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf8f2] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.11em] text-[#27815e]">
              <Icon name="check" className="size-3" /> Ready
            </span>
          </div>

          <div className="pt-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#4557f6]">
              Choose your course
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
              Connect the Catalog.
            </h2>
            <p className="mt-2 text-[12px] leading-5 text-[#737c8e]">
              Use the URL from a course page in the AIU Catalog. We’ll validate
              it before changing your dashboard.
            </p>

            {issue === "course-unavailable" && (
              <div className="mt-4 rounded-xl border border-[#efd8a6] bg-[#fff9eb] px-3.5 py-3 text-[11px] leading-5 text-[#825f22]">
                Your saved course could not be refreshed. Reconnect it below or
                choose another Catalog course.
              </div>
            )}

            <CourseSetupForm exampleUrl={catalogExampleUrl} />
          </div>
        </section>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-6 hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#9299a6] xl:flex">
        <BrandMark className="!size-6 !rounded-lg !shadow-none" />
        Catalog-backed walkthrough
      </div>
    </main>
  );
}
