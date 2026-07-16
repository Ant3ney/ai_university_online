import { cache } from "react";

const CATALOG_ORIGIN = "https://ai-university.anthonycavuoti.com";
const RAW_GITHUB_ORIGIN = "https://raw.githubusercontent.com";
const COURSE_REVALIDATE_SECONDS = 120;
const PINNED_CONTENT_REVALIDATE_SECONDS = 86_400;
const REQUEST_TIMEOUT_MS = 8_000;

export const catalogExampleUrl =
  `${CATALOG_ORIGIN}/courses/` +
  "firered-creature-rpg-architecture-e2e-20260710t085826z";

export type CatalogErrorCode =
  | "invalid_url"
  | "course_not_found"
  | "catalog_unavailable"
  | "invalid_course"
  | "missing_manifest"
  | "missing_lectures";

export class CatalogError extends Error {
  code: CatalogErrorCode;

  constructor(code: CatalogErrorCode, message: string) {
    super(message);
    this.name = "CatalogError";
    this.code = code;
  }
}

export type CatalogCourse = {
  slug: string;
  code: string;
  subject: string;
  title: string;
  shortTitle: string;
  initials: string;
  instructor: string;
  description: string;
  level: string;
  sessions: number;
  apiUrl: string;
  webUrl: string;
  repositoryUrl: string | null;
};

export type LectureSummary = {
  id: string;
  number: number;
  title: string;
  week: number;
  day: number;
  durationHours: number;
  objectives: string[];
  sourceRefs: string[];
  jsonRef: string;
  transcriptWordCount: number | null;
};

export type LectureCue = {
  id: string;
  segment: string;
  sceneType: string;
  professorAction: string;
  visualAid: string | null;
  interactionAnchor: string | null;
};

export type LectureDetail = Omit<LectureSummary, "transcriptWordCount"> & {
  transcriptWordCount: number;
  transcriptParagraphs: string[];
  cues: LectureCue[];
};

export type CourseRuntime = {
  course: CatalogCourse;
  lectures: LectureSummary[];
  currentLecture: LectureSummary;
  nextLecture: LectureSummary | null;
  lectureCount: number;
  weeks: number;
  contentBaseUrl: string;
  immutable: boolean;
};

type JsonFetchOptions = {
  maxBytes: number;
  revalidate: number;
  notFoundCode?: CatalogErrorCode;
};

type NormalizedCourseUrl = {
  slug: string;
  apiUrl: string;
  webUrl: string;
};

type ArtifactEntry = {
  id: string;
  path: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredRecord(
  value: unknown,
  label: string,
): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new CatalogError(
      "invalid_course",
      `The Catalog returned an invalid ${label}.`,
    );
  }
  return value;
}

function requiredString(
  value: unknown,
  label: string,
  maxLength = 500,
): string {
  if (typeof value !== "string") {
    throw new CatalogError(
      "invalid_course",
      `The Catalog course is missing ${label}.`,
    );
  }
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength) {
    throw new CatalogError(
      "invalid_course",
      `The Catalog course has an invalid ${label}.`,
    );
  }
  return normalized;
}

function optionalString(value: unknown, maxLength = 500): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength) return null;
  return normalized;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function positiveInteger(value: unknown, fallback: number): number {
  const number = finiteNumber(value, fallback);
  return number > 0 ? Math.round(number) : fallback;
}

function requiredPositiveInteger(value: unknown, label: string): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value <= 0
  ) {
    throw new CatalogError(
      "invalid_course",
      `The Catalog course has an invalid ${label}.`,
    );
  }
  return value;
}

function stringList(
  value: unknown,
  { maxItems = 50, maxLength = 2_000 } = {},
): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, maxItems)
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item.length <= maxLength);
}

