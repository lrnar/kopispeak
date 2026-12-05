"use client";

import React from "react";
import { Volume2, CheckCircle2, Mic } from "lucide-react";
import { KopiCupSVG } from "./KopiCupSVG";
import type { ValidatedKopiOrder } from "@/lib/kopiGrammar";

interface OrderCardProps {
  order: ValidatedKopiOrder;
  onPracticeWithUncle: () => void;
}

function speakAloud(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-SG";
  utterance.rate = 0.88;
  window.speechSynthesis.speak(utterance);
}

export function OrderCard({ order, onPracticeWithUncle }: OrderCardProps) {
  return (
    <section className="overflow-hidden rounded-[24px] border border-[#1B4D2E] bg-[#1B4D2E] text-[#FAF6EE] shadow-lg">
      {/* Top Stall Signboard Header */}
      <div className="flex items-center justify-between border-b border-[#FAF6EE]/15 bg-[#143B23] px-5 py-3.5">
        <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold tracking-widest text-[#E8B968] uppercase">
          KOPISPEAK • POCKET STALL CARD
        </span>
        <span className="rounded-[8px] bg-[#FAF6EE]/12 px-2.5 py-1 text-[11px] font-bold uppercase">
          {order.spec.serving === "dabao" ? "🛍️ Takeaway / Dabao" : "☕ Drink Here"}
        </span>
      </div>

      {/* High-Contrast Counter Flashcard */}
      <div className="flex flex-col items-center px-6 py-8 text-center">
        <div className="rounded-[18px] bg-[#FAF6EE] p-4 shadow-md">
          <KopiCupSVG layers={order.cupLayers} size="md" />
        </div>

        <h2 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#FAF6EE] sm:text-5xl">
          {order.canonicalOrder.toUpperCase()}
        </h2>

        <p className="mt-2 rounded-[10px] bg-[#FAF6EE]/12 px-4 py-1.5 font-[family-name:var(--font-mono)] text-sm font-bold text-[#E8B968]">
          /{order.phoneticGuide}/
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {order.etymology.map((chip) => (
            <span
              key={chip.token}
              className="rounded-[9px] border border-[#FAF6EE]/20 bg-[#FAF6EE]/10 px-3 py-1 text-xs font-semibold"
            >
              {chip.token} = {chip.meaning}
            </span>
          ))}
        </div>

        <div className="mt-7 flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => speakAloud(order.canonicalOrder)}
            className="pressable flex flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#E8B968] px-5 py-3.5 text-sm font-extrabold text-[#2F1B10] shadow-sm hover:bg-[#e1ae52]"
          >
            <Volume2 className="h-5 w-5" />
            Tap to Play Aloud
          </button>
          <button
            type="button"
            onClick={onPracticeWithUncle}
            className="pressable flex items-center justify-center gap-2 rounded-[12px] bg-[#C83E2B] px-5 py-3.5 text-sm font-extrabold text-[#FFFDF9] shadow-sm hover:bg-[#b53524]"
          >
            <Mic className="h-5 w-5" />
            Face Uncle
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between bg-[#143B23] px-5 py-3 text-[11px] font-medium text-[#FAF6EE]/80">
        <span>Show this card across any Singapore kopitiam counter.</span>
        {order.isValid && (
          <span className="inline-flex items-center gap-1 font-bold text-[#E8B968]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Verified
          </span>
        )}
      </div>
    </section>
  );
}
