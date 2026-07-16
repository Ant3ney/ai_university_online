"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const SPEECH_BUFFER_SIZE = 3;
const MAX_SPEECH_CHUNK_LENGTH = 1_200;

type SpeechChunk = {
  paragraphIndex: number;
  text: string;
};

type SeekMode = "preserve" | "play" | "pause";

export type NarrationStatus =
  | "checking"
  | "idle"
  | "buffering"
  | "playing"
  | "paused"
  | "stopped"
  | "complete"
  | "error"
  | "unsupported";

export type NarrationVoice = {
  voiceURI: string;
  name: string;
  lang: string;
  isDefault: boolean;
};

function narrationErrorMessage(error: string) {
  if (
    error === "language-unavailable" ||
    error === "voice-unavailable" ||
    error === "synthesis-unavailable"
  ) {
    return "No compatible narration voice is installed. Choose another voice or read the transcript below.";
  }
  if (error === "not-allowed") {
    return "The browser blocked audio playback. Press play to try again, or read the transcript below.";
  }
  if (error === "audio-busy" || error === "audio-hardware") {
    return "Audio output is unavailable right now. Check the device output and try again.";
  }
  if (error === "network") {
    return "The narration voice lost its connection. Try again or choose a system voice.";
  }
  return "Narration stopped unexpectedly. Try again or continue reading the transcript.";
}

function chunkParagraphsForSpeech(paragraphs: string[]): SpeechChunk[] {
  return paragraphs.flatMap((paragraph, paragraphIndex) => {
    const chunks: SpeechChunk[] = [];
    let remaining = paragraph.trim();

    while (remaining.length > MAX_SPEECH_CHUNK_LENGTH) {
      const candidate = remaining.slice(0, MAX_SPEECH_CHUNK_LENGTH + 1);
      const minimumNaturalBreak = Math.floor(MAX_SPEECH_CHUNK_LENGTH * 0.55);
      const naturalBreak = Math.max(
        candidate.lastIndexOf("\n"),
        candidate.lastIndexOf(". ") + 1,
        candidate.lastIndexOf("! ") + 1,
        candidate.lastIndexOf("? ") + 1,
        candidate.lastIndexOf("; ") + 1,
      );
      const wordBreak = candidate.lastIndexOf(" ");
      const breakAt =
        naturalBreak >= minimumNaturalBreak
          ? naturalBreak
          : wordBreak >= minimumNaturalBreak
            ? wordBreak
            : MAX_SPEECH_CHUNK_LENGTH;
      const text = remaining.slice(0, breakAt).trim();
      if (text) chunks.push({ paragraphIndex, text });
      remaining = remaining.slice(breakAt).trimStart();
    }

    if (remaining) chunks.push({ paragraphIndex, text: remaining });
    return chunks;
  });
}

