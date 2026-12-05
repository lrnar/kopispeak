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
    <section className="liquid-glass overflow-hidden rounded-[26px]">
      <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
        <span className="font-[family-name:var(--font-mono)] text-xs font-bold tracking-widest text-[#00C875] uppercase">
          Pocket Stall Card
        </span>
        <span
          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
            order.spec.serving === "dabao"
              ? "bg-[#FF4D3D] text-white"
              : "bg-[#00C875] text-[#040806]"
          }`}
        >
          {order.spec.serving === "dabao" ? "Takeaway · Dabao" : "Drink Here"}
        </span>
      </div>

      <div className="flex flex-col items-center px-6 py-10 text-center">
        <KopiCupSVG layers={order.cupLayers} size="lg" />

        <h2 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          {order.canonicalOrder.toUpperCase()}
        </h2>

        <p className="mt-2 font-[family-name:var(--font-mono)] text-base font-bold text-[#00C875]">
          /{order.phoneticGuide}/
        </p>

        <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => speakAloud(order.canonicalOrder)}
            className="pressable flex flex-1 items-center justify-center gap-2 rounded-full bg-[#00C875] px-5 py-3.5 text-sm font-bold text-[#040806] shadow-lg shadow-[#00C875]/35 hover:bg-[#19E68C]"
          >
            <Volume2 className="h-4 w-4" />
            Tap to Play Aloud
          </button>
          <button
            type="button"
            onClick={onPracticeWithUncle}
            className="pressable flex items-center justify-center gap-2 rounded-full bg-[#FF4D3D] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF4D3D]/35 hover:bg-[#ff6254]"
          >
            <Mic className="h-4 w-4" />
            Face Uncle
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 px-6 py-3.5 text-xs text-white/70">
        <span>Show this card at any Singapore kopitiam stall.</span>
        {order.isValid && (
          <span className="inline-flex items-center gap-1 font-bold text-[#00C875]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Verified
          </span>
        )}
      </div>
    </section>
  );
}
