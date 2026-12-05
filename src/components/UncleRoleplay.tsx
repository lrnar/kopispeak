"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Mic,
  Square,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import type { UncleDifficulty } from "@/lib/gemini";
import type { ValidatedKopiOrder } from "@/lib/kopiGrammar";

interface UncleResult {
  model: string;
  usedRawAudio: boolean;
  difficulty: UncleDifficulty;
  heardTranscript: string;
  scores: {
    clarity: number;
    phrasing: number;
    confidence: number;
    overall: number;
  };
  hesitationDetected: boolean;
  mood: "happy" | "amused" | "shocked" | "impatient";
  uncleReply: string;
  actionableTip: string;
  grammarCheck: ValidatedKopiOrder;
}

interface UncleRoleplayProps {
  targetOrder: ValidatedKopiOrder;
  onScoreRecorded?: (overallScore: number) => void;
}

const DIFFICULTIES: Array<{
  id: UncleDifficulty;
  emoji: string;
  name: string;
  subtitle: string;
  queueText: string;
  greeting: string;
}> = [
  {
    id: "heartland_auntie",
    emoji: "☀️",
    name: "Heartland Auntie",
    subtitle: "Patient & warm",
    queueText: "Quiet morning at Toa Payoh",
    greeting: "Morning girl/boy! Take your time ah, what drink you want today?",
  },
  {
    id: "cbd_rush_uncle",
    emoji: "💼",
    name: "CBD Rush Uncle",
    subtitle: "Peak-hour speed",
    queueText: "5 office workers behind you!",
    greeting: "Next! Faster ah, 8:30am already — what you drinking?!",
  },
  {
    id: "tiong_bahru_veteran",
    emoji: "🔥",
    name: "Tiong Bahru Veteran",
    subtitle: "40-year kopi master",
    queueText: "Old-school stall, sharp ears",
    greeting: "Steady lah, order properly ah — don't mix up O and C in front of Uncle!",
  },
];

function speakSinglish(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-SG";
  utterance.rate = 1.03;
  utterance.pitch = 0.95;
  window.speechSynthesis.speak(utterance);
}

