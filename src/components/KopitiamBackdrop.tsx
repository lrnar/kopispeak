"use client";

import React from "react";

interface KopitiamBackdropProps {
  /** Slightly dims the central figure when a result card is open so text stays effortless to read */
  dimCenter?: boolean;
}

/**
 * 4 minimalist, geometric Liquid-Glass people silhouettes in the background:
 *  - Center (behind the hero tagline): Iconic Kopi Uncle pouring pulled kopi
 *  - Left: Customer holding a steaming kopitiam cup
 *  - Top-Right: CBD commuter carrying a red-string dabao bag
 *  - Bottom-Right: Friend chatting at the kopitiam counter
 */
export function KopitiamBackdrop({ dimCenter = false }: KopitiamBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Specular Liquid Glass Fills (Emerald + Vermilion Complementary) */}
          <linearGradient id="glassEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="35%" stopColor="#00E676" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#00C875" stopOpacity="0.06" />
          </linearGradient>

          <linearGradient id="glassVermilion" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="40%" stopColor="#FF4D3D" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FF3D2E" stopOpacity="0.06" />
          </linearGradient>

          <linearGradient id="glassHero" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="48%" stopColor="#00E676" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FF4D3D" stopOpacity="0.24" />
          </linearGradient>

          <linearGradient id="glassRim" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#00E676" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="glassRimRed" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FF4D3D" stopOpacity="0.5" />
          </linearGradient>

          <linearGradient id="pourArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00FF94" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FF4D3D" stopOpacity="0.85" />
          </linearGradient>

          <filter id="softGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        {/* ── 1. CENTRAL HERO LIQUID-GLASS FIGURE (Behind the Tagline): Minimalist Kopi Uncle Pouring ── */}
        <g
          className="transition-opacity duration-500"
          style={{ opacity: dimCenter ? 0.34 : 0.82 }}
          transform="translate(720, 445)"
        >
          {/* Ambient complementary aura directly behind central glass figure */}
          <ellipse cx="-30" cy="-20" rx="230" ry="190" fill="#00E676" opacity="0.24" filter="url(#softGlow)" />
          <ellipse cx="95" cy="70" rx="200" ry="165" fill="#FF4D3D" opacity="0.24" filter="url(#softGlow)" />

          {/* Translucent Glass Halo Ring */}
          <circle
            cx="0"
            cy="-15"
            r="235"
            fill="url(#glassHero)"
            fillOpacity="0.22"
            stroke="url(#glassRim)"
            strokeWidth="1.6"
          />

          {/* Minimalist Head */}
          <circle
            cx="-10"
            cy="-125"
            r="52"
            fill="url(#glassHero)"
            stroke="url(#glassRim)"
            strokeWidth="2"
          />

          {/* Minimalist Torso & Shoulders (Clean Architectural Silhouette) */}
          <path
            d="M -145 150 C -145 20, -90 -52, -10 -52 C 72 -52, 128 20, 128 150 Z"
            fill="url(#glassHero)"
            stroke="url(#glassRim)"
            strokeWidth="2"
          />

          {/* Raised Pouring Arm + Glass Kopi Sock Kettle */}
          <path
            d="M 75 -10 C 138 -42, 185 -98, 215 -118"
            fill="none"
            stroke="url(#glassRim)"
            strokeWidth="26"
            strokeLinecap="round"
            opacity="0.55"
          />
          <rect
            x="192"
            y="-148"
            width="58"
            height="42"
            rx="14"
            transform="rotate(-24 221 -127)"
            fill="url(#glassEmerald)"
            stroke="url(#glassRim)"
            strokeWidth="1.8"
          />

          {/* Glowing Pulled Kopi Arc into Floating Glass Cup */}
          <path
            d="M 192 -108 C 165 -38, 165 20, 168 88"
            fill="none"
            stroke="url(#pourArc)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 134 92 L 202 92 L 194 146 C 192 158, 144 158, 142 146 Z"
            fill="url(#glassVermilion)"
            stroke="url(#glassRimRed)"
            strokeWidth="2"
          />
        </g>

        {/* ── 2. LEFT LIQUID-GLASS PERSON: Customer Sipping Hot Kopi ── */}
        <g transform="translate(175, 535)" opacity="0.72">
          <ellipse cx="0" cy="10" rx="140" ry="130" fill="#00E676" opacity="0.22" filter="url(#softGlow)" />
          <circle
            cx="0"
            cy="-112"
            r="40"
            fill="url(#glassEmerald)"
            stroke="url(#glassRim)"
            strokeWidth="1.8"
          />
          <path
            d="M -104 145 C -104 28, -62 -46, 0 -46 C 62 -46, 104 28, 104 145 Z"
            fill="url(#glassEmerald)"
            stroke="url(#glassRim)"
            strokeWidth="1.8"
          />
          {/* Minimalist Cup held in front */}
          <rect
            x="48"
            y="-16"
            width="46"
            height="54"
            rx="14"
            fill="url(#glassVermilion)"
            stroke="url(#glassRimRed)"
            strokeWidth="1.8"
          />
          {/* Specular steam lines */}
          <path
            d="M 65 -30 Q 60 -44 68 -56 M 80 -30 Q 75 -44 83 -56"
            fill="none"
            stroke="#00FF94"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>

        {/* ── 3. TOP-RIGHT LIQUID-GLASS PERSON: Commuter with Red-String Dabao Bag ── */}
        <g transform="translate(1245, 255)" opacity="0.72">
          <ellipse cx="0" cy="0" rx="135" ry="125" fill="#FF4D3D" opacity="0.22" filter="url(#softGlow)" />
          <circle
            cx="0"
            cy="-88"
            r="34"
            fill="url(#glassVermilion)"
            stroke="url(#glassRimRed)"
            strokeWidth="1.8"
          />
          <path
            d="M -86 118 C -86 24, -52 -34, 0 -34 C 52 -34, 86 24, 86 118 Z"
            fill="url(#glassVermilion)"
            stroke="url(#glassRimRed)"
            strokeWidth="1.8"
          />
          {/* Iconic Dabao Bag Silhouette */}
          <path
            d="M -112 24 C -112 -2, -78 -2, -78 24"
            fill="none"
            stroke="#FF4D3D"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect
            x="-122"
            y="24"
            width="54"
            height="68"
            rx="16"
            fill="url(#glassEmerald)"
            stroke="url(#glassRim)"
            strokeWidth="1.8"
          />
        </g>

        {/* ── 4. BOTTOM-RIGHT LIQUID-GLASS PERSON: Speaking / Audio Wave Persona ── */}
        <g transform="translate(1255, 675)" opacity="0.68">
          <ellipse cx="0" cy="0" rx="145" ry="120" fill="#FF4D3D" opacity="0.24" filter="url(#softGlow)" />
          <circle
            cx="0"
            cy="-82"
            r="36"
            fill="url(#glassEmerald)"
            stroke="url(#glassRim)"
            strokeWidth="1.8"
          />
          <path
            d="M -94 128 C -94 26, -56 -32, 0 -32 C 56 -32, 94 26, 94 128 Z"
            fill="url(#glassVermilion)"
            stroke="url(#glassRimRed)"
            strokeWidth="1.8"
          />
          {/* Minimalist Liquid-Glass Sound Ripples */}
          <path
            d="M -66 -95 A 36 36 0 0 0 -66 -55 M -88 -110 A 56 56 0 0 0 -88 -40"
            fill="none"
            stroke="#00FF94"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>
      </svg>
    </div>
  );
}