export function useLectureNarration({
  lectureId,
  paragraphs,
}: {
  lectureId: string;
  paragraphs: string[];
}) {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [status, setStatus] = useState<NarrationStatus>("checking");
  const [voices, setVoices] = useState<NarrationVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState("");
  const [rate, setRate] = useState(1);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState<
    number | null
  >(null);
  const [bufferedThroughIndex, setBufferedThroughIndex] = useState(-1);
  const [errorMessage, setErrorMessage] = useState("");
  const speechChunks = useMemo(
    () => chunkParagraphsForSpeech(paragraphs),
    [paragraphs],
  );
  const firstChunkByParagraph = useMemo(() => {
    const firstChunks = new Array<number>(paragraphs.length).fill(-1);
    speechChunks.forEach((chunk, chunkIndex) => {
      if (firstChunks[chunk.paragraphIndex] === -1) {
        firstChunks[chunk.paragraphIndex] = chunkIndex;
      }
    });
    return firstChunks;
  }, [paragraphs.length, speechChunks]);

  const runIdRef = useRef(0);
  const nextToQueueRef = useRef(0);
  const outstandingRef = useRef(0);
  const pausedRef = useRef(false);
  const hasStartedSpeakingRef = useRef(false);
  const ownsSpeechRef = useRef(false);
  const utterancesRef = useRef(new Map<number, SpeechSynthesisUtterance>());

  useEffect(() => {
    const supported =
      "speechSynthesis" in window &&
      typeof SpeechSynthesisUtterance !== "undefined";
    const synthesis = supported ? window.speechSynthesis : null;
    const loadVoices = () => {
      if (!synthesis) return;
      const available = synthesis
        .getVoices()
        .map((voice) => ({
          voiceURI: voice.voiceURI,
          name: voice.name,
          lang: voice.lang,
          isDefault: voice.default,
        }))
        .sort((a, b) => {
          if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
          const aEnglish = a.lang.toLowerCase().startsWith("en");
          const bEnglish = b.lang.toLowerCase().startsWith("en");
          if (aEnglish !== bEnglish) return aEnglish ? -1 : 1;
          return a.name.localeCompare(b.name);
        });
      setVoices(available);
      setSelectedVoiceURI((current) => {
        if (current && available.some((voice) => voice.voiceURI === current)) {
          return current;
        }
        return (
          available.find((voice) => voice.isDefault)?.voiceURI ??
          available.find((voice) => voice.lang.toLowerCase().startsWith("en"))
            ?.voiceURI ??
          ""
        );
      });
    };

    const initializeFrame = window.requestAnimationFrame(() => {
      setIsSupported(supported);
      setStatus(supported ? "idle" : "unsupported");
      loadVoices();
    });
    synthesis?.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.cancelAnimationFrame(initializeFrame);
      synthesis?.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  useEffect(() => {
    const resetFrame = window.requestAnimationFrame(() => {
      setCurrentParagraphIndex(null);
      setBufferedThroughIndex(-1);
      setErrorMessage("");
      setStatus((current) =>
        current === "unsupported"
          ? "unsupported"
          : current === "checking"
            ? "checking"
            : "idle",
      );
    });
    return () => window.cancelAnimationFrame(resetFrame);
  }, [lectureId, speechChunks]);

  useEffect(() => {
    const cancelOwnedSpeech = () => {
      runIdRef.current += 1;
      if (
        ownsSpeechRef.current &&
        "speechSynthesis" in window
      ) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      }
      ownsSpeechRef.current = false;
      pausedRef.current = false;
      hasStartedSpeakingRef.current = false;
      outstandingRef.current = 0;
      utterancesRef.current.clear();
    };

    const resetRestorableState = () => {
      setCurrentParagraphIndex(null);
      setBufferedThroughIndex(-1);
      setErrorMessage("");
      setStatus((current) =>
        current === "unsupported" ? "unsupported" : "stopped",
      );
    };

    const handlePageHide = () => {
      cancelOwnedSpeech();
      resetRestorableState();
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) resetRestorableState();
    };

    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
      cancelOwnedSpeech();
    };
  }, [lectureId, speechChunks]);

  function failRun(runId: number, engineError: string) {
    if (runId !== runIdRef.current) return;
    runIdRef.current += 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    ownsSpeechRef.current = false;
    pausedRef.current = false;
    hasStartedSpeakingRef.current = false;
    outstandingRef.current = 0;
    utterancesRef.current.clear();
    setStatus("error");
    setErrorMessage(narrationErrorMessage(engineError));
  }

  function fillSpeechBuffer(runId: number) {
    if (runId !== runIdRef.current || pausedRef.current) return;
    const synthesis = window.speechSynthesis;
    const selectedVoice = synthesis
      .getVoices()
      .find((voice) => voice.voiceURI === selectedVoiceURI);

    while (
      outstandingRef.current < SPEECH_BUFFER_SIZE &&
      nextToQueueRef.current < speechChunks.length
    ) {
      const chunkIndex = nextToQueueRef.current;
      nextToQueueRef.current += 1;
      const chunk = speechChunks[chunkIndex];
      const utterance = new SpeechSynthesisUtterance(chunk.text);
      utterance.rate = rate;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.lang = selectedVoice?.lang || "en-US";
      if (selectedVoice) utterance.voice = selectedVoice;

      utterance.onstart = () => {
        if (
          runId !== runIdRef.current ||
          utterancesRef.current.get(chunkIndex) !== utterance
        ) {
          return;
        }
        hasStartedSpeakingRef.current = true;
        setCurrentParagraphIndex(chunk.paragraphIndex);
        setStatus(pausedRef.current ? "paused" : "playing");
      };

      utterance.onend = () => {
        if (
          runId !== runIdRef.current ||
          utterancesRef.current.get(chunkIndex) !== utterance
        ) {
          return;
        }
        utterancesRef.current.delete(chunkIndex);
        outstandingRef.current = Math.max(0, outstandingRef.current - 1);

        if (
          nextToQueueRef.current >= speechChunks.length &&
          outstandingRef.current === 0
        ) {
          ownsSpeechRef.current = false;
          const finalParagraphIndex =
            speechChunks[speechChunks.length - 1]?.paragraphIndex ?? null;
          setCurrentParagraphIndex(finalParagraphIndex);
          setBufferedThroughIndex(finalParagraphIndex ?? -1);
          setStatus("complete");
          return;
        }
        fillSpeechBuffer(runId);
      };

      utterance.onerror = (event) => {
        if (
          runId !== runIdRef.current ||
          utterancesRef.current.get(chunkIndex) !== utterance
        ) {
          return;
        }
        failRun(runId, event.error);
      };

      utterancesRef.current.set(chunkIndex, utterance);
      outstandingRef.current += 1;
      setBufferedThroughIndex(chunk.paragraphIndex);
      try {
        synthesis.speak(utterance);
      } catch {
        failRun(runId, "synthesis-failed");
        return;
      }
    }
  }

  function beginNarrationRun(paragraphIndex: number, mode: SeekMode) {
    if (!isSupported) {
      if (isSupported === false) setStatus("unsupported");
      return false;
    }
    if (
      !Number.isInteger(paragraphIndex) ||
      paragraphIndex < 0 ||
      paragraphIndex >= paragraphs.length
    ) {
      return false;
    }
    const firstChunkIndex = firstChunkByParagraph[paragraphIndex];
    if (firstChunkIndex === undefined || firstChunkIndex < 0) return false;

    const wasPaused = pausedRef.current;
    const shouldPause =
      mode === "pause" || (mode === "preserve" && wasPaused);

    runIdRef.current += 1;
    const runId = runIdRef.current;
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    ownsSpeechRef.current = true;
    pausedRef.current = shouldPause;
    hasStartedSpeakingRef.current = false;
    nextToQueueRef.current = firstChunkIndex;
    outstandingRef.current = 0;
    utterancesRef.current.clear();
    setCurrentParagraphIndex(paragraphIndex);
    setBufferedThroughIndex(paragraphIndex - 1);
    setErrorMessage("");
    if (shouldPause) {
      setStatus("paused");
      return true;
    }
    setStatus("buffering");
    fillSpeechBuffer(runId);
    return true;
  }

  function startNarration() {
    if (!isSupported) {
      if (isSupported === false) setStatus("unsupported");
      return;
    }
    const firstParagraphIndex = speechChunks[0]?.paragraphIndex;
    if (firstParagraphIndex === undefined) {
      setStatus("error");
      setErrorMessage("This lecture does not contain a readable transcript.");
      return;
    }
    beginNarrationRun(firstParagraphIndex, "play");
  }

  function seekToParagraph(paragraphIndex: number) {
    return beginNarrationRun(paragraphIndex, "preserve");
  }

  function pauseNarration() {
    if (!isSupported || !ownsSpeechRef.current || pausedRef.current) return;
    window.speechSynthesis.pause();
    pausedRef.current = true;
    setStatus("paused");
  }

  function resumeNarration() {
    if (!isSupported || !ownsSpeechRef.current || !pausedRef.current) return;
    pausedRef.current = false;
    window.speechSynthesis.resume();
    setStatus(hasStartedSpeakingRef.current ? "playing" : "buffering");
    fillSpeechBuffer(runIdRef.current);
  }

  function stopNarration() {
    runIdRef.current += 1;
    if (isSupported && ownsSpeechRef.current) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    }
    ownsSpeechRef.current = false;
    pausedRef.current = false;
    hasStartedSpeakingRef.current = false;
    nextToQueueRef.current = 0;
    outstandingRef.current = 0;
    utterancesRef.current.clear();
    setCurrentParagraphIndex(null);
    setBufferedThroughIndex(-1);
    setErrorMessage("");
    setStatus(isSupported ? "stopped" : "unsupported");
  }

  const bufferedAhead =
    currentParagraphIndex === null
      ? Math.max(0, bufferedThroughIndex + 1)
      : Math.max(0, bufferedThroughIndex - currentParagraphIndex);

  return {
    isSupported,
    status,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    rate,
    setRate,
    currentParagraphIndex,
    bufferedThroughIndex,
    bufferedAhead,
    errorMessage,
    startNarration,
    seekToParagraph,
    pauseNarration,
    resumeNarration,
    stopNarration,
  };
}
