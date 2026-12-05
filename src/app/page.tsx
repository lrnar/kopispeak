"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Mic,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  Volume2,
  Award,
} from "lucide-react";
import { DecodePanel } from "@/components/DecodePanel";
import { UncleRoleplay } from "@/components/UncleRoleplay";
import { OrderCard } from "@/components/OrderCard";
import { KopiCupSVG } from "@/components/KopiCupSVG";
import {
  validateKopiSpec,
  type ValidatedKopiOrder,
  type MilkStyle,
  type ServingStyle,
  type Temperature,
} from "@/lib/kopiGrammar";

type ActiveTab = "decode" | "uncle" | "card";

const INITIAL_ORDER: ValidatedKopiOrder = validateKopiSpec({
  base: "kopi",
  milk: "evaporated",
  sweetness: "siew_dai",
  strength: "normal",
  temperature: "peng",
  serving: "dabao",
});

function speakOrder(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-SG";
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("decode");
  const [activeOrder, setActiveOrder] = useState<ValidatedKopiOrder>(INITIAL_ORDER);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [roundsPlayed, setRoundsPlayed] = useState(0);

  function updateSpec(patch: {
    milk?: MilkStyle;
    serving?: ServingStyle;
    temperature?: Temperature;
  }) {
    setActiveOrder(validateKopiSpec({ ...activeOrder.spec, ...patch }));
  }

  return (
    <div className="min-h-screen pb-14">
      {/* Peranakan / Kopitiam Heritage Top Strip */}
      <div className="kopitiam-tile-strip h-2 w-full" />

      {/* Top Command Header */}
      <header className="sticky top-0 z-30 border-b border-[#2F1B10]/10 bg-[#F8F4EC]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          {/* Brand Lockup */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#1B4D2E] font-[family-name:var(--font-display)] text-lg font-extrabold text-[#E8B968] shadow-sm">
              南
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#2F1B10]">
                  KopiSpeak
                </h1>
                <span className="rounded-[6px] bg-[#C83E2B]/12 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-wider text-[#C83E2B] uppercase">
                  SG Kopitiam Studio
                </span>
              </div>
              <p className="text-xs font-medium text-[#6E5544]">
                From café-speak to kopitiam confidence in 60 seconds
              </p>
            </div>
          </div>

          {/* Segmented Mode Switcher (Concentric Outer 14px -> Inner 10px) */}
          <nav
            aria-label="KopiSpeak workspace modes"
            className="flex items-center gap-1 rounded-[14px] border border-[#2F1B10]/10 bg-[#EFE8DC] p-1"
          >
            <button
              type="button"
              onClick={() => setActiveTab("decode")}
              className={`pressable flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-bold sm:text-sm ${
                activeTab === "decode"
                  ? "bg-[#FFFDF9] text-[#1B4D2E] shadow-sm"
                  : "text-[#6E5544] hover:text-[#2F1B10]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Decode</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("uncle")}
              className={`pressable flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-bold sm:text-sm ${
                activeTab === "uncle"
                  ? "bg-[#C83E2B] text-[#FFFDF9] shadow-sm"
                  : "text-[#6E5544] hover:text-[#2F1B10]"
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Face Uncle</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("card")}
              className={`pressable flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-bold sm:text-sm ${
                activeTab === "card"
                  ? "bg-[#1B4D2E] text-[#FFFDF9] shadow-sm"
                  : "text-[#6E5544] hover:text-[#2F1B10]"
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Pocket Card</span>
            </button>
          </nav>

          {/* Right Status Pill */}
          <div className="hidden items-center gap-2 rounded-full border border-[#1B4D2E]/20 bg-[#FFFDF9] px-3 py-1.5 text-[11px] font-bold text-[#1B4D2E] lg:flex">
            <span className="h-2 w-2 rounded-full bg-[#1B4D2E]" />
            <span>Gemini Audio &amp; Flash Ready</span>
          </div>
        </div>
      </header>

      {/* Main Professional Bento Dashboard */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {/* Top KPI / Telemetry Ribbon */}
        <section className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="bento-card flex flex-col justify-between p-4">
            <span className="text-[11px] font-bold tracking-wider text-[#6E5544] uppercase">
              Active Order
            </span>
            <p className="mt-1 truncate font-[family-name:var(--font-display)] text-base font-extrabold text-[#2F1B10]">
              {activeOrder.canonicalOrder}
            </p>
          </div>

          <div className="bento-card flex flex-col justify-between p-4">
            <span className="text-[11px] font-bold tracking-wider text-[#6E5544] uppercase">
              Grammar Engine
            </span>
            <div className="mt-1 flex items-center gap-1.5">
              {activeOrder.isValid ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#1B4D2E]" />
                  <span className="font-[family-name:var(--font-mono)] text-xs font-extrabold text-[#1B4D2E]">
                    VERIFIED ✓
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-[#C83E2B]" />
                  <span className="font-[family-name:var(--font-mono)] text-xs font-extrabold text-[#C83E2B]">
                    CONFLICT CAUGHT
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="bento-card flex flex-col justify-between p-4">
            <span className="text-[11px] font-bold tracking-wider text-[#6E5544] uppercase">
              Uncle Best Score
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-lg font-extrabold text-[#2F1B10]">
                {bestScore !== null ? `${bestScore}%` : "—"}
              </span>
              <span className="text-[11px] font-medium text-[#6E5544]">
                {roundsPlayed > 0 ? `${roundsPlayed} round${roundsPlayed > 1 ? "s" : ""}` : "Not tested yet"}
              </span>
            </div>
          </div>

          <div className="bento-card flex flex-col justify-between p-4">
            <span className="text-[11px] font-bold tracking-wider text-[#6E5544] uppercase">
              Vessel &amp; Temp
            </span>
            <p className="mt-1 text-xs font-bold text-[#2F1B10]">
              {activeOrder.spec.serving === "dabao" ? "🛍️ Red-String Dabao" : "☕ Porcelain Cup"} ·{" "}
              {activeOrder.spec.temperature === "peng"
                ? "Iced"
                : activeOrder.spec.temperature === "pua_sio"
                  ? "Lukewarm"
                  : "Hot"}
            </p>
          </div>
        </section>

        {/* 2-Column Asymmetric Bento Grid (Main Workspace + Persistent Dimensional Spec Rail) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Primary Workspace (8 cols) */}
          <div className="animate-panel-enter lg:col-span-8" key={activeTab}>
            {activeTab === "decode" && (
              <DecodePanel
                activeOrder={activeOrder}
                onOrderChange={setActiveOrder}
                onPracticeWithUncle={() => setActiveTab("uncle")}
                onOpenPocketCard={() => setActiveTab("card")}
              />
            )}

            {activeTab === "uncle" && (
              <UncleRoleplay
                targetOrder={activeOrder}
                onScoreRecorded={(score) => {
                  setRoundsPlayed((r) => r + 1);
                  setBestScore((prev) => (prev === null ? score : Math.max(prev, score)));
                }}
              />
            )}

            {activeTab === "card" && (
              <OrderCard
                order={activeOrder}
                onPracticeWithUncle={() => setActiveTab("uncle")}
              />
            )}
          </div>

          {/* Right Persistent Dimensional Cup Spec & Live Controls Rail (4 cols) */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="bento-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#1B4D2E]" />
                  <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold tracking-wider text-[#6E5544] uppercase">
                    Live Cup Blueprint
                  </span>
                </div>
                <span className="rounded-[6px] bg-[#1B4D2E]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#1B4D2E]">
                  SG-SPEC
                </span>
              </div>

              {/* Blueprint Grid Container (Concentric Inner 14px) */}
              <div className="spec-grid rounded-[14px] border border-[#2F1B10]/10 bg-[#FAF6EE] p-4">
                <KopiCupSVG layers={activeOrder.cupLayers} size="md" showSpecs />
              </div>

              {/* Order Readout + Speak Button */}
              <div className="mt-3 flex items-center justify-between gap-2 rounded-[14px] bg-[#F2EBE0] px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-[family-name:var(--font-display)] text-sm font-extrabold text-[#2F1B10]">
                    {activeOrder.canonicalOrder}
                  </div>
                  <div className="truncate font-[family-name:var(--font-mono)] text-[11px] text-[#6E5544]">
                    /{activeOrder.phoneticGuide}/
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakOrder(activeOrder.canonicalOrder)}
                  title="Hear pronunciation"
                  className="pressable flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#1B4D2E] text-[#FFFDF9] hover:bg-[#24683E]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              {/* Live Tactile Modifiers */}
              <div className="mt-3.5 space-y-2.5">
                <div>
                  <span className="mb-1 block text-[10px] font-bold tracking-wider text-[#6E5544] uppercase">
                    Milk Style
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 rounded-[12px] bg-[#F2EBE0] p-1">
                    {(
                      [
                        { id: "condensed", label: "Kopi (Cond.)" },
                        { id: "evaporated", label: "C (Evap.)" },
                        { id: "none", label: "O (Black)" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSpec({ milk: opt.id })}
                        className={`pressable rounded-[8px] px-2 py-1.5 text-[11px] font-bold ${
                          activeOrder.spec.milk === opt.id
                            ? "bg-[#FFFDF9] text-[#1B4D2E] shadow-xs"
                            : "text-[#6E5544] hover:text-[#2F1B10]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="mb-1 block text-[10px] font-bold tracking-wider text-[#6E5544] uppercase">
                      Serving
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-[12px] bg-[#F2EBE0] p-1">
                      <button
                        type="button"
                        onClick={() => updateSpec({ serving: "here" })}
                        className={`pressable rounded-[8px] py-1.5 text-[11px] font-bold ${
                          activeOrder.spec.serving === "here"
                            ? "bg-[#FFFDF9] text-[#1B4D2E] shadow-xs"
                            : "text-[#6E5544]"
                        }`}
                      >
                        Here
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSpec({ serving: "dabao" })}
                        className={`pressable rounded-[8px] py-1.5 text-[11px] font-bold ${
                          activeOrder.spec.serving === "dabao"
                            ? "bg-[#C83E2B] text-[#FFFDF9] shadow-xs"
                            : "text-[#6E5544]"
                        }`}
                      >
                        Dabao
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="mb-1 block text-[10px] font-bold tracking-wider text-[#6E5544] uppercase">
                      Temp
                    </span>
                    <div className="grid grid-cols-2 gap-1 rounded-[12px] bg-[#F2EBE0] p-1">
                      <button
                        type="button"
                        onClick={() => updateSpec({ temperature: "hot" })}
                        className={`pressable rounded-[8px] py-1.5 text-[11px] font-bold ${
                          activeOrder.spec.temperature === "hot"
                            ? "bg-[#FFFDF9] text-[#2F1B10] shadow-xs"
                            : "text-[#6E5544]"
                        }`}
                      >
                        Hot
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSpec({ temperature: "peng" })}
                        className={`pressable rounded-[8px] py-1.5 text-[11px] font-bold ${
                          activeOrder.spec.temperature === "peng"
                            ? "bg-[#1B4D2E] text-[#FFFDF9] shadow-xs"
                            : "text-[#6E5544]"
                        }`}
                      >
                        Peng
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Technical Merit Badge Card */}
            <div className="bento-card p-4">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#1B4D2E]/10 text-[#1B4D2E]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-[#2F1B10]">
                    Deterministic Kopi Grammar
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#6E5544]">
                    Every Gemini output is cross-checked by{" "}
                    <code className="rounded bg-[#F2EBE0] px-1 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#2F1B10]">
                      kopiGrammar.ts
                    </code>{" "}
                    to catch impossible orders like <em>Kopi O + Milk</em> or <em>Kopi Kosong</em>.
                  </p>
                </div>
              </div>
              {bestScore !== null && bestScore >= 85 && (
                <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-[#E8B968]/25 px-3 py-2 text-[11px] font-bold text-[#2F1B10]">
                  <Award className="h-4 w-4 text-[#1B4D2E]" />
                  <span>Certified Kopitiam Regular ({bestScore}%)</span>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
