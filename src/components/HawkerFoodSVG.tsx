"use client";

import React from "react";
import type { HawkerVessel } from "@/lib/gemini";

interface HawkerFoodSVGProps {
  vessel: HawkerVessel;
  serving: "here" | "dabao";
  takeawayLabel?: string;
  isHot: boolean;
  spiceIndex: number; // 0..3
  colors: {
    baseColor: string;
    sauceColor: string;
    garnishColor: string;
  };
  dishName: string;
}

export function HawkerFoodSVG({
  vessel,
  serving,
  takeawayLabel = "Dabao",
  isHot,
  spiceIndex,
  colors,
  dishName,
}: HawkerFoodSVGProps) {
  const base = colors.baseColor || "#F2D29B";
  const sauce = colors.sauceColor || "#C83E2B";
  const garnish = colors.garnishColor || "#00C875";

  // 1. Iconic Singapore Folded Brown Wax Hawker Dabao Packet + Red Rubber Band
  if (serving === "dabao" && vessel !== "tall_glass") {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 210 190"
          className="h-44 w-44 drop-shadow-md"
          role="img"
          aria-label={`${dishName} takeaway hawker packet`}
        >
          {isHot && (
            <g>
              <path
                d="M84 44 Q78 30 86 18"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.6"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="animate-kopi-steam"
              />
              <path
                d="M116 42 Q122 28 114 16"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.6"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="animate-kopi-steam-delay"
              />
            </g>
          )}

          {/* Soft shadow */}
          <ellipse cx="105" cy="166" rx="68" ry="12" fill="#000000" fillOpacity="0.35" />

          {/* Folded Brown Wax Paper Pyramid Packet */}
          <path
            d="M44 138 L86 58 Q105 46 124 58 L166 138 Q170 154 150 158 L60 158 Q40 154 44 138 Z"
            fill="#C99A6B"
            stroke="#2B1A0E"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Paper fold flaps */}
          <path
            d="M62 156 L105 92 L148 156"
            fill="#BA8959"
            stroke="#2B1A0E"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M84 62 L105 92 L126 62"
            fill="#D8AD80"
            stroke="#2B1A0E"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Iconic Bright Red Hawker Rubber Band */}
          <path
            d="M62 114 Q105 124 148 114"
            fill="none"
            stroke="#FF4D3D"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M66 120 Q105 130 144 120"
            fill="none"
            stroke="#D92D20"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Dish Color Peek Tag */}
          <circle cx="105" cy="138" r="9" fill={sauce} stroke="#FFF" strokeWidth="1.5" />
        </svg>
        <span className="mt-1 text-xs font-medium text-white/70">
          Hawker Packet · {takeawayLabel}
        </span>
      </div>
    );
  }

  // 2. Specialty Hawker Drink / Dessert Glass (Sugarcane, Bandung, Chendol, Barley)
  if (vessel === "tall_glass") {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 200 200"
          className="h-44 w-44 drop-shadow-md"
          role="img"
          aria-label={dishName}
        >
          <defs>
            <clipPath id="tallGlassClip">
              <path d="M64 48 L136 48 L126 164 Q124 174 100 174 Q76 174 74 164 Z" />
            </clipPath>
          </defs>

          {/* Straw */}
          <path d="M118 20 L106 90" stroke="#00C875" strokeWidth="6" strokeLinecap="round" />

          {/* Glass Body */}
          <path
            d="M62 46 L138 46 L128 166 Q125 176 100 176 Q75 176 72 166 Z"
            fill="#FFFFFF"
            fillOpacity="0.18"
          />

          <g clipPath="url(#tallGlassClip)">
            <rect
              x="58"
              y="66"
              width="84"
              height="112"
              fill={base}
              className="transition-all duration-300"
            />
            <rect
              x="58"
              y="142"
              width="84"
              height="38"
              fill={sauce}
              fillOpacity="0.85"
              className="transition-all duration-300"
            />
            {/* Ice cubes */}
            {!isHot && (
              <g>
                <rect x="74" y="74" width="18" height="16" rx="4" fill="#FFF" fillOpacity="0.75" />
                <rect x="102" y="80" width="18" height="16" rx="4" fill="#FFF" fillOpacity="0.7" />
              </g>
            )}
          </g>

          <path
            d="M62 46 L138 46 L128 166 Q125 176 100 176 Q75 176 72 166 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.7"
            strokeWidth="2.5"
          />
        </svg>
        <span className="mt-1 text-xs font-medium text-white/70">
          {serving === "dabao" ? "Takeaway Cup" : "Kopitiam Glass"}
        </span>
      </div>
    );
  }

  // 3. Rooster / Hawker Noodle & Soup Bowl + Chopsticks
  if (vessel === "rooster_bowl") {
    return (
      <div className="relative flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 220 195"
          className="h-44 w-44 drop-shadow-md"
          role="img"
          aria-label={dishName}
        >
          {isHot && (
            <g>
              <path
                d="M82 48 Q76 34 84 22"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.6"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="animate-kopi-steam"
              />
              <path
                d="M112 44 Q118 30 110 18"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.6"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="animate-kopi-steam-delay"
              />
            </g>
          )}

          {/* Chopsticks resting across bowl */}
          <path d="M46 62 L186 44" stroke="#E5C185" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M48 70 L188 54" stroke="#D4AA6A" strokeWidth="4.5" strokeLinecap="round" />

          {/* Bowl Rim & Food Surface */}
          <ellipse
            cx="110"
            cy="88"
            rx="72"
            ry="26"
            fill="#FFFDF9"
            stroke="#1F1610"
            strokeWidth="2.5"
          />
          <ellipse cx="110" cy="90" rx="64" ry="21" fill={base} className="transition-all duration-300" />

          {/* Sauce / Gravy swirl */}
          <ellipse
            cx="106"
            cy="91"
            rx="44"
            ry="13"
            fill={sauce}
            fillOpacity="0.85"
            className="transition-all duration-300"
          />

          {/* Garnish & Chili Dots */}
          <circle cx="92" cy="87" r="5" fill={garnish} />
          <circle cx="122" cy="93" r="4.5" fill={garnish} />
          <circle cx="108" cy="85" r="4" fill="#FFFDF9" />
          {Array.from({ length: spiceIndex }).map((_, i) => (
            <circle
              key={i}
              cx={94 + i * 14}
              cy={96}
              r="3.5"
              fill="#FF3D2E"
              stroke="#FFF"
              strokeWidth="0.8"
            />
          ))}

          {/* Classic Melamine Bowl Body */}
          <path
            d="M38 88 Q42 156 110 158 Q178 156 182 88 Q146 114 110 114 Q74 114 38 88 Z"
            fill="#FFFDF9"
            stroke="#1F1610"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Iconic Green & Vermilion Rooster-Bowl Accent Bands */}
          <path
            d="M44 106 Q110 128 176 106"
            fill="none"
            stroke="#00C875"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="110" cy="134" r="7" fill="#FF4D3D" />
          <path d="M84 156 L136 156 L132 166 L88 166 Z" fill="#EAE2D6" stroke="#1F1610" strokeWidth="2" />
        </svg>
        <span className="mt-1 text-xs font-medium text-white/70">Hawker Rooster Bowl</span>
      </div>
    );
  }

  // 4. Overhead Hawker Plate OR Banana Leaf Platter (Chicken Rice, Char Kway Teow, Nasi Lemak, Prata, Satay)
  const isBananaLeaf = vessel === "banana_leaf";
  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 210 190"
        className="h-44 w-44 drop-shadow-md"
        role="img"
        aria-label={dishName}
      >
        {isBananaLeaf ? (
          <path
            d="M32 98 Q36 44 105 44 Q174 44 178 98 Q174 152 105 152 Q36 152 32 98 Z"
            fill="#156B43"
            stroke="#00C875"
            strokeWidth="2.5"
          />
        ) : (
          <>
            <ellipse
              cx="105"
              cy="98"
              rx="74"
              ry="56"
              fill="#FFFDF9"
              stroke="#1F1610"
              strokeWidth="2.5"
            />
            <ellipse
              cx="105"
              cy="98"
              rx="62"
              ry="45"
              fill="none"
              stroke="#00C875"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
          </>
        )}

        {/* Main Rice / Noodles / Prata Mound */}
        <ellipse
          cx="96"
          cy="98"
          rx="42"
          ry="31"
          fill={base}
          className="transition-all duration-300"
        />

        {/* Protein / Gravy / Curry Side */}
        <ellipse
          cx="124"
          cy="104"
          rx="26"
          ry="19"
          fill={sauce}
          className="transition-all duration-300"
        />

        {/* Garnish (Cucumber / Herbs / Egg) */}
        <circle cx="82" cy="86" r="6" fill={garnish} />
        <circle cx="94" cy="82" r="5" fill={garnish} />

        {/* Sambal / Chili Dab on the Side (scales with Spice Slider!) */}
        {spiceIndex > 0 && (
          <ellipse
            cx="144"
            cy="82"
            rx={6 + spiceIndex * 2.5}
            ry={5 + spiceIndex * 2}
            fill="#FF3D2E"
            className="transition-all duration-200"
          />
        )}
      </svg>
      <span className="mt-1 text-xs font-medium text-white/70">
        {isBananaLeaf ? "Banana Leaf Platter" : "Hawker Plate"}
      </span>
    </div>
  );
}
