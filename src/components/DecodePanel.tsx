"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  AlertTriangle,
  Mic,
  Volume2,
  CreditCard,
  Loader2,
  ArrowUp,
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
  initialNote?: string;
  onOrderChange: (order: ValidatedKopiOrder) => void;
  onPracticeWithUncle: () => void;
  onOpenPocketCard: () => void;
}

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
  initialNote = "",
  onOrderChange,
  onPracticeWithUncle,
  onOpenPocketCard,
}: DecodePanelProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cafeBridgeNote, setCafeBridgeNote] = useState<string>(initialNote);
  const [inputConflicts, setInputConflicts] = useState<GrammarConflict[]>([]);
  const [signboardResult, setSignboardResult] = useState<{
    stallName: string;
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
      if (!res.ok) throw new Error(data.error || "Could not decode your order.");

      onOrderChange(data.validated);
      setCafeBridgeNote(data.cafeBridgeNote || "");
      setInputConflicts(data.inputConflicts || []);
      setInput("");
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
          const s = String(reader.result || "");
          const idx = s.indexOf(",");
          resolve(idx >= 0 ? s.slice(idx + 1) : s);
        };
        reader.onerror = () => reject(new Error("Could not read image."));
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
      if (!res.ok) throw new Error(data.error || "Could not read signboard.");

      setSignboardResult({
        stallName: data.stallName,
        items: data.items || [],
      });
      if (data.items?.[0]?.validated) {
        onOrderChange(data.items[0].validated);
        setCafeBridgeNote(data.items[0].shortNote || "");
        setInputConflicts([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to scan signboard.");
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const allConflicts = [...inputConflicts, ...activeOrder.conflicts];

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div>
        {/* Punchy Editorial Order Headline */}
        <h2 className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-[-0.025em] text-white sm:text-5xl">
          {activeOrder.canonicalOrder}
        </h2>

        {/* Inline Phonetic + Emerald Audio Pill */}
        <div className="mt-3 flex items-center gap-3">
          <span className="font-[family-name:var(--font-mono)] text-sm text-[#00C875]">
            /{activeOrder.phoneticGuide}/
          </span>
          <button
            type="button"
            onClick={() => speakOrder(activeOrder.canonicalOrder)}
            className="pressable inline-flex items-center gap-1.5 rounded-full border border-[#00C875]/40 bg-[#00C875]/15 px-3 py-1 text-xs font-bold text-[#00C875] hover:bg-[#00C875] hover:text-[#040806]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Listen</span>
          </button>
        </div>

        {/* Unboxed Kopitiam Swap Insight */}
        {cafeBridgeNote && (
          <p className="mt-5 max-w-prose text-sm leading-relaxed text-white/85">
            {cafeBridgeNote}
          </p>
        )}

        {/* Conflicts (Complementary Vermilion) */}
        {allConflicts.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-white/15 pt-4">
            {allConflicts.map((conflict, idx) => (
              <div key={`${conflict.code}-${idx}`} className="flex items-start gap-2 text-xs text-[#FF4D3D]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <span className="font-bold">{conflict.label}: </span>
                  <span className="text-white/90">{conflict.uncleQuip}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Signboard Vision Items */}
        {signboardResult && (
          <div className="mt-5 border-t border-white/15 pt-4">
            <div className="mb-2 text-xs font-bold text-[#00C875]">
              {signboardResult.stallName}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {signboardResult.items.map((item, idx) => (
                <button
                  key={`${item.menuName}-${idx}`}
                  type="button"
                  onClick={() => {
                    onOrderChange(item.validated);
                    setCafeBridgeNote(item.shortNote);
                  }}
                  className={`pressable rounded-full px-3 py-1 text-xs font-bold ${
                    activeOrder.canonicalOrder === item.validated.canonicalOrder
                      ? "bg-[#00C875] text-[#040806]"
                      : "border border-white/15 bg-white/10 text-white hover:border-[#00C875]"
                  }`}
                >
                  {item.menuName}
                  {item.price ? ` · ${item.price}` : ""}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Clean Hairline Etymology Rows */}
        <div className="mt-6 divide-y divide-white/10 border-t border-b border-white/10">
          {activeOrder.etymology.map((chip) => (
            <div
              key={chip.token}
              className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-bold text-white">{chip.token}</span>
                <span className="text-xs text-white/70">{chip.meaning}</span>
              </div>
              <span className="shrink-0 font-[family-name:var(--font-mono)] text-[11px] font-semibold text-[#00C875]">
                {chip.origin}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Complementary Actions + Inline Liquid-Glass Input */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPracticeWithUncle}
            className="pressable inline-flex items-center gap-2 rounded-full bg-[#FF4D3D] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#FF4D3D]/35 hover:bg-[#ff6254]"
          >
            <Mic className="h-4 w-4" />
            <span>Practice with Uncle</span>
          </button>
          <button
            type="button"
            onClick={onOpenPocketCard}
            className="pressable inline-flex items-center gap-2 rounded-full border border-[#00C875]/45 bg-[#00C875]/15 px-4 py-2.5 text-sm font-bold text-[#00C875] hover:bg-[#00C875] hover:text-[#040806]"
          >
            <CreditCard className="h-4 w-4" />
            <span>Pocket Card</span>
          </button>
        </div>

        <div className="liquid-pill flex items-center gap-2 rounded-full p-1.5 pl-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleDecodeText();
            }}
            placeholder='Decode another drink (e.g. "Hot Americano, no sugar")...'
            className="flex-1 bg-transparent py-1.5 text-xs font-medium text-white placeholder:text-white/50 focus:outline-none sm:text-sm"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            title="Snap signboard"
            className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-[#FF4D3D]"
          >
            <Camera className="h-4 w-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleSignboardUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => handleDecodeText()}
            aria-label="Decode order"
            className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00C875] text-[#040806] hover:bg-[#19E68C] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUp className="h-3.5 w-3.5 stroke-[2.5]" />}
          </button>
        </div>

        {error && <p className="text-xs font-semibold text-[#FF4D3D]">{error}</p>}
      </div>
    </div>
  );
}
