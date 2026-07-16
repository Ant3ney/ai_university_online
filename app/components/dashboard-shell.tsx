"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/app/components/brand";
import { Icon, type IconName } from "@/app/components/icons";
import type {
  CatalogCourse,
  LectureSummary,
} from "@/app/lib/aiu-catalog";

const navGroups: Array<{
  label: string;
  items: Array<{ label: string; href: string; icon: IconName }>;
}> = [
  {
    label: "Course",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
      {
        label: "Join lecture",
        href: "/dashboard/live-class",
        icon: "lecture",
      },
      {
        label: "Assignments",
        href: "/dashboard/assignments",
        icon: "assignments",
      },
      { label: "Labs", href: "/dashboard/labs", icon: "labs" },
    ],
  },
  {
    label: "Assessments",
    items: [
      { label: "Quizzes", href: "/dashboard/quizzes", icon: "quizzes" },
      { label: "Midterm", href: "/dashboard/midterm", icon: "midterm" },
      { label: "Finals", href: "/dashboard/finals", icon: "finals" },
    ],
  },
  {
    label: "Course materials",
    items: [
      { label: "Syllabus", href: "/dashboard/syllabus", icon: "syllabus" },
      { label: "Files", href: "/dashboard/files", icon: "files" },
    ],
  },
];

const pageNames: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/live-class": "Classroom",
  "/dashboard/assignments": "Assignments",
  "/dashboard/labs": "Labs",
  "/dashboard/quizzes": "Quizzes",
  "/dashboard/midterm": "Midterm",
  "/dashboard/finals": "Finals",
  "/dashboard/syllabus": "Syllabus",
  "/dashboard/files": "Course files",
};

