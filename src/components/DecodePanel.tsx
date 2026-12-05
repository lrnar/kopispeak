"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  Mic,
  Sparkles,
  Volume2,
  CreditCard,
  Loader2,
  Coffee,
  ArrowRight,
} from "lucide-react";
import type { ValidatedKopiOrder, GrammarConflict } from "@/lib/kopiGrammar";

interface SignboardItem {
  menuName: string;
  price: string;
  shortNote: string;
  validated: ValidatedKopiOrder;
}

interface DecodePanelProps {
  activeOrder: ValidatedKopiOrder;
  onOrderChange: (order: ValidatedKopiOrder) => void;
  onPracticeWithUncle: () => void;
  onOpenPocketCard: () => void;
}

const DEMO_CHIPS = [
  "Iced oat latte, less sweet, takeaway",
  "Hot black Americano, no sugar, here",
  "Strong iced milk tea, extra sweet, dabao",
  "Half coffee half tea, lukewarm",
];

function speakOrder(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-SG";
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

export function DecodePanel({
  activeOrder,
  onOrderChange,
  onPracticeWithUncle,
  onOpenPocketCard,
}: DecodePanelProps) {
  const [input, setInput] = useState("Iced oat latte, less sweet, takeaway");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cafeBridgeNote, setCafeBridgeNote] = useState<string>(
    "No oat milk at the kopitiam lah — Carnation evaporated milk (C) is the closest silky, unsweetened swap!"
  );
  const [uncleGreeting, setUncleGreeting] = useState<string>(
    "Steady choice! Say it crisp and Uncle will pull it fast-fast."
  );
  const [inputConflicts, setInputConflicts] = useState<GrammarConflict[]>([]);
  const [signboardResult, setSignboardResult] = useState<{
    stallName: string;
    signboardSummary: string;
    items: SignboardItem[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleDecodeText(textToDecode?: string) {
    const query = (textToDecode ?? input).trim();
    if (!query) return;

    setLoading(true);
    setError(null);
    setSignboardResult(null);

    try {
      const res = await fetch("/api/decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: query }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not decode your order.");
      }

      onOrderChange(data.validated);
      setCafeBridgeNote(data.cafeBridgeNote || "");
      setUncleGreeting(data.uncleGreeting || "");
      setInputConflicts(data.inputConflicts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignboardUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const resStr = String(reader.result || "");
          const commaIdx = resStr.indexOf(",");
          resolve(commaIdx >= 0 ? resStr.slice(commaIdx + 1) : resStr);
        };
        reader.onerror = () => reject(new Error("Could not read image file."));
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          imageMimeType: file.type || "image/jpeg",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not read signboard photo.");
      }

      setSignboardResult({
        stallName: data.stallName,
        signboardSummary: data.signboardSummary,
        items: data.items || [],
      });
      if (data.items && data.items.length > 0) {
        onOrderChange(data.items[0].validated);
        setCafeBridgeNote(data.items[0].shortNote);
        setUncleGreeting(`Spotted on ${data.stallName}! Tap any drink below to inspect.`);
        setInputConflicts([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyse signboard.");
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const allConflicts = [...inputConflicts, ...activeOrder.conflicts];

  return (
    <div className="space-y-4">
      {/* Input Console Bento Card (Outer 24px -> Padding 16px -> Inner 12px/10px) */}
      <section className="bento-card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <label
              htmlFor="cafe-order-input"
              className="text-xs font-extrabold tracking-wider text-[#1B4D2E] uppercase"
            >
              Translate Café Order or Snap Signboard
            </label>
            <p className="text-xs text-[#6E5544]">
              Type what you&apos;d say at Starbucks, or upload any kopitiam menu board.
            </p>
          </div>
          <span className="rounded-[8px] bg-[#E8B968]/25 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#2F1B10]">
            GEMINI FLASH + VISION
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="cafe-order-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleDecodeText();
            }}
            placeholder='e.g. "Iced oat latte, less sweet, takeaway"'
            className="flex-1 rounded-[12px] border border-[#2F1B10]/15 bg-[#FAF6EE] px-4 py-3 text-sm font-medium text-[#2F1B10] placeholder:text-[#6E5544]/60 transition focus:border-[#1B4D2E] focus:bg-[#FFFDF9] focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDecodeText()}
              className="pressable flex flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#1B4D2E] px-5 py-3 text-sm font-bold text-[#FFFDF9] shadow-sm hover:bg-[#24683E] disabled:opacity-60 sm:flex-none"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#E8B968]" />
              )}
              Decode
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              title="Snap or upload a kopitiam drink signboard"
              className="pressable flex items-center justify-center gap-1.5 rounded-[12px] border border-[#2F1B10]/15 bg-[#E8B968]/35 px-4 py-3 text-sm font-bold text-[#2F1B10] hover:bg-[#E8B968]/55 disabled:opacity-60"
            >
              <Camera className="h-4 w-4" />
              <span className="hidden sm:inline">Snap Board</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleSignboardUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* 1-Click Quick Presets */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {DEMO_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={loading}
              onClick={() => {
                setInput(chip);
                handleDecodeText(chip);
              }}
              className="pressable rounded-[9px] border border-[#2F1B10]/12 bg-[#FAF6EE] px-2.5 py-1.5 text-xs font-semibold text-[#6E5544] hover:border-[#1B4D2E]/40 hover:bg-[#1B4D2E]/8 hover:text-[#1B4D2E]"
            >
              {chip}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-[12px] border border-[#C83E2B]/40 bg-[#C83E2B]/8 p-3 text-xs font-semibold text-[#C83E2B]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Signboard Vision Results */}
      {signboardResult && (
        <section className="bento-card animate-panel-enter p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-wider text-[#1B4D2E] uppercase">
                Signboard Scanned • Gemini Vision
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[#2F1B10]">
                {signboardResult.stallName}
              </h3>
            </div>
            <Coffee className="h-5 w-5 text-[#1B4D2E]" />
          </div>
          <p className="mb-3 text-xs text-[#6E5544]">{signboardResult.signboardSummary}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {signboardResult.items.map((item, idx) => {
              const isSelected = activeOrder.canonicalOrder === item.validated.canonicalOrder;
              return (
                <button
                  key={`${item.menuName}-${idx}`}
                  type="button"
                  onClick={() => {
                    onOrderChange(item.validated);
                    setCafeBridgeNote(item.shortNote);
                  }}
                  className={`pressable rounded-[12px] border p-3 text-left ${
                    isSelected
                      ? "border-[#1B4D2E] bg-[#1B4D2E]/8"
                      : "border-[#2F1B10]/10 bg-[#FAF6EE] hover:border-[#2F1B10]/25"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-sm font-extrabold text-[#2F1B10]">{item.menuName}</span>
                    {item.price && (
                      <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs font-bold text-[#C83E2B]">
                        {item.price}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[#6E5544]">{item.shortNote}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Decoded Order Output Bento Card */}
      <section className="bento-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold tracking-wider text-[#6E5544] uppercase">
            Validated Kopitiam Order
          </span>
          {activeOrder.isValid ? (
            <span className="stamp-verified inline-flex items-center gap-1 rounded-[8px] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Grammar Verified ✓
            </span>
          ) : (
            <span className="stamp-conflict inline-flex items-center gap-1 rounded-[8px] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase">
              <AlertTriangle className="h-3.5 w-3.5" />
              Conflict Caught
            </span>
          )}
        </div>

        <div className="mt-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#2F1B10] sm:text-4xl">
            {activeOrder.canonicalOrder.toUpperCase()}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-[9px] bg-[#F2EBE0] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#6E5544]">
              /{activeOrder.phoneticGuide}/
            </span>
            <button
              type="button"
              onClick={() => speakOrder(activeOrder.canonicalOrder)}
              className="pressable inline-flex items-center gap-1.5 rounded-[9px] border border-[#1B4D2E]/25 bg-[#1B4D2E]/8 px-3 py-1 text-xs font-bold text-[#1B4D2E] hover:bg-[#1B4D2E]/15"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Pronounce
            </button>
          </div>
        </div>

        {/* Café Bridge Note */}
        {cafeBridgeNote && (
          <div className="mt-4 rounded-[14px] border border-[#E8B968]/60 bg-[#E8B968]/15 px-4 py-3 text-xs leading-relaxed text-[#2F1B10]">
            <span className="font-extrabold text-[#1B4D2E]">Kopitiam Swap: </span>
            {cafeBridgeNote}
          </div>
        )}

        {/* Caught Grammar Conflicts */}
        {allConflicts.length > 0 && (
          <div className="mt-3 space-y-2">
            {allConflicts.map((conflict, idx) => (
              <div
                key={`${conflict.code}-${idx}`}
                className="rounded-[14px] border border-[#C83E2B]/40 bg-[#C83E2B]/8 p-3.5 text-xs text-[#2F1B10]"
              >
                <div className="font-extrabold text-[#C83E2B]">⚠️ {conflict.label}</div>
                <p className="mt-0.5 font-medium">{conflict.uncleQuip}</p>
              </div>
            ))}
          </div>
        )}

        {/* Etymology Breakdown Grid */}
        <div className="mt-5">
          <p className="mb-2 text-[11px] font-bold tracking-wider text-[#6E5544] uppercase">
            Lingo Breakdown (Hokkien · Malay · Cantonese)
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activeOrder.etymology.map((chip) => (
              <div
                key={chip.token}
                className="bento-inner flex items-start justify-between gap-2 px-3.5 py-2.5"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-[#2F1B10]">{chip.token}</span>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#6E5544]">
                      /{chip.phonetic}/
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#6E5544]">{chip.meaning}</p>
                </div>
                <span className="shrink-0 rounded-[6px] bg-[#1B4D2E]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#1B4D2E]">
                  {chip.origin}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Next-Step Action Bar */}
        <div className="mt-5 flex flex-col gap-2.5 border-t border-[#2F1B10]/10 pt-4 sm:flex-row">
          <button
            type="button"
            onClick={onPracticeWithUncle}
            className="pressable flex flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#C83E2B] px-5 py-3 text-sm font-bold text-[#FFFDF9] shadow-sm hover:bg-[#b53524]"
          >
            <Mic className="h-4 w-4" />
            <span>Practice Live with Kopi Uncle</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenPocketCard}
            className="pressable flex items-center justify-center gap-2 rounded-[12px] border border-[#2F1B10]/15 bg-[#FAF6EE] px-4 py-3 text-sm font-bold text-[#2F1B10] hover:bg-[#F2EBE0]"
          >
            <CreditCard className="h-4 w-4 text-[#1B4D2E]" />
            <span>Pocket Card</span>
          </button>
        </div>

        {uncleGreeting && (
          <p className="mt-3 text-[11px] italic text-[#6E5544]">
            Uncle&apos;s note: &ldquo;{uncleGreeting}&rdquo;
          </p>
        )}
      </section>
    </div>
  );
}