export function UncleRoleplay({ targetOrder, onScoreRecorded }: UncleRoleplayProps) {
  const [difficulty, setDifficulty] = useState<UncleDifficulty>("cbd_rush_uncle");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UncleResult | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activePersona = DIFFICULTIES.find((d) => d.id === difficulty) || DIFFICULTIES[1];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  async function startRecording() {
    setError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError(
        "Microphone access requires HTTPS (or localhost). You can also try the quick test scripts below!"
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blobType = recorder.mimeType || "audio/webm";
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        await submitAudioToUncle(audioBlob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Mic blocked: ${err.message}. Allow mic permission in your browser.`
          : "Could not access microphone."
      );
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  }

  async function submitAudioToUncle(audioBlob: Blob) {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      const ext = audioBlob.type.includes("mp4") ? "m4a" : "webm";
      formData.append("audio", audioBlob, `order.${ext}`);
      formData.append("difficulty", difficulty);
      formData.append("targetOrder", targetOrder.canonicalOrder);

      const res = await fetch("/api/uncle", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Uncle could not process your audio.");
      }
      setResult(data);
      onScoreRecorded?.(data.scores.overall);
      if (data.uncleReply) {
        speakSinglish(data.uncleReply);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send audio to Uncle.");
    } finally {
      setLoading(false);
    }
  }

  async function submitQuickSimulation(simulatedSpeech: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/uncle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          simulatedSpeech,
          difficulty,
          targetOrder: targetOrder.canonicalOrder,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Uncle evaluation failed.");
      }
      setResult(data);
      onScoreRecorded?.(data.scores.overall);
      if (data.uncleReply) {
        speakSinglish(data.uncleReply);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach Uncle.");
    } finally {
      setLoading(false);
    }
  }

  const moodFace = !result
    ? activePersona.emoji
    : result.mood === "happy"
      ? "😄"
      : result.mood === "shocked"
        ? "😱"
        : result.mood === "impatient"
          ? "😤"
          : "😏";

  const moodLabel = !result
    ? "Ready at counter"
    : result.mood === "happy"
      ? "Uncle Approves!"
      : result.mood === "shocked"
        ? "Conflict Caught!"
        : result.mood === "impatient"
          ? "Queue Moving Slow"
          : "Almost There Lah";

  return (
    <div className="space-y-4">
      {/* Difficulty Selector Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        {DIFFICULTIES.map((d) => {
          const selected = d.id === difficulty;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDifficulty(d.id);
                setResult(null);
              }}
              className={`pressable rounded-[16px] border p-3 text-left ${
                selected
                  ? "border-[#1B4D2E] bg-[#1B4D2E] text-[#FFFDF9] shadow-sm"
                  : "border-[#2F1B10]/12 bg-[#FFFDF9] text-[#2F1B10] hover:border-[#2F1B10]/25"
              }`}
            >
              <div className="text-lg leading-none">{d.emoji}</div>
              <div className="mt-1.5 text-xs font-extrabold leading-tight">{d.name}</div>
              <div
                className={`mt-0.5 text-[11px] font-medium ${
                  selected ? "text-[#E8B968]" : "text-[#6E5544]"
                }`}
              >
                {d.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Counter Stage Bento Card */}
      <section className="bento-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#2F1B10]/10 pb-3.5">
          <div>
            <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-wider text-[#C83E2B] uppercase">
              Live Gemini Audio Roleplay
            </span>
            <p className="text-xs font-semibold text-[#6E5544]">{activePersona.queueText}</p>
          </div>
          <div className="rounded-[10px] border border-[#1B4D2E]/20 bg-[#1B4D2E]/8 px-3 py-1.5 text-right">
            <div className="text-[9px] font-bold tracking-wider text-[#1B4D2E] uppercase">
              Practice Target
            </div>
            <div className="font-[family-name:var(--font-mono)] text-xs font-extrabold text-[#2F1B10]">
              {targetOrder.canonicalOrder}
            </div>
          </div>
        </div>

        {/* Uncle Avatar + Speech Bubble */}
        <div className="flex items-start gap-3.5">
          <div className="flex flex-col items-center">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-[14px] border text-2xl transition ${
                result?.mood === "shocked"
                  ? "border-[#C83E2B]/40 bg-[#C83E2B]/12"
                  : result?.mood === "happy"
                    ? "border-[#1B4D2E]/40 bg-[#1B4D2E]/12"
                    : "border-[#2F1B10]/12 bg-[#E8B968]/25"
              }`}
            >
              {moodFace}
            </div>
            <span className="mt-1.5 text-center text-[10px] font-bold text-[#6E5544]">
              {moodLabel}
            </span>
          </div>

          <div className="bento-inner flex-1 p-4">
            <p className="font-[family-name:var(--font-display)] text-base font-bold leading-snug text-[#2F1B10] sm:text-lg">
              &ldquo;{result ? result.uncleReply : activePersona.greeting}&rdquo;
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => speakSinglish(result ? result.uncleReply : activePersona.greeting)}
                className="pressable inline-flex items-center gap-1.5 rounded-[8px] border border-[#2F1B10]/12 bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-bold text-[#2F1B10] hover:bg-[#FAF6EE]"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#1B4D2E]" />
                Replay Voice
              </button>
              {result && (
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#6E5544]">
                  {result.usedRawAudio ? "🎙️ RAW GEMINI AUDIO" : "⚡ QUICK TEST"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Primary Mic Recorder Control */}
        <div className="mt-6 flex flex-col items-center">
          <div className="relative">
            {isRecording && (
              <span className="animate-mic-ring absolute inset-0 rounded-full bg-[#C83E2B]/35" />
            )}
            <button
              type="button"
              disabled={loading}
              onClick={isRecording ? stopRecording : startRecording}
              className={`pressable relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full font-extrabold text-[#FFFDF9] shadow-md disabled:opacity-60 ${
                isRecording ? "bg-[#2F1B10]" : "bg-[#C83E2B] hover:bg-[#b53524]"
              }`}
            >
              {loading ? (
                <Loader2 className="h-7 w-7 animate-spin" />
              ) : isRecording ? (
                <>
                  <Square className="h-6 w-6 fill-current text-[#E8B968]" />
                  <span className="tabular-nums mt-1 font-[family-name:var(--font-mono)] text-xs">
                    0:0{recordSeconds}
                  </span>
                </>
              ) : (
                <>
                  <Mic className="h-7 w-7" />
                  <span className="mt-0.5 text-[11px] tracking-wider uppercase">Speak</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-3 text-center text-xs font-semibold text-[#2F1B10]">
            {loading
              ? "Uncle is listening via Gemini Audio..."
              : isRecording
                ? "Recording live audio — tap again to send to Uncle"
                : `Tap mic & say: "${targetOrder.canonicalOrder}"`}
          </p>

          {/* Discreet Quick Demo Script Buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-[#2F1B10]/10 pt-3.5">
            <span className="text-[10px] font-bold tracking-wider text-[#6E5544] uppercase">
              Quick Demo Test:
            </span>
            <button
              type="button"
              disabled={loading || isRecording}
              onClick={() => submitQuickSimulation("Uh... Kopi O with milk?")}
              className="pressable rounded-[8px] border border-[#C83E2B]/30 bg-[#C83E2B]/8 px-2.5 py-1 text-[11px] font-bold text-[#C83E2B] hover:bg-[#C83E2B]/15"
            >
              Conflict: &ldquo;Kopi O with milk?&rdquo;
            </button>
            <button
              type="button"
              disabled={loading || isRecording}
              onClick={() => submitQuickSimulation(targetOrder.canonicalOrder)}
              className="pressable rounded-[8px] border border-[#1B4D2E]/30 bg-[#1B4D2E]/8 px-2.5 py-1 text-[11px] font-bold text-[#1B4D2E] hover:bg-[#1B4D2E]/15"
            >
              Clean: &ldquo;{targetOrder.canonicalOrder}&rdquo;
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-[12px] border border-[#C83E2B]/40 bg-[#C83E2B]/8 p-3 text-xs font-semibold text-[#C83E2B]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Live Evaluation Scorecard Bento Card */}
      {result && (
        <section className="bento-card animate-panel-enter p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-wider text-[#1B4D2E] uppercase">
                Uncle&apos;s Audio Scorecard
              </span>
              <h3 className="tabular-nums font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#2F1B10]">
                {result.scores.overall}% Kopitiam Ready
              </h3>
            </div>
            {result.grammarCheck.isValid ? (
              <span className="stamp-verified inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs font-bold uppercase">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Grammar Verified ✓
              </span>
            ) : (
              <span className="stamp-conflict inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs font-bold uppercase">
                <AlertTriangle className="h-3.5 w-3.5" />
                {result.grammarCheck.conflicts[0]?.label || "Conflict Caught"}
              </span>
            )}
          </div>

          {/* 3 Tabular Metric Bars */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { label: "Clarity", value: result.scores.clarity },
              { label: "Phrasing", value: result.scores.phrasing },
              { label: "Confidence", value: result.scores.confidence },
            ].map((metric) => (
              <div key={metric.label} className="bento-inner p-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-bold text-[#6E5544]">{metric.label}</span>
                  <span className="tabular-nums font-[family-name:var(--font-mono)] text-sm font-extrabold text-[#2F1B10]">
                    {metric.value}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#2F1B10]/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      metric.value >= 80
                        ? "bg-[#1B4D2E]"
                        : metric.value >= 55
                          ? "bg-[#E8B968]"
                          : "bg-[#C83E2B]"
                    }`}
                    style={{ width: `${Math.max(4, Math.min(100, metric.value))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Transcript + Deterministic Cross-Check */}
          <div className="mt-3.5 space-y-2.5">
            <div className="bento-inner p-3.5">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-[#6E5544] uppercase">
                <span>What Uncle Heard</span>
                {result.hesitationDetected && (
                  <span className="rounded-[6px] bg-[#E8B968]/35 px-1.5 py-0.5 text-[10px] text-[#2F1B10]">
                    Hesitation Detected
                  </span>
                )}
              </div>
              <p className="mt-1 font-[family-name:var(--font-mono)] text-sm font-bold text-[#2F1B10]">
                &ldquo;{result.heardTranscript}&rdquo;
              </p>
            </div>

            {!result.grammarCheck.isValid &&
              result.grammarCheck.conflicts.map((conflict, idx) => (
                <div
                  key={`${conflict.code}-${idx}`}
                  className="rounded-[12px] border border-[#C83E2B]/40 bg-[#C83E2B]/8 p-3.5 text-xs"
                >
                  <div className="font-extrabold text-[#C83E2B]">
                    kopiGrammar.ts Caught: {conflict.label}
                  </div>
                  <p className="mt-0.5 font-medium text-[#2F1B10]">{conflict.message}</p>
                </div>
              ))}

            <div className="flex items-start gap-2.5 rounded-[12px] border border-[#1B4D2E]/20 bg-[#1B4D2E]/8 p-3.5 text-xs text-[#2F1B10]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D2E]" />
              <div>
                <span className="font-extrabold text-[#1B4D2E]">1 Actionable Tip: </span>
                <span className="font-medium">{result.actionableTip}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setResult(null)}
            className="pressable mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#6E5544] hover:text-[#2F1B10]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try another round
          </button>
        </section>
      )}
    </div>
  );
}
