"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/app/components/icons";
import {
  type NarrationStatus,
  useLectureNarration,
} from "@/app/hooks/use-lecture-narration";
import type {
  CatalogCourse,
  LectureDetail,
} from "@/app/lib/aiu-catalog";

const meetingPanels = ["transcript", "plan", "objectives", "sources"] as const;
type MeetingPanel = (typeof meetingPanels)[number];

function plural(value: number, singular: string, pluralForm = `${singular}s`) {
  return `${value} ${value === 1 ? singular : pluralForm}`;
}

function durationLabel(hours: number) {
  if (!hours) return "Self-paced";
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

function segmentLabel(value: string) {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function narrationStatusLabel({
  status,
  currentParagraphIndex,
  paragraphCount,
}: {
  status: NarrationStatus;
  currentParagraphIndex: number | null;
  paragraphCount: number;
}) {
  if (status === "checking") return "Checking audio playback support…";
  if (status === "unsupported") {
    return "Audio playback is not available in this browser.";
  }
  if (status === "buffering") {
    return currentParagraphIndex === null
      ? "Preparing the opening paragraph…"
      : `Preparing paragraph ${currentParagraphIndex + 1} of ${paragraphCount}…`;
  }
  if (status === "playing" && currentParagraphIndex !== null) {
    return `Reading paragraph ${currentParagraphIndex + 1} of ${paragraphCount}`;
  }
  if (status === "paused") {
    return currentParagraphIndex === null
      ? "Paused before paragraph 1"
      : `Paused at paragraph ${currentParagraphIndex + 1} of ${paragraphCount}`;
  }
  if (status === "complete") {
    return "Narration complete · reached the end of the transcript";
  }
  if (status === "stopped") {
    return "Narration stopped · ready to restart from paragraph 1";
  }
  if (status === "error") return "Narration needs attention";
  return `Ready to narrate ${plural(paragraphCount, "paragraph")}`;
}

export function LiveClassroom({
  course,
  lecture,
  lectureCount,
}: {
  course: CatalogCourse;
  lecture: LectureDetail;
  lectureCount: number;
}) {
  const [joined, setJoined] = useState(false);
  const [activePanel, setActivePanel] =
    useState<MeetingPanel>("transcript");
  const [panelOpen, setPanelOpen] = useState(false);
  const [compactPanel, setCompactPanel] = useState(false);
  const [selectedParagraphIndex, setSelectedParagraphIndex] = useState(0);
  const [selectionDirty, setSelectionDirty] = useState(false);
  const [followNarration, setFollowNarration] = useState(true);
  const [seekAnnouncement, setSeekAnnouncement] = useState("");
  const [handRaised, setHandRaised] = useState(false);
  const joinButtonRef = useRef<HTMLButtonElement>(null);
  const sessionHeadingRef = useRef<HTMLParagraphElement>(null);
  const primaryNarrationButtonRef = useRef<HTMLButtonElement>(null);
  const transcriptScrollRef = useRef<HTMLDivElement>(null);
  const panelHeadingRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const panelOpenerRef = useRef<HTMLButtonElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);
  const narration = useLectureNarration({
    lectureId: lecture.id,
    paragraphs: lecture.transcriptParagraphs,
  });
  const paragraphCount = lecture.transcriptParagraphs.length;
  const summary = lecture.objectives[0] ?? course.description;
  const plan = lecture.cues.length
    ? lecture.cues
    : lecture.objectives.map((objective, index) => ({
        id: `objective-${index + 1}`,
        segment: index === 0 ? "opening" : `part ${index + 1}`,
        sceneType: "lecture",
        professorAction: objective,
        visualAid: null,
        interactionAnchor: null,
      }));

  useEffect(() => {
    if (!shouldRestoreFocusRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      if (joined) {
        sessionHeadingRef.current?.focus();
        sessionHeadingRef.current?.scrollIntoView({ block: "start" });
        window.scrollBy({ top: -88, behavior: "auto" });
      } else {
        joinButtonRef.current?.focus();
        joinButtonRef.current?.scrollIntoView({ block: "center" });
      }
      shouldRestoreFocusRef.current = false;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [joined]);

  useEffect(() => {
    if (!panelOpen || activePanel !== "transcript" || !followNarration) return;
    const paragraphIndex = narration.currentParagraphIndex;
    const scroller = transcriptScrollRef.current;
    if (paragraphIndex === null || !scroller) return;
    const frame = window.requestAnimationFrame(() => {
      setSelectedParagraphIndex(paragraphIndex);
      setSelectionDirty(false);
      const paragraph = document.getElementById(
        `transcript-paragraph-${paragraphIndex}`,
      );
      if (!paragraph) return;

      const scrollerRect = scroller.getBoundingClientRect();
      const paragraphRect = paragraph.getBoundingClientRect();
      const visibilityMargin = Math.min(40, scroller.clientHeight * 0.1);
      const isComfortablyVisible =
        paragraphRect.top >= scrollerRect.top + visibilityMargin &&
        paragraphRect.bottom <= scrollerRect.bottom - visibilityMargin;
      if (isComfortablyVisible) return;
      const targetTop =
        scroller.scrollTop +
        paragraphRect.top -
        scrollerRect.top -
        scroller.clientHeight * 0.28;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      scroller.scrollTo({
        top: Math.max(0, targetTop),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    activePanel,
    followNarration,
    narration.currentParagraphIndex,
    panelOpen,
  ]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const updateCompactPanel = () => setCompactPanel(media.matches);
    const frame = window.requestAnimationFrame(updateCompactPanel);
    media.addEventListener("change", updateCompactPanel);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", updateCompactPanel);
    };
  }, []);

  useEffect(() => {
    if (!panelOpen) return;
    const frame = window.requestAnimationFrame(() =>
      panelHeadingRef.current?.focus(),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [panelOpen]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setSelectedParagraphIndex((current) =>
        paragraphCount === 0
          ? 0
          : Math.min(current, paragraphCount - 1),
      );
      setSelectionDirty(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [paragraphCount]);

  useEffect(() => {
    if (!panelOpen) return;
    const previousBodyOverflow = document.body.style.overflow;
    if (compactPanel) document.body.style.overflow = "hidden";
    const handlePanelKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPanelOpen(false);
        window.requestAnimationFrame(() => panelOpenerRef.current?.focus());
        return;
      }
      if (!compactPanel || event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        panelHeadingRef.current?.focus();
        return;
      }
      const activeIndex = focusable.indexOf(
        document.activeElement as HTMLElement,
      );
      const atStart = activeIndex <= 0;
      const atEnd = activeIndex === focusable.length - 1;
      if (activeIndex === -1 || (event.shiftKey && atStart) || (!event.shiftKey && atEnd)) {
        event.preventDefault();
        focusable[event.shiftKey ? focusable.length - 1 : 0]?.focus();
      }
    };
    document.addEventListener("keydown", handlePanelKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener("keydown", handlePanelKeyDown);
    };
  }, [compactPanel, panelOpen]);

  function enterClassroom() {
    shouldRestoreFocusRef.current = true;
    setPanelOpen(false);
    setSelectedParagraphIndex(0);
    setSelectionDirty(false);
    setFollowNarration(true);
    setSeekAnnouncement("");
    narration.startNarration();
    setJoined(true);
  }

  function leaveClassroom() {
    narration.stopNarration();
    setPanelOpen(false);
    shouldRestoreFocusRef.current = true;
    setJoined(false);
  }

  function closeMeetingPanel() {
    setPanelOpen(false);
    window.requestAnimationFrame(() => panelOpenerRef.current?.focus());
  }

  function toggleMeetingPanel(
    panel: MeetingPanel,
    opener: HTMLButtonElement,
  ) {
    panelOpenerRef.current = opener;
    if (panelOpen && activePanel === panel) {
      closeMeetingPanel();
      return;
    }
    setActivePanel(panel);
    setPanelOpen(true);
    setSeekAnnouncement("");
    if (panel === "transcript") {
      setSelectedParagraphIndex(narration.currentParagraphIndex ?? 0);
      setSelectionDirty(false);
      setFollowNarration(true);
    }
  }

  function changeMeetingPanel(panel: MeetingPanel) {
    setActivePanel(panel);
    if (panel === "transcript") {
      setSelectedParagraphIndex(narration.currentParagraphIndex ?? 0);
      setSelectionDirty(false);
      setFollowNarration(true);
    }
  }

  function scrollToTranscriptParagraph(paragraphIndex: number) {
    window.requestAnimationFrame(() => {
      const scroller = transcriptScrollRef.current;
      const paragraph = document.getElementById(
        `transcript-paragraph-${paragraphIndex}`,
      );
      if (!scroller || !paragraph) return;
      const scrollerRect = scroller.getBoundingClientRect();
      const paragraphRect = paragraph.getBoundingClientRect();
      scroller.scrollTo({
        top: Math.max(
          0,
          scroller.scrollTop +
            paragraphRect.top -
            scrollerRect.top -
            scroller.clientHeight * 0.2,
        ),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    });
  }

  function selectTranscriptParagraph(paragraphIndex: number) {
    if (paragraphCount === 0) return;
    const nextIndex = Math.min(
      Math.max(0, paragraphIndex),
      paragraphCount - 1,
    );
    setSelectedParagraphIndex(nextIndex);
    setSelectionDirty(true);
    setFollowNarration(false);
    setSeekAnnouncement("");
    scrollToTranscriptParagraph(nextIndex);
  }

  function changeNarrationPosition() {
    const changed = narration.seekToParagraph(selectedParagraphIndex);
    if (!changed) return;
    setFollowNarration(true);
    setSelectionDirty(false);
    setSeekAnnouncement(
      `Position set to paragraph ${selectedParagraphIndex + 1} of ${paragraphCount}.`,
    );
  }

  function followCurrentParagraph() {
    if (narration.currentParagraphIndex === null) return;
    setSelectedParagraphIndex(narration.currentParagraphIndex);
    setSelectionDirty(false);
    setFollowNarration(true);
    scrollToTranscriptParagraph(narration.currentParagraphIndex);
  }

  function handleNarrationPrimaryAction() {
    if (
      narration.status === "playing" ||
      narration.status === "buffering"
    ) {
      narration.pauseNarration();
      return;
    }
    if (narration.status === "paused") {
      narration.resumeNarration();
      return;
    }
    narration.startNarration();
  }

  function stopNarration() {
    narration.stopNarration();
    setSeekAnnouncement("");
    window.requestAnimationFrame(() =>
      primaryNarrationButtonRef.current?.focus(),
    );
  }

  const primaryNarrationLabel =
    narration.status === "playing" || narration.status === "buffering"
      ? "Pause narration"
      : narration.status === "paused"
        ? "Resume narration"
        : narration.status === "complete"
          ? "Replay transcript"
          : "Play transcript";
  const primaryNarrationIcon =
    narration.status === "playing" || narration.status === "buffering"
      ? "pause"
      : narration.status === "complete"
        ? "refresh"
        : "play";
  const narrationCanStop =
    narration.status === "playing" ||
    narration.status === "buffering" ||
    narration.status === "paused";
  const narrationStatus = narrationStatusLabel({
    status: narration.status,
    currentParagraphIndex: narration.currentParagraphIndex,
    paragraphCount,
  });

  if (!joined) {
    return (
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.65fr)]">
        <section className="relative min-h-[500px] self-start overflow-hidden rounded-[24px] bg-[#182136] p-6 text-white shadow-[0_18px_45px_rgba(28,38,59,0.18)] sm:p-8">
          <div className="blueprint-dark-grid absolute inset-0 opacity-[0.18]" />
          <div className="pointer-events-none absolute -right-24 -top-28 size-[360px] rounded-full bg-[#4557f6]/25 blur-3xl" />
          <div className="relative flex h-full min-h-[440px] flex-col">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#b7c0d2]">
                <span className="size-1.5 animate-pulse rounded-full bg-[#55c792]" />
                Meeting setup ready
              </span>
              <span className="text-[11px] font-medium text-[#7f8ba1]">
                Lecture {lecture.number} of {lectureCount}
              </span>
            </div>

            <div className="my-auto max-w-[760px] py-12">
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#91a0ff]">
                Week {lecture.week} · Day {lecture.day} · {course.code}
              </p>
              <h2 className="mt-5 text-[34px] font-semibold leading-[1.06] tracking-[-0.045em] sm:text-[44px]">
                {lecture.title}
              </h2>
              <p className="mt-5 max-w-[690px] text-[14px] leading-7 text-[#a9b3c6]">
                {summary}
              </p>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-medium text-[#8f9bb0]">
                <span className="inline-flex items-center gap-2">
                  <Icon name="clock" className="size-4 text-[#91a0ff]" />
                  {durationLabel(lecture.durationHours)}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Icon name="target" className="size-4 text-[#91a0ff]" />
                  {plural(lecture.objectives.length, "objective")}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Icon name="files" className="size-4 text-[#91a0ff]" />
                  {plural(lecture.sourceRefs.length, "source")}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Icon name="book" className="size-4 text-[#91a0ff]" />
                  {lecture.transcriptWordCount.toLocaleString()} transcript words
                </span>
              </div>
            </div>

            <div className="flex items-center border-t border-white/[0.09] pt-6">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-[#4557f6] text-[11px] font-bold">
                  {course.instructor
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")
                    .toUpperCase()}
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-[#e6eaf1]">
                    {course.instructor}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#737f95]">
                    Published course instructor
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside className="dashboard-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="dashboard-eyebrow">Narration settings</p>
              <h3 className="mt-1.5 dashboard-card-title">Choose your audio</h3>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-[#eef0ff] text-[#4557f6]">
              <Icon name="volume" className="size-4" />
            </span>
          </div>

          {narration.isSupported === false ? (
            <div
              id="narration-join-note"
              role="status"
              aria-live="polite"
              className="mt-5 rounded-xl border border-[#e9d9b6] bg-[#fff9ec] px-3.5 py-3 text-[11px] leading-5 text-[#785d24]"
            >
              Audio playback is not available in this browser. You can still
              join and read the complete transcript.
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <label className="block min-w-0">
                <span className="text-[10px] font-semibold text-[#4d576a]">
                  Voice
                </span>
                <span className="relative mt-1.5 block">
                  <select
                    value={narration.selectedVoiceURI}
                    onChange={(event) =>
                      narration.setSelectedVoiceURI(event.target.value)
                    }
                    disabled={narration.isSupported !== true}
                    className="h-11 w-full appearance-none rounded-xl border border-[#dfe3ea] bg-[#fafbfc] px-3 pr-9 text-[11px] font-medium text-[#394358] outline-none transition focus:border-[#4557f6] focus:ring-2 focus:ring-[#4557f6]/15 disabled:cursor-wait disabled:text-[#8991a0]"
                  >
                    <option value="">System default</option>
                    {narration.voices.map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} · {voice.lang}
                      </option>
                    ))}
                  </select>
                  <Icon
                    name="chevron-down"
                    className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-[#778094]"
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-[10px] font-semibold text-[#4d576a]">
                  Reading speed
                </span>
                <span className="relative mt-1.5 block">
                  <select
                    value={narration.rate}
                    onChange={(event) =>
                      narration.setRate(Number(event.target.value))
                    }
                    disabled={narration.isSupported !== true}
                    className="h-11 w-full appearance-none rounded-xl border border-[#dfe3ea] bg-[#fafbfc] px-3 pr-9 text-[11px] font-medium text-[#394358] outline-none transition focus:border-[#4557f6] focus:ring-2 focus:ring-[#4557f6]/15 disabled:cursor-wait disabled:text-[#8991a0]"
                  >
                    <option value={0.85}>Relaxed · 0.85×</option>
                    <option value={1}>Natural · 1×</option>
                    <option value={1.15}>Focused · 1.15×</option>
                    <option value={1.3}>Fast · 1.3×</option>
                  </select>
                  <Icon
                    name="chevron-down"
                    className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-[#778094]"
                  />
                </span>
              </label>
            </div>
          )}

          {narration.isSupported !== false && (
            <p
              id="narration-join-note"
              className="mt-3 text-[10px] leading-4 text-[#778094]"
            >
              Narration starts when you join and reads one paragraph at a
              time. A small rolling buffer keeps playback moving.
            </p>
          )}

          <button
            ref={joinButtonRef}
            onClick={enterClassroom}
            disabled={narration.isSupported === null}
            aria-describedby="narration-join-note"
            className="group mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4557f6] px-5 py-3 text-xs font-semibold text-white shadow-[0_12px_28px_rgba(69,87,246,0.24)] transition hover:-translate-y-0.5 hover:bg-[#5364fa] disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0"
          >
            <span className="grid size-6 place-items-center rounded-full bg-white/15">
              <Icon name="play" className="ml-0.5 size-3" />
            </span>
            {narration.isSupported === null
              ? "Checking narration…"
              : "Confirm settings & join meeting"}
            <Icon
              name="arrow-right"
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </button>

          <div className="mt-6 border-t border-[#eceef2] pt-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#737c8e]">
              Session payload
            </p>
          </div>
          <div className="mt-3 space-y-2.5">
            {[
              ["Course record", course.title],
              ["Lecture rail", `Week ${lecture.week}, day ${lecture.day}`],
              [
                "Full transcript",
                `${lecture.transcriptWordCount.toLocaleString()} words · ${plural(paragraphCount, "paragraph")}`,
              ],
              ["Presentation cues", plural(lecture.cues.length, "cue")],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-[#172033]/[0.065] bg-[#fafbfc] px-3.5 py-3"
              >
                <div className="flex items-center gap-2 text-[10px] font-semibold text-[#3d485d]">
                  <Icon name="check" className="size-3 text-[#35a172]" />
                  {label}
                </div>
                <p className="mt-1.5 truncate pl-5 text-[10px] text-[#626c7e]">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-[#eceef2] pt-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#737c8e]">
              Opening objectives
            </p>
            {lecture.objectives.length ? (
              <ol className="mt-4 space-y-3">
                {lecture.objectives.slice(0, 4).map((objective, index) => (
                  <li key={objective} className="flex gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#eef0ff] font-mono text-[9px] text-[#4557f6]">
                      {index + 1}
                    </span>
                    <span className="text-[10px] leading-4 text-[#667084]">
                      {objective}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-[11px] leading-5 text-[#7a8394]">
                This lecture does not publish separate objectives.
              </p>
            )}
          </div>
        </aside>
      </div>
    );
  }

  return (
    <section className="mt-6 overflow-hidden rounded-[24px] bg-[#0d1422] text-white shadow-[0_20px_55px_rgba(18,27,45,0.28)]">
      <header className="flex min-h-[64px] flex-wrap items-center gap-3 border-b border-white/[0.09] bg-[#151d2c] px-4 py-3 sm:px-6">
        <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#c1c8d5]">
          <span className="size-2 animate-pulse rounded-full bg-[#ef626d]" />
          AIU meeting live
        </span>
        <span className="hidden h-4 w-px bg-white/10 sm:block" />
        <p
          ref={sessionHeadingRef}
          tabIndex={-1}
          className="order-3 min-w-0 basis-full truncate rounded text-[11px] font-semibold text-[#edf0f5] outline-none focus-visible:ring-2 focus-visible:ring-[#91a0ff] sm:order-none sm:flex-1 sm:basis-auto"
        >
          Lecture {lecture.number} · {lecture.title}
        </p>
        <span className="hidden items-center gap-1.5 text-[10px] text-[#9ea8b8] md:inline-flex">
          <Icon name="user" className="size-3.5" />3 in meeting
        </span>
        <button
          type="button"
          onClick={leaveClassroom}
          className="ml-auto min-h-11 rounded-lg bg-[#c9414d] px-4 text-[10px] font-semibold text-white transition hover:bg-[#da4b57]"
        >
          Leave meeting
        </button>
      </header>

      <div className="relative min-h-[640px] overflow-hidden sm:min-h-[700px] lg:min-h-[740px]">
        <Image
          src="/images/aiu-professor-illustrated.png"
          alt="Illustrated AIU professor delivering the live lecture."
          fill
          loading="eager"
          sizes="(min-width: 1280px) calc(100vw - 300px), 100vw"
          className="object-cover object-[42%_center] sm:object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,13,24,0.36)_0%,rgba(7,13,24,0.04)_34%,rgba(7,13,24,0.22)_60%,rgba(7,13,24,0.88)_100%)]" />

        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 sm:left-5 sm:top-5">
          <span className="inline-flex min-h-8 items-center gap-2 rounded-lg bg-black/55 px-3 text-[9px] font-bold uppercase tracking-[0.14em] backdrop-blur-md">
            <span className="size-1.5 animate-pulse rounded-full bg-[#ef626d]" />
            Live lecture
          </span>
          <span className="hidden min-h-8 items-center rounded-lg bg-black/45 px-3 text-[9px] font-medium text-[#d5dae3] backdrop-blur-md sm:inline-flex">
            Week {lecture.week} · Day {lecture.day}
          </span>
        </div>

        {!panelOpen && (
          <div className="absolute right-4 top-4 hidden w-[150px] space-y-2 md:block">
            <div className="overflow-hidden rounded-xl border border-white/15 bg-[#1b2538]/95 shadow-xl">
              <div className="grid aspect-video place-items-center bg-[radial-gradient(circle_at_35%_25%,#5367ff,#252f51_72%)]">
                <span className="grid size-11 place-items-center rounded-full bg-white/10 text-sm font-bold">
                  AM
                </span>
              </div>
              <p className="px-2.5 py-2 text-[9px] font-semibold text-[#eef1f6]">
                Alex Morgan · You
              </p>
            </div>
            <div className="overflow-hidden rounded-xl border border-white/15 bg-[#1b2538]/95 shadow-xl">
              <div className="grid aspect-video place-items-center bg-[#121a29]">
                <span className="grid size-10 place-items-center rounded-xl bg-[#4557f6]/20 text-[#9eabff]">
                  <Icon name="sparkles" className="size-4" />
                </span>
              </div>
              <p className="px-2.5 py-2 text-[9px] font-semibold text-[#eef1f6]">
                AI teaching assistant
              </p>
            </div>
          </div>
        )}

        <div className="absolute bottom-[88px] left-4 right-4 max-w-[560px] rounded-2xl border border-white/10 bg-black/55 p-3.5 shadow-2xl backdrop-blur-md sm:bottom-[96px] sm:left-5 sm:p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#4557f6] text-[10px] font-bold">
              AI
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-white">
                AIU Professor · {course.instructor}
              </p>
              <p
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="mt-1 text-[10px] leading-4 text-[#d0d6e0]"
              >
                {narrationStatus}
              </p>
              {narration.errorMessage && (
                <p role="alert" className="mt-1 text-[10px] text-[#ffb9bd]">
                  {narration.errorMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        <nav
          aria-label="Meeting controls"
          className="absolute inset-x-0 bottom-0 z-50 grid min-h-[76px] grid-cols-5 border-t border-white/10 bg-[#101724]/95 px-1 backdrop-blur-xl sm:min-h-[84px] sm:px-4"
        >
          <button
            ref={primaryNarrationButtonRef}
            type="button"
            onClick={handleNarrationPrimaryAction}
            disabled={narration.isSupported !== true}
            className="group flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-xl px-1 text-[9px] font-medium text-[#d4dae4] transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-45 sm:text-[10px]"
          >
            <span className="grid size-8 place-items-center rounded-full bg-white/10 group-hover:bg-white/15">
              <Icon name={primaryNarrationIcon} className="size-3.5" />
            </span>
            {primaryNarrationLabel.replace(" narration", "")}
          </button>
          <button
            type="button"
            onClick={stopNarration}
            disabled={!narrationCanStop}
            className="group flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-xl px-1 text-[9px] font-medium text-[#d4dae4] transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:text-[10px]"
          >
            <span className="grid size-8 place-items-center rounded-full bg-white/10 group-hover:bg-white/15">
              <Icon name="stop" className="size-3.5" />
            </span>
            Stop
          </button>
          <button
            type="button"
            onClick={(event) =>
              toggleMeetingPanel("transcript", event.currentTarget)
            }
            aria-expanded={panelOpen && activePanel === "transcript"}
            aria-controls="meeting-side-panel"
            className={`group flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-xl px-1 text-[9px] font-medium transition sm:text-[10px] ${
              panelOpen && activePanel === "transcript"
                ? "bg-[#4557f6]/20 text-[#aeb7ff]"
                : "text-[#d4dae4] hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            <span className="grid size-8 place-items-center rounded-full bg-white/10 group-hover:bg-white/15">
              <Icon name="book" className="size-3.5" />
            </span>
            Transcript
          </button>
          <button
            type="button"
            onClick={(event) =>
              toggleMeetingPanel(
                activePanel === "transcript" ? "plan" : activePanel,
                event.currentTarget,
              )
            }
            aria-expanded={panelOpen && activePanel !== "transcript"}
            aria-controls="meeting-side-panel"
            className={`group flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-xl px-1 text-[9px] font-medium transition sm:text-[10px] ${
              panelOpen && activePanel !== "transcript"
                ? "bg-[#4557f6]/20 text-[#aeb7ff]"
                : "text-[#d4dae4] hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            <span className="grid size-8 place-items-center rounded-full bg-white/10 group-hover:bg-white/15">
              <Icon name="files" className="size-3.5" />
            </span>
            Class info
          </button>
          <button
            type="button"
            onClick={() => setHandRaised((raised) => !raised)}
            aria-pressed={handRaised}
            aria-label={
              handRaised ? "Cancel queued question" : "Ask a question"
            }
            className={`group flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-xl px-1 text-[9px] font-medium transition sm:text-[10px] ${
              handRaised
                ? "bg-[#4557f6]/20 text-[#aeb7ff]"
                : "text-[#d4dae4] hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            <span className="grid size-8 place-items-center rounded-full bg-white/10 group-hover:bg-white/15">
              <Icon name="help" className="size-3.5" />
            </span>
            {handRaised ? "Queued" : "Ask"}
          </button>
        </nav>

        {panelOpen && (
          <aside
            ref={panelRef}
            id="meeting-side-panel"
            role="dialog"
            aria-modal={compactPanel || undefined}
            aria-labelledby="meeting-panel-heading"
            className="fixed inset-0 z-[70] flex min-h-0 flex-col overflow-hidden overscroll-contain bg-[#f7f8fb]/[0.985] text-[#273148] shadow-[0_24px_70px_rgba(3,8,18,0.48)] backdrop-blur-xl sm:absolute sm:bottom-[96px] sm:left-auto sm:right-4 sm:top-4 sm:w-[min(440px,calc(100%-32px))] sm:rounded-2xl sm:border sm:border-white/20"
          >
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[#e1e4eb] bg-white/90 px-4 py-3.5">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#737e91]">
                  Meeting control surface
                </p>
                <h2
                  ref={panelHeadingRef}
                  id="meeting-panel-heading"
                  tabIndex={-1}
                  className="mt-1 text-[15px] font-semibold tracking-[-0.02em] outline-none focus-visible:ring-2 focus-visible:ring-[#4557f6]"
                >
                  {activePanel === "transcript"
                    ? "Control lecture time"
                    : "Class information"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeMeetingPanel}
                className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#dfe3ea] text-[#697386] transition hover:bg-[#f0f2f6] hover:text-[#273148]"
                aria-label="Close meeting panel"
              >
                <Icon name="close" className="size-4" />
              </button>
            </header>

            <div
              className="flex shrink-0 border-b border-[#e1e4eb] bg-white/80 px-2"
              role="tablist"
              aria-label="Meeting information panels"
            >
              {meetingPanels.map((panel, panelIndex) => (
                <button
                  key={panel}
                  type="button"
                  id={`meeting-tab-${panel}`}
                  role="tab"
                  aria-selected={activePanel === panel}
                  aria-controls={`meeting-panel-${panel}`}
                  tabIndex={activePanel === panel ? 0 : -1}
                  onClick={() => changeMeetingPanel(panel)}
                  onKeyDown={(event) => {
                    const isPrevious = event.key === "ArrowLeft";
                    const isNext = event.key === "ArrowRight";
                    if (
                      !isPrevious &&
                      !isNext &&
                      event.key !== "Home" &&
                      event.key !== "End"
                    ) {
                      return;
                    }
                    event.preventDefault();
                    const nextIndex =
                      event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? meetingPanels.length - 1
                          : (panelIndex +
                              (isNext ? 1 : -1) +
                              meetingPanels.length) %
                            meetingPanels.length;
                    const nextPanel = meetingPanels[nextIndex];
                    changeMeetingPanel(nextPanel);
                    window.requestAnimationFrame(() =>
                      document.getElementById(`meeting-tab-${nextPanel}`)?.focus(),
                    );
                  }}
                  className={`relative min-h-11 flex-1 px-1 text-[9px] font-semibold capitalize transition sm:text-[10px] ${
                    activePanel === panel
                      ? "text-[#4557f6]"
                      : "text-[#747e90] hover:text-[#303a50]"
                  }`}
                >
                  {panel}
                  {activePanel === panel && (
                    <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#4557f6]" />
                  )}
                </button>
              ))}
            </div>

            <div
              id={`meeting-panel-${activePanel}`}
              role="tabpanel"
              aria-labelledby={`meeting-tab-${activePanel}`}
              className="flex min-h-0 flex-1 flex-col"
            >
              {activePanel === "transcript" && (
                <>
                  <div
                    ref={transcriptScrollRef}
                    id="transcript-paragraph-list"
                    role="region"
                    aria-label="Complete lecture transcript and timeline controls"
                    tabIndex={0}
                    onWheel={() => setFollowNarration(false)}
                    onTouchStart={() => setFollowNarration(false)}
                    onKeyDown={(event) => {
                      if (
                        [
                          "ArrowDown",
                          "ArrowUp",
                          "PageDown",
                          "PageUp",
                          "Home",
                          "End",
                        ].includes(event.key)
                      ) {
                        setFollowNarration(false);
                      }
                    }}
                    className="dashboard-scrollbar min-h-0 flex-1 scroll-py-20 overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4557f6]"
                  >
                  <div className="border-b border-[#e1e4eb] bg-white/75 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#737e91]">
                          Transcript timeline
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-[#3f4a60]">
                          {narrationStatus}
                        </p>
                        {(narration.status === "playing" ||
                          narration.status === "buffering") && (
                          <p aria-hidden="true" className="mt-0.5 text-[9px] text-[#8992a2]">
                            Rolling buffer · {plural(narration.bufferedAhead, "paragraph")} ready ahead
                          </p>
                        )}
                      </div>
                      {narration.status !== "unsupported" && (
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={handleNarrationPrimaryAction}
                            disabled={narration.isSupported !== true}
                            aria-controls="transcript-paragraph-list"
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#4557f6] px-3 text-[9px] font-semibold text-white transition hover:bg-[#5364fa] disabled:opacity-50"
                          >
                            <Icon name={primaryNarrationIcon} className="size-3.5" />
                            {primaryNarrationLabel.replace(" narration", "")}
                          </button>
                          <button
                            type="button"
                            onClick={stopNarration}
                            disabled={!narrationCanStop}
                            aria-controls="transcript-paragraph-list"
                            className="grid size-11 place-items-center rounded-xl border border-[#d9dde6] text-[#687286] transition hover:bg-[#eef0f4] disabled:opacity-35"
                            aria-label="Stop narration"
                          >
                            <Icon name="stop" className="size-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 rounded-2xl border border-[#dfe3ec] bg-[#f3f4f8] p-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#798396]">
                            Destination
                          </p>
                          <p className="mt-1 text-[12px] font-semibold text-[#303a50]">
                            Paragraph {selectedParagraphIndex + 1} of {paragraphCount}
                          </p>
                        </div>
                        {!followNarration && narration.currentParagraphIndex !== null && (
                          <button
                            type="button"
                            onClick={followCurrentParagraph}
                            className="min-h-11 rounded-xl border border-[#d5d9e3] bg-white px-3 text-[9px] font-semibold text-[#4557f6] transition hover:border-[#aeb7ff]"
                          >
                            Follow current
                          </button>
                        )}
                      </div>
                      <label className="mt-3 block">
                        <span className="sr-only">Select a transcript paragraph</span>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0, paragraphCount - 1)}
                          value={selectedParagraphIndex}
                          disabled={paragraphCount === 0}
                          aria-valuetext={
                            paragraphCount === 0
                              ? "No transcript paragraphs"
                              : `Paragraph ${selectedParagraphIndex + 1} of ${paragraphCount}`
                          }
                          onChange={(event) =>
                            selectTranscriptParagraph(Number(event.target.value))
                          }
                          className="h-11 w-full accent-[#4557f6]"
                        />
                      </label>
                      <div className="mt-1 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            selectTranscriptParagraph(selectedParagraphIndex - 1)
                          }
                          disabled={selectedParagraphIndex === 0}
                          className="min-h-11 rounded-xl border border-[#d9dde6] bg-white px-3 text-[9px] font-semibold text-[#5e687b] transition hover:border-[#b9c0cf] disabled:opacity-40"
                        >
                          Previous paragraph
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            selectTranscriptParagraph(selectedParagraphIndex + 1)
                          }
                          disabled={selectedParagraphIndex >= paragraphCount - 1}
                          className="min-h-11 rounded-xl border border-[#d9dde6] bg-white px-3 text-[9px] font-semibold text-[#5e687b] transition hover:border-[#b9c0cf] disabled:opacity-40"
                        >
                          Next paragraph
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 sm:p-4">
                    <fieldset>
                      <legend className="sr-only">
                        Select a paragraph, then choose Change to here
                      </legend>
                      <div className="space-y-2">
                        {lecture.transcriptParagraphs.map((paragraph, index) => {
                          const isCurrent =
                            narration.currentParagraphIndex === index &&
                            ["buffering", "playing", "paused"].includes(
                              narration.status,
                            );
                          const currentLabel =
                            narration.status === "paused"
                              ? "Paused here"
                              : narration.status === "buffering"
                                ? "Preparing here"
                                : "Now speaking";
                          return (
                            <div
                              key={`${paragraph.slice(0, 32)}-${index}`}
                              id={`transcript-paragraph-${index}`}
                              aria-current={isCurrent ? "true" : undefined}
                            >
                              <input
                                id={`transcript-choice-${index}`}
                                type="radio"
                                name="transcript-paragraph"
                                value={index}
                                checked={selectedParagraphIndex === index}
                                onChange={() => selectTranscriptParagraph(index)}
                                className="peer sr-only"
                              />
                              <label
                                htmlFor={`transcript-choice-${index}`}
                                className={`block cursor-pointer rounded-2xl border p-3.5 transition peer-focus-visible:ring-2 peer-focus-visible:ring-[#4557f6] ${
                                  selectedParagraphIndex === index
                                    ? "border-[#4557f6] bg-[#eef0ff] shadow-[0_8px_22px_rgba(69,87,246,0.1)]"
                                    : "border-[#e0e3ea] bg-white hover:border-[#c7ccd7]"
                                }`}
                              >
                                <span className="flex items-center justify-between gap-3">
                                  <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#6f798c]">
                                    Paragraph {index + 1} of {paragraphCount}
                                  </span>
                                  <span className="flex flex-wrap justify-end gap-1">
                                    {selectedParagraphIndex === index && (
                                      <span className="rounded-full border border-[#aeb7ff] bg-white px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#4557f6]">
                                        Selected
                                      </span>
                                    )}
                                    {isCurrent && (
                                      <span className="rounded-full bg-[#4557f6] px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-white">
                                        {currentLabel}
                                      </span>
                                    )}
                                  </span>
                                </span>
                                <span className="mt-2 block text-[12px] leading-6 text-[#4d586b]">
                                  {paragraph}
                                </span>
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    </fieldset>
                    <p className="py-6 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-[#929aa9]">
                      End of complete published transcript
                    </p>
                  </div>
                  </div>

                  <footer className="shrink-0 border-t border-[#dfe3ea] bg-white p-3.5 sm:p-4">
                    <p
                      id="change-position-description"
                      className="text-[9px] leading-4 text-[#747e91]"
                    >
                      {selectionDirty
                        ? `Playback will move to paragraph ${selectedParagraphIndex + 1}${
                            narration.status === "paused"
                              ? " and remain paused."
                              : " and continue playing."
                          }`
                        : "Select a paragraph above to choose a new playback position."}
                    </p>
                    <button
                      type="button"
                      onClick={changeNarrationPosition}
                      disabled={
                        narration.isSupported !== true ||
                        paragraphCount === 0 ||
                        !selectionDirty
                      }
                      aria-describedby="change-position-description"
                      className="mt-2.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4557f6] px-4 text-[11px] font-semibold text-white shadow-[0_10px_24px_rgba(69,87,246,0.22)] transition hover:bg-[#5364fa] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Icon name="refresh" className="size-3.5" />
                      Change to here
                    </button>
                    {seekAnnouncement && (
                      <p role="status" className="mt-2 text-[9px] leading-4 text-[#378061]">
                        {seekAnnouncement}
                      </p>
                    )}
                  </footer>
                </>
              )}

              {activePanel === "plan" && (
                <div
                  tabIndex={0}
                  aria-label="Published presentation cues"
                  className="dashboard-scrollbar min-h-0 flex-1 overflow-y-auto p-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4557f6]"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#737e91]">
                    Published presentation cues
                  </p>
                  <div className="mt-5 space-y-4">
                    {plan.map((cue, index) => (
                      <div key={cue.id} className="flex gap-3 rounded-xl border border-[#e0e3ea] bg-white p-3.5">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#eef0ff] font-mono text-[9px] text-[#4557f6]">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#3e485d]">
                            {segmentLabel(cue.segment)}
                          </p>
                          <p className="mt-1 text-[10px] leading-4 text-[#697386]">
                            {cue.professorAction}
                          </p>
                          {cue.visualAid && (
                            <p className="mt-1.5 text-[9px] leading-4 text-[#8992a2]">
                              Visual: {cue.visualAid}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activePanel === "objectives" && (
                <div
                  tabIndex={0}
                  aria-label="Learning objectives"
                  className="dashboard-scrollbar min-h-0 flex-1 overflow-y-auto p-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4557f6]"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#737e91]">
                    Learning objectives
                  </p>
                  {lecture.objectives.length ? (
                    <ol className="mt-5 space-y-3">
                      {lecture.objectives.map((objective, index) => (
                        <li key={objective} className="flex gap-3 rounded-xl border border-[#e0e3ea] bg-white p-3.5">
                          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#eef0ff] font-mono text-[9px] text-[#4557f6]">
                            {index + 1}
                          </span>
                          <span className="text-[10px] leading-5 text-[#5f697c]">
                            {objective}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-4 text-[11px] text-[#737e91]">
                      No separate objectives were published for this lecture.
                    </p>
                  )}
                </div>
              )}

              {activePanel === "sources" && (
                <div
                  tabIndex={0}
                  aria-label="Lecture source references"
                  className="dashboard-scrollbar min-h-0 flex-1 overflow-y-auto p-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4557f6]"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#737e91]">
                    Source focus
                  </p>
                  {lecture.sourceRefs.length ? (
                    <div className="mt-5 space-y-2.5">
                      {lecture.sourceRefs.map((file, index) => (
                        <div
                          key={`${file}-${index}`}
                          className="flex items-center gap-2.5 rounded-xl border border-[#e0e3ea] bg-white px-3 py-3"
                        >
                          <Icon name="files" className="size-3.5 shrink-0 text-[#6f7c94]" />
                          <span className="min-w-0 flex-1 break-all font-mono text-[9px] leading-4 text-[#657084]">
                            {file}
                          </span>
                          <span className="font-mono text-[8px] text-[#9ba3b1]">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-[11px] text-[#737e91]">
                      No source references were published for this lecture.
                    </p>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