function safeArtifactPath(value: unknown, label = "content path"): string {
  const path = requiredString(value, label, 1_000);
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(path);
  } catch {
    throw new CatalogError(
      "invalid_course",
      `The Catalog course has an invalid ${label}.`,
    );
  }
  if (
    path.startsWith("/") ||
    path.includes("\\") ||
    path.includes("?") ||
    path.includes("#") ||
    /[\u0000-\u001f\u007f]/.test(path) ||
    decodedPath.startsWith("/") ||
    decodedPath.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(decodedPath) ||
    decodedPath.split("/").some((part) => part === "." || part === "..")
  ) {
    throw new CatalogError(
      "invalid_course",
      `The Catalog course has an unsafe ${label}.`,
    );
  }
  return path;
}

function trustedRawBaseUrl(value: unknown): URL {
  const candidate = requiredString(value, "content base URL", 2_000);
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new CatalogError(
      "invalid_course",
      "The Catalog course has an invalid content base URL.",
    );
  }
  if (
    url.origin !== RAW_GITHUB_ORIGIN ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash
  ) {
    throw new CatalogError(
      "invalid_course",
      "The course source is not hosted on the supported GitHub content service.",
    );
  }
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}

function hasPinnedCommitReference(base: URL, value: unknown): boolean {
  const ref = optionalString(value, 100);
  if (!ref || !/^[a-f0-9]{40}$/i.test(ref)) return false;
  try {
    const segments = decodeURIComponent(base.pathname).split("/").filter(Boolean);
    return segments.length >= 3 && segments[2] === ref;
  } catch {
    return false;
  }
}

function resolveArtifactUrl(base: URL, path: string): URL {
  const safePath = safeArtifactPath(path);
  const resolved = new URL(safePath, base);
  if (
    resolved.origin !== RAW_GITHUB_ORIGIN ||
    !resolved.href.startsWith(base.href)
  ) {
    throw new CatalogError(
      "invalid_course",
      "The Catalog course contains an invalid content reference.",
    );
  }
  return resolved;
}

function shortCourseTitle(title: string): string {
  if (title.length <= 36) return title;
  const words = title.split(/\s+/);
  let result = "";
  for (const word of words) {
    const next = result ? `${result} ${word}` : word;
    if (next.length > 36) break;
    result = next;
  }
  return result || `${title.slice(0, 33).trim()}…`;
}

function courseInitials(title: string, code: string): string {
  const codeLetters = code.match(/[A-Za-z]/g)?.join("").slice(0, 2);
  if (codeLetters && codeLetters.length === 2) return codeLetters.toUpperCase();
  const words = title.match(/[A-Za-z][A-Za-z0-9]*/g) ?? [];
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .padEnd(2, "U");
}

export function normalizeCatalogCourseUrl(input: string): NormalizedCourseUrl {
  const value = input.trim();
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new CatalogError(
      "invalid_url",
      "Paste the full AIU Catalog course URL, including https://.",
    );
  }

  if (
    url.origin !== CATALOG_ORIGIN ||
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash
  ) {
    throw new CatalogError(
      "invalid_url",
      "Use a course URL from ai-university.anthonycavuoti.com.",
    );
  }

  const path = url.pathname.replace(/\/+$/, "");
  const match = path.match(/^\/(?:api\/v1\/)?courses\/([^/]+)$/);
  const slug = match?.[1] ?? "";
  if (
    slug.length > 160 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    throw new CatalogError(
      "invalid_url",
      "That does not look like an AIU Catalog course page URL.",
    );
  }

  return {
    slug,
    apiUrl: `${CATALOG_ORIGIN}/api/v1/courses/${slug}`,
    webUrl: `${CATALOG_ORIGIN}/courses/${slug}`,
  };
}

async function readResponseText(response: Response, maxBytes: number) {
  if (!response.body) {
    const body = await response.text();
    if (new TextEncoder().encode(body).byteLength > maxBytes) {
      throw new CatalogError(
        "invalid_course",
        "The Catalog response is larger than this classroom can safely read.",
      );
    }
    return body;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytesRead = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > maxBytes) {
        await reader.cancel();
        throw new CatalogError(
          "invalid_course",
          "The Catalog response is larger than this classroom can safely read.",
        );
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    return body;
  } finally {
    reader.releaseLock();
  }
}

