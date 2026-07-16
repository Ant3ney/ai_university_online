"use client";

import { useMemo, useState } from "react";
import { Icon, type IconName } from "@/app/components/icons";
import { Tag } from "@/app/components/course-ui";

type CourseFile = {
  name: string;
  category: string;
  type: string;
  size: string;
  updated: string;
  icon: IconName;
  current?: boolean;
};

const files: CourseFile[] = [
  {
    name: "Course syllabus",
    category: "Syllabus",
    type: "MD",
    size: "12 KB",
    updated: "May 18",
    icon: "syllabus",
  },
  {
    name: "Grading policy",
    category: "Syllabus",
    type: "MD",
    size: "7 KB",
    updated: "May 18",
    icon: "syllabus",
  },
  {
    name: "Course overview & module map",
    category: "Study guides",
    type: "MD",
    size: "18 KB",
    updated: "May 20",
    icon: "book",
  },
  {
    name: "Object Events & Map Triggers",
    category: "Lecture notes",
    type: "JSON",
    size: "96 KB",
    updated: "Today",
    icon: "lecture",
    current: true,
  },
  {
    name: "Map Callbacks & Transitions",
    category: "Lecture notes",
    type: "JSON",
    size: "102 KB",
    updated: "Today",
    icon: "lecture",
    current: true,
  },
  {
    name: "Lab 07 · Object Event Trace",
    category: "Labs",
    type: "MD",
    size: "8 KB",
    updated: "Yesterday",
    icon: "labs",
    current: true,
  },
  {
    name: "Homework 07 · Object Event Flow",
    category: "Assignments",
    type: "MD",
    size: "6 KB",
    updated: "Yesterday",
    icon: "assignments",
    current: true,
  },
  {
    name: "Input & Events source index",
    category: "Source packet",
    type: "JSON",
    size: "42 KB",
    updated: "Jul 13",
    icon: "files",
  },
  {
    name: "Midterm study guide",
    category: "Study guides",
    type: "MD",
    size: "—",
    updated: "Locked",
    icon: "lock",
  },
  {
    name: "Course reading list",
    category: "Source packet",
    type: "MD",
    size: "9 KB",
    updated: "May 20",
    icon: "book",
  },
];

const categories = [
  "All files",
  "Current week",
  "Lecture notes",
  "Labs",
  "Assignments",
  "Study guides",
  "Syllabus",
  "Source packet",
];