export function DashboardShell({
  children,
  course,
  currentLecture,
  lectureCount,
  weeks,
}: {
  children: ReactNode;
  course: CatalogCourse;
  currentLecture: LectureSummary;
  lectureCount: number;
  weeks: number;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [demoNoticeOpen, setDemoNoticeOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const navDialogRef = useRef<HTMLElement>(null);
  const demoNoticeTimer = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const syncDesktop = () => setIsDesktop(media.matches);
    syncDesktop();
    media.addEventListener("change", syncDesktop);
    return () => media.removeEventListener("change", syncDesktop);
  }, []);

  useEffect(
    () => () => {
      if (demoNoticeTimer.current) {
        window.clearTimeout(demoNoticeTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
      if (event.key === "Tab") {
        const focusable = Array.from(
          navDialogRef.current?.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ) ?? [],
        );
        const first = focusable[0];
        const last = focusable.at(-1);
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  function closeMobileMenu({ restoreFocus = false } = {}) {
    setMobileMenuOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => menuButtonRef.current?.focus());
    }
  }

  function showDemoNotice() {
    setDemoNoticeOpen(true);
    if (demoNoticeTimer.current) window.clearTimeout(demoNoticeTimer.current);
    demoNoticeTimer.current = window.setTimeout(
      () => setDemoNoticeOpen(false),
      2800,
    );
  }

  return (
    <div
      className="min-h-screen bg-[#f5f6f8] text-[#172033]"
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest("[data-demo-action]")) {
          showDemoNotice();
        }
      }}
    >
      {mobileMenuOpen && (
        <button
          className="fixed inset-0 z-40 bg-[#111827]/45 backdrop-blur-sm lg:hidden"
          onClick={() => closeMobileMenu({ restoreFocus: true })}
          aria-label="Close course navigation"
        />
      )}

      <aside
        ref={navDialogRef}
        className={`fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col bg-[#182136] text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 lg:shadow-none ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!isDesktop && !mobileMenuOpen}
        inert={!isDesktop && !mobileMenuOpen}
        role={isDesktop ? undefined : "dialog"}
        aria-modal={isDesktop ? undefined : true}
        aria-label={isDesktop ? undefined : "Course navigation"}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#91a0ff]"
            aria-label="AIU Classroom home"
          >
            <BrandMark className="!size-8 !rounded-[10px] !shadow-none" />
            <span className="flex flex-col leading-none">
              <span className="text-sm font-bold text-white">AIU</span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8490a7]">
                Classroom
              </span>
            </span>
          </Link>
          <button
            ref={closeButtonRef}
            onClick={() => closeMobileMenu({ restoreFocus: true })}
            className="grid size-9 place-items-center rounded-lg text-[#8e9ab0] hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        <div className="border-b border-white/[0.07] p-4">
          <Link
            href="/get-started"
            title="Connect a different AIU Catalog course"
            onClick={() => setMobileMenuOpen(false)}
            className="group flex w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.05] p-3 text-left transition hover:bg-white/[0.08]"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#4557f6] text-xs font-bold text-white">
              {course.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-semibold text-[#eef1f7]">
                {course.shortTitle}
              </span>
              <span className="mt-1 block text-[10px] font-medium text-[#7f8ba1]">
                {course.level} · Week {String(currentLecture.week).padStart(2, "0")} of {weeks}
              </span>
            </span>
            <Icon
              name="chevron-right"
              className="size-3.5 text-[#69768d] transition group-hover:text-white"
            />
          </Link>
        </div>

        <nav
          className="dashboard-scrollbar flex-1 overflow-y-auto px-3 py-4"
          aria-label="Classroom navigation"
        >
          {navGroups.map((group, groupIndex) => (
            <div key={group.label} className={groupIndex === 0 ? "" : "mt-5"}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#637087]">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[12px] font-medium transition ${
                        active
                          ? "bg-white/[0.1] text-white"
                          : "text-[#8f9bb0] hover:bg-white/[0.055] hover:text-[#eef1f7]"
                      }`}
                    >
                      {active && (
                        <span className="absolute -left-3 h-5 w-0.5 rounded-r-full bg-[#91a0ff]" />
                      )}
                      <Icon
                        name={item.icon}
                        className={`size-[17px] ${
                          active
                            ? "text-[#aeb7ff]"
                            : "text-[#718097] group-hover:text-[#9ba7bb]"
                        }`}
                      />
                      {item.label}
                      {item.href === "/dashboard/live-class" && (
                        <span className="ml-auto flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#ef9397]">
                          <span className="size-1.5 rounded-full bg-[#f06a71]" />
                          Ready
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.07] p-3">
          <Link
            href="/"
            className="flex h-10 items-center gap-3 rounded-xl px-3 text-[12px] font-medium text-[#7f8ca2] transition hover:bg-white/[0.055] hover:text-white"
          >
            <Icon name="help" className="size-4" />
            Walkthrough guide
          </Link>
          <button
            data-demo-action
            title="Settings are part of the walkthrough shell"
            className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[12px] font-medium text-[#7f8ca2] transition hover:bg-white/[0.055] hover:text-white"
          >
            <Icon name="settings" className="size-4" />
            Settings
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center border-b border-[#172033]/[0.07] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            ref={menuButtonRef}
            onClick={() => setMobileMenuOpen(true)}
            className="mr-3 grid size-10 place-items-center rounded-xl border border-[#172033]/[0.08] bg-white text-[#4d5669] lg:hidden"
            aria-label="Open course navigation"
          >
            <Icon name="menu" className="size-5" />
          </button>
          <div className="min-w-0">
            <p className="hidden text-[10px] font-bold uppercase tracking-[0.15em] text-[#6f788a] sm:block">
              {course.title}
            </p>
            <div className="mt-0.5 flex items-center gap-2">
              <h1 className="truncate text-sm font-semibold text-[#293248]">
                {pageNames[pathname] ?? "Classroom"}
              </h1>
              <span className="shrink-0 rounded-full bg-[#fff2dc] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.11em] text-[#95621d]">
                <span className="sm:hidden">Live</span>
                <span className="hidden sm:inline">Catalog course</span>
              </span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <label className="relative hidden lg:block">
              <span className="sr-only">Search course</span>
              <Icon
                name="search"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#687184]"
              />
              <input
                data-demo-action
                title="Global course search is preview-only in this shell"
                type="search"
                placeholder="Search this course"
                className="h-9 w-[210px] rounded-xl border border-[#172033]/[0.08] bg-[#f6f7f9] pl-9 pr-3 text-[12px] text-[#364055] outline-none transition placeholder:text-[#a0a6b2] focus:border-[#4557f6]/40 focus:bg-white focus:ring-2 focus:ring-[#4557f6]/10"
              />
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#d8dce4] bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#687184]">
                /
              </span>
            </label>

            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setProfileOpen(false);
                }}
                className="relative grid size-9 place-items-center rounded-xl text-[#626c7e] transition hover:bg-[#f1f2f5] hover:text-[#2d374e]"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Icon name="bell" className="size-[18px]" />
                <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#f06a71] ring-2 ring-white" />
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-12 w-[290px] rounded-2xl border border-[#172033]/[0.08] bg-white p-3 shadow-[0_18px_50px_rgba(30,39,62,0.16)]">
                  <div className="flex items-center justify-between px-2 py-1">
                    <p className="text-xs font-semibold">Notifications</p>
                    <span className="text-[10px] font-bold text-[#4557f6]">1 NEW</span>
                  </div>
                  <div className="mt-2 rounded-xl bg-[#f4f5ff] p-3">
                    <p className="text-[12px] font-semibold text-[#384258]">
                      Lecture {currentLecture.number} is ready
                    </p>
                    <p className="mt-1 text-[11px] leading-4 text-[#788194]">
                      {currentLecture.title} · {lectureCount} published lectures
                    </p>
                  </div>
                </div>
              )}
            </div>

            <span className="hidden h-6 w-px bg-[#e4e6eb] sm:block" />
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((open) => !open);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl p-1 pr-1.5 transition hover:bg-[#f3f4f6]"
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
              >
                <span className="grid size-8 place-items-center rounded-[10px] bg-[#e9e8ff] text-[11px] font-bold text-[#4557f6]">
                  AM
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-[11px] font-semibold text-[#354057]">
                    Alex Morgan
                  </span>
                  <span className="mt-0.5 block text-[10px] font-medium text-[#687184]">
                    Student
                  </span>
                </span>
                <Icon
                  name="chevron-down"
                  className="hidden size-3 text-[#858d9c] sm:block"
                />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-12 w-48 rounded-2xl border border-[#172033]/[0.08] bg-white p-2 shadow-[0_18px_50px_rgba(30,39,62,0.16)]">
                  <button
                    data-demo-action
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[12px] font-medium text-[#596275] hover:bg-[#f5f6f8]"
                  >
                    <Icon name="user" className="size-4" /> Profile
                  </button>
                  <button
                    data-demo-action
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[12px] font-medium text-[#596275] hover:bg-[#f5f6f8]"
                  >
                    <Icon name="settings" className="size-4" /> Settings
                  </button>
                  <div className="my-1 h-px bg-[#eceef2]" />
                  <Link
                    href="/"
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[12px] font-medium text-[#d0555d] hover:bg-[#fff4f4]"
                  >
                    Return to landing page
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] p-4 sm:p-6 lg:p-8">
          {pathname !== "/dashboard" &&
            pathname !== "/dashboard/live-class" && (
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#efd8a6] bg-[#fff9eb] px-4 py-3 text-[11px] leading-5 text-[#795b25]">
                <Icon
                  name="sparkles"
                  className="mt-0.5 size-4 shrink-0 text-[#b77a25]"
                />
                <p>
                  <span className="font-semibold">Walkthrough data:</span> this
                  section still uses sample coursework. Course identity and
                  lecture content are loaded from the connected Catalog course.
                </p>
              </div>
            )}
          {children}
        </main>
      </div>

      <div
        className={`pointer-events-none fixed bottom-5 left-1/2 z-[80] flex w-[min(92vw,420px)] -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/10 bg-[#172033] px-4 py-3 text-white shadow-[0_16px_45px_rgba(23,32,51,0.3)] transition duration-200 ${
          demoNoticeOpen
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        }`}
        role="status"
        aria-live="polite"
        aria-hidden={!demoNoticeOpen}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#4557f6]">
          <Icon name="sparkles" className="size-4" />
        </span>
        <span className="text-[12px] leading-5 text-[#dfe4ee]">
          Walkthrough control — course identity and lecture content are already
          connected to the Catalog.
        </span>
      </div>
    </div>
  );
}
