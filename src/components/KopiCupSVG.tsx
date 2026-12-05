"use client";

import React from "react";
import type { CupLayerVisuals } from "@/lib/kopiGrammar";

interface KopiCupSVGProps {
  layers: CupLayerVisuals;
  size?: "sm" | "md" | "lg";
  showSpecs?: boolean;
  className?: string;
}

export function KopiCupSVG({
  layers,
  size = "md",
  showSpecs = false,
  className = "",
}: KopiCupSVGProps) {
  const dimensions =
    size === "sm"
      ? "w-28 h-28"
      : size === "lg"
        ? "w-52 h-52"
        : "w-44 h-44";

  const milkHeight = Math.round((layers.milkFillPct / 100) * 92);
  const baseHeight = Math.round((layers.baseFillPct / 100) * 92);
  const waterHeight = Math.round((layers.waterFillPct / 100) * 92);

  const renderSvg = () => {
    if (layers.vessel === "dabao") {
      const bagBottom = 178;
      const bagMaxH = 92;
      const mH = Math.min(bagMaxH, milkHeight);
      const bH = Math.min(bagMaxH - mH, baseHeight);
      const wH = Math.min(bagMaxH - mH - bH, waterHeight);

      const milkY = bagBottom - mH;
      const baseY = milkY - bH;
      const waterY = baseY - wH;

      return (
        <svg
          viewBox="0 0 200 210"
          className={`${dimensions} drop-shadow-sm`}
          role="img"
          aria-label={`Dabao takeaway bag: ${layers.summaryLabel}`}
        >
          <defs>
            <clipPath id="dabaoBagClip">
              <path d="M58 74 L142 74 L152 162 Q152 182 132 184 L68 184 Q48 182 48 162 Z" />
            </clipPath>
          </defs>

          {/* Red raffia carrying loop */}
          <path
            d="M84 56 C70 16, 130 16, 116 56"
            fill="none"
            stroke="#C83E2B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M88 56 C82 26, 118 26, 112 56"
            fill="none"
            stroke="#E25845"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Green & White Kopitiam Straw */}
          <path d="M124 22 L114 78" stroke="#1B4D2E" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M124 22 L114 78"
            stroke="#FAF6EE"
            strokeWidth="2"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />

          {/* Translucent plastic bag upper gathers */}
          <path
            d="M80 56 L120 56 L142 74 L58 74 Z"
            fill="#FFFFFF"
            fillOpacity="0.68"
            stroke="#2F1B10"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Bag body background */}
          <path
            d="M58 74 L142 74 L152 162 Q152 182 132 184 L68 184 Q48 182 48 162 Z"
            fill="#FFFDF9"
            fillOpacity="0.78"
          />

          {/* Clipped Liquid Layers inside Dabao Bag */}
          <g clipPath="url(#dabaoBagClip)">
            {wH > 0 && (
              <rect
                x="44"
                y={waterY}
                width="112"
                height={wH + 2}
                fill={layers.baseColor}
                fillOpacity="0.42"
                className="transition-all duration-500 ease-out"
              />
            )}
            <rect
              x="44"
              y={baseY}
              width="112"
              height={bH + 2}
              fill={layers.baseColor}
              className="transition-all duration-500 ease-out"
            />
            {mH > 0 && (
              <rect
                x="44"
                y={milkY}
                width="112"
                height={mH + 8}
                fill={layers.milkColor}
                className="transition-all duration-500 ease-out"
              />
            )}
            {layers.hasIce && (
              <g className="transition-opacity duration-500">
                <rect
                  x="64"
                  y={Math.max(82, baseY - 4)}
                  width="20"
                  height="18"
                  rx="4"
                  transform={`rotate(-12 74 ${Math.max(91, baseY + 5)})`}
                  fill="#FFFFFF"
                  fillOpacity="0.8"
                  stroke="#D6EEF8"
                  strokeWidth="1.5"
                />
                <rect
                  x="92"
                  y={Math.max(86, baseY)}
                  width="22"
                  height="19"
                  rx="4"
                  transform={`rotate(10 103 ${Math.max(95, baseY + 9)})`}
                  fill="#FFFFFF"
                  fillOpacity="0.74"
                  stroke="#D6EEF8"
                  strokeWidth="1.5"
                />
                <rect
                  x="116"
                  y={Math.max(80, baseY - 6)}
                  width="18"
                  height="17"
                  rx="4"
                  transform={`rotate(-8 125 ${Math.max(88, baseY + 2)})`}
                  fill="#FFFFFF"
                  fillOpacity="0.78"
                  stroke="#D6EEF8"
                  strokeWidth="1.5"
                />
              </g>
            )}
          </g>

          {/* Bag outline + crinkle highlight */}
          <path
            d="M58 74 L142 74 L152 162 Q152 182 132 184 L68 184 Q48 182 48 162 Z"
            fill="none"
            stroke="#2F1B10"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M62 88 L56 156"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Red string knot */}
          <rect x="76" y="53" width="48" height="8" rx="4" fill="#C83E2B" />
          <path
            d="M122 57 L138 66 M122 57 L136 51"
            stroke="#C83E2B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    const cupBottom = 152;
    const cupMaxH = 82;
    const mH = Math.min(cupMaxH, Math.round((layers.milkFillPct / 100) * cupMaxH));
    const bH = Math.min(cupMaxH - mH, Math.round((layers.baseFillPct / 100) * cupMaxH));
    const wH = Math.min(cupMaxH - mH - bH, Math.round((layers.waterFillPct / 100) * cupMaxH));

    const milkY = cupBottom - mH;
    const baseY = milkY - bH;
    const waterY = baseY - wH;

    return (
      <svg
        viewBox="0 0 210 200"
        className={`${dimensions} drop-shadow-sm`}
        role="img"
        aria-label={`Kopitiam porcelain cup: ${layers.summaryLabel}`}
      >
        <defs>
          <clipPath id="kopiCupClip">
            <path d="M52 68 L148 68 L138 142 Q135 156 100 156 Q65 156 62 142 Z" />
          </clipPath>
        </defs>

        {layers.hasSteam && (
          <g>
            <path
              d="M78 52 Q72 38 80 26"
              fill="none"
              stroke="#6E5544"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="animate-kopi-steam"
            />
            <path
              d="M100 48 Q106 34 98 20"
              fill="none"
              stroke="#6E5544"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="animate-kopi-steam-delay"
            />
            <path
              d="M122 52 Q116 38 124 26"
              fill="none"
              stroke="#6E5544"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="animate-kopi-steam"
            />
          </g>
        )}

        {/* Porcelain Saucer */}
        <ellipse
          cx="100"
          cy="168"
          rx="68"
          ry="13.5"
          fill="#FFFDF9"
          stroke="#2F1B10"
          strokeWidth="2.6"
        />
        <ellipse
          cx="100"
          cy="166"
          rx="52"
          ry="7.5"
          fill="none"
          stroke="#1B4D2E"
          strokeWidth="2.2"
        />

        {/* Cup Handle */}
        <path
          d="M145 84 C174 84, 174 130, 141 130"
          fill="none"
          stroke="#FFFDF9"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M145 84 C174 84, 174 130, 141 130"
          fill="none"
          stroke="#2F1B10"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M146 93 C162 93, 162 121, 143 121"
          fill="none"
          stroke="#2F1B10"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Cup Base Fill */}
        <path
          d="M48 66 L152 66 L140 144 Q136 160 100 160 Q64 160 60 144 Z"
          fill="#FFFDF9"
        />

        {/* Liquid Cross-Section */}
        <g clipPath="url(#kopiCupClip)">
          <rect x="48" y="66" width="104" height="94" fill="#F4EDE0" />
          {wH > 0 && (
            <rect
              x="48"
              y={waterY}
              width="104"
              height={wH + 2}
              fill={layers.baseColor}
              fillOpacity="0.42"
              className="transition-all duration-500 ease-out"
            />
          )}
          <rect
            x="48"
            y={baseY}
            width="104"
            height={bH + 2}
            fill={layers.baseColor}
            className="transition-all duration-500 ease-out"
          />
          {mH > 0 && (
            <rect
              x="48"
              y={milkY}
              width="104"
              height={mH + 6}
              fill={layers.milkColor}
              className="transition-all duration-500 ease-out"
            />
          )}
          {layers.hasIce && (
            <g>
              <rect
                x="64"
                y={Math.max(74, baseY - 2)}
                width="18"
                height="16"
                rx="3"
                transform={`rotate(-10 73 ${Math.max(82, baseY + 6)})`}
                fill="#FFFFFF"
                fillOpacity="0.82"
                stroke="#D6EEF8"
                strokeWidth="1.5"
              />
              <rect
                x="92"
                y={Math.max(78, baseY + 2)}
                width="19"
                height="17"
                rx="3"
                transform={`rotate(12 101 ${Math.max(86, baseY + 10)})`}
                fill="#FFFFFF"
                fillOpacity="0.78"
                stroke="#D6EEF8"
                strokeWidth="1.5"
              />
              <rect
                x="116"
                y={Math.max(74, baseY - 3)}
                width="17"
                height="15"
                rx="3"
                transform={`rotate(-6 124 ${Math.max(81, baseY + 4)})`}
                fill="#FFFFFF"
                fillOpacity="0.8"
                stroke="#D6EEF8"
                strokeWidth="1.5"
              />
            </g>
          )}
        </g>

        {/* Classic White Porcelain Kopitiam Spoon */}
        <g>
          <path
            d="M126 38 L112 72"
            stroke="#FFFDF9"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M126 38 L112 72"
            stroke="#2F1B10"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M124 41 L113 68"
            stroke="#FFFDF9"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </g>

        {/* Traditional Nanyang Green Rim Bands */}
        <path d="M49 71 L151 71" stroke="#1B4D2E" strokeWidth="4.8" strokeLinecap="round" />
        <path d="M51 79 L149 79" stroke="#1B4D2E" strokeWidth="1.8" strokeDasharray="5 4" />

        {/* Delicate Green Nanyang Floral Porcelain Motif */}
        <g opacity="0.72" fill="none" stroke="#1B4D2E" strokeWidth="1.45" strokeLinecap="round">
          <circle cx="100" cy="115" r="4.5" fill="#1B4D2E" fillOpacity="0.22" />
          <path d="M95 115 C87 108, 79 111, 74 117 C81 122, 89 122, 95 115 Z" />
          <path d="M105 115 C113 108, 121 111, 126 117 C119 122, 111 122, 105 115 Z" />
          <path d="M100 110 C97 103, 103 103, 100 110" />
          <path d="M84 122 Q100 131 116 122" />
          {/* Matching porcelain floral accents on saucer */}
          <path d="M58 167 Q68 163 76 168" strokeWidth="1.3" />
          <path d="M124 168 Q132 163 142 167" strokeWidth="1.3" />
        </g>

        {/* Cup Outline */}
        <path
          d="M48 66 L152 66 L140 144 Q136 160 100 160 Q64 160 60 144 Z"
          fill="none"
          stroke="#2F1B10"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M60 88 L66 138"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
    );
  };

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {renderSvg()}

      {/* Dimensional Spec Sheet Readout (inspired by technical accessory drawings) */}
      {showSpecs ? (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 font-[family-name:var(--font-mono)] text-xs text-white/75">
          <span>
            Brew <strong className="tabular-nums text-white">{layers.baseFillPct}%</strong>
          </span>
          <span className="text-white/25">·</span>
          <span>
            {layers.milkType === "none" ? "Milk" : layers.milkType === "evaporated" ? "Evap" : "Cond"}{" "}
            <strong className="tabular-nums text-[#00C875]">{layers.milkFillPct}%</strong>
          </span>
          <span className="text-white/25">·</span>
          <span>
            Water <strong className="tabular-nums text-[#FF4D3D]">{layers.waterFillPct}%</strong>
          </span>
          <span className="text-white/25">·</span>
          <span>
            <strong className="text-[#E8B968]">
              {layers.sweetnessDots === 0
                ? "Kosong"
                : layers.sweetnessDots === 1
                  ? "Siew Dai"
                  : layers.sweetnessDots === 2
                    ? "Normal"
                    : "Gah Dai"}
            </strong>
          </span>
        </div>
      ) : (
        <span className="mt-2 text-xs font-medium text-white/70">
          {layers.summaryLabel}
        </span>
      )}
    </div>
  );
}