async function fetchJson(
  url: URL | string,
  options: JsonFetchOptions,
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: controller.signal,
      next: { revalidate: options.revalidate },
    });

    if (response.status === 404 && options.notFoundCode) {
      throw new CatalogError(
        options.notFoundCode,
        options.notFoundCode === "course_not_found"
          ? "The Catalog could not find that course. Check the URL and try again."
          : "The requested course content could not be found.",
      );
    }
    if (!response.ok) {
      throw new CatalogError(
        "catalog_unavailable",
        "The Catalog could not load this course right now. Please try again.",
      );
    }

    const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentLength > options.maxBytes) {
      throw new CatalogError(
        "invalid_course",
        "The Catalog response is larger than this classroom can safely read.",
      );
    }
    const body = await readResponseText(response, options.maxBytes);
    try {
      return JSON.parse(body) as unknown;
    } catch {
      throw new CatalogError(
        "invalid_course",
        "The Catalog returned course data in an unexpected format.",
      );
    }
  } catch (error) {
    if (error instanceof CatalogError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new CatalogError(
        "catalog_unavailable",
        "The Catalog took too long to respond. Please try again.",
      );
    }
    throw new CatalogError(
      "catalog_unavailable",
      "The Catalog could not be reached. Check your connection and try again.",
    );
  } finally {
    clearTimeout(timeout);
  }
}

function parseArtifacts(value: unknown): ArtifactEntry[] {
  if (!Array.isArray(value)) {
    throw new CatalogError(
      "invalid_course",
      "The course manifest does not contain an artifact index.",
    );
  }
  return value.slice(0, 2_000).flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const id = optionalString(entry.artifact_id, 250);
    const path = optionalString(entry.path, 1_000);
    if (!id || !path) return [];
    try {
      return [{ id, path: safeArtifactPath(path) }];
    } catch {
      return [];
    }
  });
}

function parseRailsLectures(value: unknown): LectureSummary[] {
  const rails = requiredRecord(value, "course rails document");
  const catalog = requiredRecord(rails.artifact_catalog, "artifact catalog");
  if (!Array.isArray(catalog.lectures)) {
    throw new CatalogError(
      "missing_lectures",
      "This course does not publish any lecture metadata yet.",
    );
  }

  const lectures = catalog.lectures.slice(0, 500).map((raw, index) => {
    const lecture = requiredRecord(raw, "lecture record");
    return {
      id: requiredString(lecture.id, "lecture id", 250),
      number: index + 1,
      title: requiredString(lecture.title, "lecture title", 500),
      week: positiveInteger(lecture.week, 1),
      day: positiveInteger(lecture.day, 1),
      durationHours: finiteNumber(lecture.estimated_duration_hours, 0),
      objectives: stringList(lecture.objectives, { maxItems: 30 }),
      sourceRefs: stringList(lecture.source_refs, {
        maxItems: 100,
        maxLength: 1_000,
      }),
      jsonRef: safeArtifactPath(lecture.json_ref, "lecture JSON reference"),
      transcriptWordCount:
        typeof lecture.transcript_word_count === "number" &&
        Number.isFinite(lecture.transcript_word_count)
          ? Math.max(0, Math.round(lecture.transcript_word_count))
          : null,
    } satisfies LectureSummary;
  });

  lectures.sort((a, b) => a.week - b.week || a.day - b.day);
  return lectures.map((lecture, index) => ({ ...lecture, number: index + 1 }));
}

