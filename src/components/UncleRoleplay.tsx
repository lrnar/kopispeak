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
}

const DIFFICULTIES: Array<{
  id: UncleDifficulty;
  name: string;
  subtitle: string;
  queueText: string;
  greeting: string;
}> = [
  {
    id: "heartland_auntie",
    name: "Heartland Auntie",
    subtitle: "Patient & warm",
    queueText: "Quiet morning at Toa Payoh",
    greeting: "Morning girl/boy! Take your time ah, what drink you want today?",
  },
  {
    id: "cbd_rush_uncle",
    name: "CBD Rush Uncle",
    subtitle: "Peak-hour speed",
    queueText: "5 office workers behind you!",
    greeting: "Next! Faster ah, 8:30am already — what you drinking?!",
  },
  {
    id: "tiong_bahru_veteran",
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

export function UncleRoleplay({ targetOrder }: UncleRoleplayProps) {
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
      setError("Microphone access requires HTTPS (or localhost).");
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

      const res = await fetch("/api/uncle", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Uncle could not process your audio.");
      setResult(data);
      if (data.uncleReply) speakSinglish(data.uncleReply);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send audio.");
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
      if (!res.ok) throw new Error(data.error || "Uncle evaluation failed.");
      setResult(data);
      if (data.uncleReply) speakSinglish(data.uncleReply);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach Uncle.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Complementary Difficulty Selector */}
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
              className={`pressable rounded-[18px] border p-3.5 text-left backdrop-blur-2xl ${
                selected
                  ? "border-[#FF4D3D] bg-[#FF4D3D]/25 text-white shadow-lg shadow-[#FF4D3D]/20"
                  : "border-white/15 bg-white/[0.06] text-white/80 hover:border-white/30"
              }`}
            >
              <div className="text-xs font-bold leading-tight">{d.name}</div>
              <div className="mt-1 text-[11px] text-white/65">{d.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* Main Liquid-Glass Counter Stage */}
      <section className="liquid-glass rounded-[26px] p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4">
          <div className="text-xs font-semibold text-white/75">{activePersona.queueText}</div>
          <div className="font-[family-name:var(--font-mono)] text-xs font-bold text-[#00C875]">
            Target: {targetOrder.canonicalOrder}
          </div>
        </div>

        {/* Uncle Speech */}
        <p className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug text-white sm:text-3xl">
          &ldquo;{result ? result.uncleReply : activePersona.greeting}&rdquo;
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => speakSinglish(result ? result.uncleReply : activePersona.greeting)}
            className="pressable inline-flex items-center gap-1.5 rounded-full border border-[#00C875]/45 bg-[#00C875]/15 px-3 py-1 text-xs font-bold text-[#00C875] hover:bg-[#00C875] hover:text-[#040806]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Replay Voice
          </button>
          {result && (
            <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold text-white/70">
              {result.usedRawAudio ? "RAW GEMINI AUDIO" : "QUICK TEST"}
            </span>
          )}
        </div>

        {/* Complementary Vermilion Mic Orb + Live Waveform */}
        <div className="mt-8 flex flex-col items-center">
          <div className="relative">
            {isRecording && (
              <span className="animate-mic-ring absolute inset-0 rounded-full bg-[#FF4D3D]/55" />
            )}
            <button
              type="button"
              disabled={loading}
              onClick={isRecording ? stopRecording : startRecording}
              className={`pressable relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full font-bold text-white shadow-2xl disabled:opacity-60 ${
                isRecording
                  ? "border-2 border-[#00C875] bg-black/60"
                  : "bg-[#FF4D3D] shadow-[#FF4D3D]/45 hover:bg-[#ff6254]"
              }`}
            >
              {loading ? (
                <Loader2 className="h-7 w-7 animate-spin" />
              ) : isRecording ? (
                <>
                  <Square className="h-6 w-6 fill-current text-[#00C875]" />
                  <span className="tabular-nums mt-1 font-[family-name:var(--font-mono)] text-xs text-[#00C875]">
                    0:0{recordSeconds}
                  </span>
                </>
              ) : (
                <>
                  <Mic className="h-7 w-7" />
                  <span className="mt-0.5 text-[10px] tracking-widest uppercase">Speak</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-3.5 text-center text-xs font-medium text-white/80">
            {loading
              ? "Uncle is listening via Gemini Audio..."
              : isRecording
                ? "Recording live audio — tap again to send"
                : `Tap mic & say: "${targetOrder.canonicalOrder}"`}
          </p>

          {isRecording && (
            <div className="mt-3 flex h-6 items-center justify-center gap-1.5" aria-hidden="true">
              <span className="animate-wave-1 h-5 w-1 origin-center rounded-full bg-[#FF4D3D]" />
              <span className="animate-wave-2 h-6 w-1 origin-center rounded-full bg-[#00C875]" />
              <span className="animate-wave-3 h-4 w-1 origin-center rounded-full bg-[#FF4D3D]" />
              <span className="animate-wave-4 h-6 w-1 origin-center rounded-full bg-[#00C875]" />
              <span className="animate-wave-2 h-5 w-1 origin-center rounded-full bg-[#FF4D3D]" />
            </div>
          )}

          {/* Quick Demo Fallbacks */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-4">
            <button
              type="button"
              disabled={loading || isRecording}
              onClick={() => submitQuickSimulation("Uh... Kopi O with milk?")}
              className="pressable rounded-full border border-[#FF4D3D]/50 bg-[#FF4D3D]/15 px-3 py-1 text-xs font-bold text-[#FF4D3D] hover:bg-[#FF4D3D] hover:text-white"
            >
              Test Conflict (&ldquo;Kopi O with milk?&rdquo;)
            </button>
            <button
              type="button"
              disabled={loading || isRecording}
              onClick={() => submitQuickSimulation(targetOrder.canonicalOrder)}
              className="pressable rounded-full border border-[#00C875]/50 bg-[#00C875]/15 px-3 py-1 text-xs font-bold text-[#00C875] hover:bg-[#00C875] hover:text-[#040806]"
            >
              Test Clean Order
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-center text-xs font-semibold text-[#FF4D3D]">{error}</p>
        )}
      </section>

      {/* Live Scorecard */}
      {result && (
        <section className="liquid-glass animate-panel-enter rounded-[26px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="tabular-nums font-[family-name:var(--font-display)] text-3xl font-extrabold text-white">
              {result.scores.overall}% Kopitiam Ready
            </h3>
            {result.grammarCheck.isValid ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00C875] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-bold text-[#040806] uppercase">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Grammar Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4D3D] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-bold text-white uppercase">
                <AlertTriangle className="h-3.5 w-3.5" />
                {result.grammarCheck.conflicts[0]?.label || "Conflict Caught"}
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-4 border-t border-b border-white/10 py-4">
            {[
              { label: "Clarity", value: result.scores.clarity },
              { label: "Phrasing", value: result.scores.phrasing },
              { label: "Confidence", value: result.scores.confidence },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-white/70">{m.label}</span>
                  <span className="tabular-nums font-[family-name:var(--font-mono)] text-sm font-bold text-white">
                    {m.value}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      m.value >= 70 ? "bg-[#00C875]" : "bg-[#FF4D3D]"
                    }`}
                    style={{ width: `${Math.max(4, Math.min(100, m.value))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div>
              <span className="text-xs font-bold tracking-wider text-white/55 uppercase">
                What Uncle Heard:{" "}
              </span>
              <span className="font-[family-name:var(--font-mono)] font-bold text-white">
                &ldquo;{result.heardTranscript}&rdquo;
              </span>
            </div>

            {!result.grammarCheck.isValid &&
              result.grammarCheck.conflicts.map((c, i) => (
                <div key={`${c.code}-${i}`} className="text-xs text-[#FF4D3D]">
                  <strong>kopiGrammar.ts ({c.label}):</strong>{" "}
                  <span className="text-white/90">{c.message}</span>
                </div>
              ))}

            <div className="flex items-start gap-2 text-xs text-white/85">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#00C875]" />
              <span>{result.actionableTip}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setResult(null)}
            className="pressable mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-white/70 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try another round
          </button>
        </section>
      )}
    </div>
  );
}