export function CourseFiles() {
  const [activeCategory, setActiveCategory] = useState("All files");
  const [query, setQuery] = useState("");

  const visibleFiles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return files.filter((file) => {
      const matchesCategory =
        activeCategory === "All files" ||
        (activeCategory === "Current week"
          ? file.current
          : file.category === activeCategory);
      const matchesQuery =
        !normalizedQuery ||
        file.name.toLowerCase().includes(normalizedQuery) ||
        file.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  return (
    <section className="mt-6 dashboard-card overflow-hidden">
      <div className="border-b border-[#172033]/[0.065] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full max-w-[360px]">
            <span className="sr-only">Search course files</span>
            <Icon
              name="search"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#687184]"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search files, guides, and notes"
              className="h-10 w-full rounded-xl border border-[#dfe2e9] bg-[#f8f9fa] pl-10 pr-4 text-[12px] text-[#3d475b] outline-none transition placeholder:text-[#9ca3b0] focus:border-[#4557f6]/35 focus:bg-white focus:ring-2 focus:ring-[#4557f6]/10"
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              data-demo-action
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dfe2e8] bg-white px-3.5 text-[11px] font-semibold text-[#5d6678] transition hover:border-[#4557f6]/25 hover:text-[#4557f6]"
            >
              <Icon name="download" className="size-4" />
              Download current week
            </button>
          </div>
        </div>
        <div className="dashboard-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`h-10 shrink-0 rounded-lg px-3 text-[10px] font-semibold transition ${
                activeCategory === category
                  ? "bg-[#172033] text-white"
                  : "bg-[#f3f4f6] text-[#747d8f] hover:bg-[#eceef2]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="hidden grid-cols-[minmax(0,1fr)_150px_90px_90px_70px] gap-4 border-b border-[#172033]/[0.065] bg-[#fafbfc] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#687184] md:grid">
        <span>Name</span>
        <span>Category</span>
        <span>Type / size</span>
        <span>Updated</span>
        <span className="text-right">Action</span>
      </div>

      {visibleFiles.length ? (
        <div className="divide-y divide-[#172033]/[0.06]">
          {visibleFiles.map((file) => (
            <div
              key={file.name}
              className="group transition hover:bg-[#fafbfc]"
            >
              <div className="flex items-start gap-3 px-4 py-4 md:hidden">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                    file.icon === "lock"
                      ? "bg-[#f1f2f5] text-[#687184]"
                      : file.current
                        ? "bg-[#eef0ff] text-[#4557f6]"
                        : "bg-[#f3f4f6] text-[#788194]"
                  }`}
                >
                  <Icon name={file.icon} className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="truncate text-[12px] font-semibold text-[#465064]">
                    {file.name}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-[#6e7789]">
                    <span>{file.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {file.type} · {file.size}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Updated {file.updated}</span>
                  </div>
                  {file.current && (
                    <p className="mt-1.5 text-[10px] font-semibold text-[#4557f6]">
                      Current week
                    </p>
                  )}
                </div>
                <button
                  data-demo-action={file.icon !== "lock" ? true : undefined}
                  disabled={file.icon === "lock"}
                  className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#dfe2e8] bg-white text-[#6f788a] transition hover:border-[#4557f6]/25 hover:text-[#4557f6] disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label={`Download ${file.name}`}
                >
                  <Icon name="download" className="size-4" />
                </button>
              </div>

              <div className="hidden grid-cols-[minmax(0,1fr)_150px_90px_90px_70px] items-center gap-4 px-6 py-4 md:grid">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                      file.icon === "lock"
                        ? "bg-[#f1f2f5] text-[#687184]"
                        : file.current
                          ? "bg-[#eef0ff] text-[#4557f6]"
                          : "bg-[#f3f4f6] text-[#788194]"
                    }`}
                  >
                    <Icon name={file.icon} className="size-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-[#465064]">
                      {file.name}
                    </p>
                    {file.current && (
                      <p className="mt-1 text-[10px] font-medium text-[#4557f6]">
                        Current week
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <Tag>{file.category}</Tag>
                </div>
                <p className="text-[10px] text-[#687184]">
                  {file.type} · {file.size}
                </p>
                <p className="text-[10px] text-[#687184]">{file.updated}</p>
                <button
                  data-demo-action={file.icon !== "lock" ? true : undefined}
                  disabled={file.icon === "lock"}
                  className="ml-auto grid size-8 place-items-center rounded-lg border border-[#dfe2e8] bg-white text-[#7b8496] transition hover:border-[#4557f6]/25 hover:text-[#4557f6] disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label={`Download ${file.name}`}
                >
                  <Icon name="download" className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid min-h-64 place-items-center px-6 text-center">
          <div>
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#f1f2f6] text-[#687184]">
              <Icon name="search" className="size-5" />
            </span>
            <p className="mt-4 text-xs font-semibold text-[#596275]">
              No files found
            </p>
            <p className="mt-1 text-[11px] text-[#687184]">
              Try a different search or category.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col justify-between gap-2 border-t border-[#172033]/[0.065] bg-[#fafbfc] px-5 py-3 text-[10px] text-[#687184] sm:flex-row sm:items-center sm:px-6">
        <span>
          Showing {visibleFiles.length} of {files.length} learner-visible files
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Icon name="lock" className="size-3" />
          Instructor resources and answer keys are hidden
        </span>
      </div>
    </section>
  );
}