function parseScheduleLectures(
  value: unknown,
  artifacts: ArtifactEntry[],
): LectureSummary[] {
  const schedule = requiredRecord(value, "course schedule");
  if (!Array.isArray(schedule.items)) {
    throw new CatalogError(
      "missing_lectures",
      "This course does not publish a lecture schedule yet.",
    );
  }
  const lectures: LectureSummary[] = [];
  for (const raw of schedule.items.slice(0, 1_000)) {
    if (!isRecord(raw) || raw.type !== "lecture") continue;
    const id = requiredString(raw.id, "lecture id", 250);
    const artifact = artifacts.find((entry) => entry.id === `${id}_json`);
    if (!artifact) continue;
    lectures.push({
      id,
      number: lectures.length + 1,
      title: requiredString(raw.title, "lecture title", 500),
      week: positiveInteger(raw.week, 1),
      day: positiveInteger(raw.day, 1),
      durationHours: finiteNumber(raw.duration_hours, 0),
      objectives: [],
      sourceRefs: [],
      jsonRef: artifact.path,
      transcriptWordCount: null,
    });
  }
  lectures.sort((a, b) => a.week - b.week || a.day - b.day);
  return lectures.map((lecture, index) => ({ ...lecture, number: index + 1 }));
}

async function loadCourseRuntimeUncached(input: string): Promise<CourseRuntime> {
  const normalized = normalizeCatalogCourseUrl(input);
  const detailValue = await fetchJson(normalized.apiUrl, {
    maxBytes: 300_000,
    revalidate: COURSE_REVALIDATE_SECONDS,
    notFoundCode: "course_not_found",
  });
  const detail = requiredRecord(detailValue, "course response");
  const rawCourse = requiredRecord(detail.course, "course record");
  const content = requiredRecord(rawCourse.content, "course content record");
  if (content.type !== "github") {
    throw new CatalogError(
      "missing_manifest",
      "This course does not publish supported GitHub course content.",
    );
  }
  const manifestRecord = requiredRecord(
    content.manifest,
    "course manifest record",
  );
  const manifestPath = safeArtifactPath(
    manifestRecord.relativePath,
    "manifest reference",
  );
  const contentBase = trustedRawBaseUrl(content.rawBaseUrl);
  const manifestUrl = resolveArtifactUrl(contentBase, manifestPath);
  const immutable =
    content.immutable === true &&
    hasPinnedCommitReference(contentBase, content.ref);
  const contentRevalidate = immutable
    ? PINNED_CONTENT_REVALIDATE_SECONDS
    : COURSE_REVALIDATE_SECONDS;

  const manifestValue = await fetchJson(manifestUrl, {
    maxBytes: 1_500_000,
    revalidate: contentRevalidate,
  });
  const manifest = requiredRecord(manifestValue, "course manifest");
  const artifacts = parseArtifacts(manifest.artifact_index);

  let lectures: LectureSummary[] = [];
  const railsArtifact = artifacts.find(
    (entry) => entry.id === "course_rails" || entry.path === "rails.json",
  );
  if (railsArtifact) {
    const railsValue = await fetchJson(
      resolveArtifactUrl(contentBase, railsArtifact.path),
      { maxBytes: 2_000_000, revalidate: contentRevalidate },
    );
    lectures = parseRailsLectures(railsValue);
  }

  if (lectures.length === 0) {
    const scheduleArtifact = artifacts.find(
      (entry) => entry.id === "schedule" || entry.path === "schedule.json",
    );
    if (scheduleArtifact) {
      const scheduleValue = await fetchJson(
        resolveArtifactUrl(contentBase, scheduleArtifact.path),
        { maxBytes: 750_000, revalidate: contentRevalidate },
      );
      lectures = parseScheduleLectures(scheduleValue, artifacts);
    }
  }

  if (lectures.length === 0) {
    throw new CatalogError(
      "missing_lectures",
      "This course is in the Catalog, but it does not publish any lectures yet.",
    );
  }

  const title = requiredString(rawCourse.title, "course title", 500);
  const code = optionalString(rawCourse.code, 100) ?? "AIU";
  const links = isRecord(rawCourse.links) ? rawCourse.links : {};
  const maxLectureWeek = Math.max(...lectures.map((lecture) => lecture.week));
  const sessions = positiveInteger(rawCourse.sessions, maxLectureWeek);

  return {
    course: {
      slug: normalized.slug,
      code,
      subject: optionalString(rawCourse.subject, 200) ?? "AI University",
      title,
      shortTitle: shortCourseTitle(title),
      initials: courseInitials(title, code),
      instructor: optionalString(rawCourse.instructor, 300) ?? "AIU Faculty",
      description:
        optionalString(rawCourse.description, 8_000) ??
        "A source-grounded AI University course.",
      level: optionalString(rawCourse.level, 100) ?? "Course",
      sessions,
      apiUrl: normalized.apiUrl,
      webUrl: normalized.webUrl,
      repositoryUrl: optionalString(links.repository, 2_000),
    },
    lectures,
    currentLecture: lectures[0],
    nextLecture: lectures[1] ?? null,
    lectureCount: lectures.length,
    weeks: maxLectureWeek,
    contentBaseUrl: contentBase.href,
    immutable,
  };
}

