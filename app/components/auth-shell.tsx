import type { ReactNode } from "react";
import Link from "next/link";
import { Brand, BrandMark } from "@/app/components/brand";
import { Icon } from "@/app/components/icons";

export function AuthShell({
  children,
  mode,
}: {
  children: ReactNode;
  mode: "signin" | "signup";
}) {
  const isSignup = mode === "signup";

  return (
    <main className="grid min-h-screen bg-[#fbfaf7] lg:grid-cols-[0.92fr_1.08fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#182136] p-12 text-white lg:flex lg:flex-col xl:p-16">
        <div className="blueprint-dark-grid absolute inset-0 opacity-20" />
        <div className="pointer-events-none absolute -left-28 bottom-[-80px] size-[440px] rounded-full bg-[#4557f6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 top-[-100px] size-[420px] rounded-full bg-[#f2b94e]/10 blur-3xl" />
        <div className="relative z-10">
          <Brand inverse />
        </div>
        <div className="relative z-10 my-auto max-w-[520px] py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#91a0ff]">
            Your course, in motion
          </p>
          <h2 className="mt-5 text-[44px] font-semibold leading-[1.04] tracking-[-0.05em] xl:text-[52px]">
            Pick up with purpose. Keep moving with context.
          </h2>
          <p className="mt-6 max-w-[470px] text-[15px] leading-7 text-[#a8b2c6]">
            Every lecture, lab, assignment, and assessment belongs to one
            connected course path. Your classroom remembers where you are and
            shows you what comes next.
          </p>

          <div className="mt-10 max-w-[470px] rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#4557f6] text-white">
                <Icon name="lecture" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-white">
                    Up next in the demo
                  </p>
                  <span className="rounded-full bg-[#f4bd55]/15 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#f4c66c]">
                    Week 07
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold">
                  Object Events & Map Triggers
                </h2>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#8d99af]">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="clock" className="size-3" />2 hours
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="target" className="size-3" />4 objectives
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[62%] rounded-full bg-[#91a0ff]" />
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-3 text-[12px] text-[#7f8ba2]">
          <BrandMark className="!size-7 !rounded-lg !shadow-none" />
          Source-grounded learning, one session at a time.
        </div>
      </section>

      <section className="flex min-h-screen flex-col">
        <div className="flex h-[76px] items-center justify-between px-5 sm:px-8 lg:justify-end lg:px-12">
          <div className="lg:hidden">
            <Brand />
          </div>
          <p className="text-xs text-[#7c8494]">
            {isSignup ? "Already have an account?" : "New to AIU?"}{" "}
            <Link
              href={isSignup ? "/signin" : "/signup"}
              className="font-semibold text-[#4557f6] hover:text-[#3144dc]"
            >
              {isSignup ? "Sign in" : "Create account"}
            </Link>
          </p>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-[#70798a] transition hover:text-[#172033]"
            >
              <span className="rotate-180">
                <Icon name="arrow-right" className="size-4" />
              </span>
              Back to home
            </Link>
            {children}
          </div>
        </div>
        <p className="px-5 pb-7 text-center text-[11px] leading-5 text-[#687184]">
          Prototype walkthrough · Authentication is not connected yet
        </p>
      </section>
    </main>
  );
}