export const loadCourseRuntime = cache(loadCourseRuntimeUncached);

function transcriptParagraphs(transcript: string): string[] {
  return transcript
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export const loadLectureDetail = cache(
  async (courseInput: string, lectureId?: string): Promise<LectureDetail> => {
    const runtime = await loadCourseRuntime(courseInput);
    const selected =
      runtime.lectures.find((lecture) => lecture.id === lectureId) ??
      runtime.currentLecture;
    const detailValue = await fetchJson(
      resolveArtifactUrl(new URL(runtime.contentBaseUrl), selected.jsonRef),
      {
        maxBytes: 2_000_000,
        revalidate: runtime.immutable
          ? PINNED_CONTENT_REVALIDATE_SECONDS
          : COURSE_REVALIDATE_SECONDS,
      },
    );
    const detail = requiredRecord(detailValue, "lecture document");
    const detailId = requiredString(detail.lecture_id, "lecture id", 250);
    const detailWeek = requiredPositiveInteger(detail.week, "lecture week");
    const detailDay = requiredPositiveInteger(detail.day, "lecture day");
    if (
      (detailId && detailId !== selected.id) ||
      detailWeek !== selected.week ||
      detailDay !== selected.day
    ) {
      throw new CatalogError(
        "invalid_course",
        "The published lecture document does not match its course rail entry.",
      );
    }
    const transcript = requiredString(
      detail.transcript,
      "lecture transcript",
      1_800_000,
    );
    const rawCues = Array.isArray(detail.vr_cues)
      ? detail.vr_cues.slice(0, 80)
      : [];
    const cues = rawCues.flatMap((raw, index): LectureCue[] => {
      if (!isRecord(raw)) return [];
      const professorAction = optionalString(raw.professor_action, 2_000);
      if (!professorAction) return [];
      return [
        {
          id: optionalString(raw.cue_id, 250) ?? `cue-${index + 1}`,
          segment:
            optionalString(raw.timestamp_or_segment, 250) ?? `Part ${index + 1}`,
          sceneType: optionalString(raw.scene_type, 250) ?? "lecture",
          professorAction,
          visualAid: optionalString(raw.visual_aid, 2_000),
          interactionAnchor: optionalString(raw.interaction_anchor, 500),
        },
      ];
    });
    const objectives = stringList(detail.objectives, { maxItems: 30 });
    const sourceRefs = stringList(detail.source_refs, {
      maxItems: 100,
      maxLength: 1_000,
    });

    return {
      ...selected,
      id: selected.id,
      title: optionalString(detail.title, 500) ?? selected.title,
      week: selected.week,
      day: selected.day,
      durationHours: finiteNumber(
        detail.estimated_duration,
        selected.durationHours,
      ),
      objectives: objectives.length ? objectives : selected.objectives,
      sourceRefs: sourceRefs.length ? sourceRefs : selected.sourceRefs,
      transcriptWordCount:
        selected.transcriptWordCount ?? transcript.trim().split(/\s+/).length,
      transcriptParagraphs: transcriptParagraphs(transcript),
      cues,
    };
  },
);
