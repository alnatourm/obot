import React, { forwardRef, useId, useImperativeHandle } from "react";
import type { MausAvatarHandle } from "./Avatar";

export const OTTY_BOT_COLORS: Record<string, { botColor: string; botColorDark: string; botColorLight: string }> = {
  // Named team bots
  obot: { botColor: "#3B82F6", botColorDark: "#0284C7", botColorLight: "#7DD3FC" },
  support: { botColor: "#10B981", botColorDark: "#047857", botColorLight: "#6EE7B7" },
  sales: { botColor: "#F59E0B", botColorDark: "#D97706", botColorLight: "#FDE68A" },
  dave: { botColor: "#8B5CF6", botColorDark: "#6D28D9", botColorLight: "#C4B5FD" },
  baset: { botColor: "#06B6D4", botColorDark: "#0E7490", botColorLight: "#67E8F9" },
  anita: { botColor: "#F472B6", botColorDark: "#DB2777", botColorLight: "#FBCFE8" },

  // System MausColor palette mappings
  blue: { botColor: "#3B82F6", botColorDark: "#0284C7", botColorLight: "#7DD3FC" },
  green: { botColor: "#10B981", botColorDark: "#047857", botColorLight: "#6EE7B7" },
  emerald: { botColor: "#10B981", botColorDark: "#047857", botColorLight: "#6EE7B7" },
  amber: { botColor: "#F59E0B", botColorDark: "#D97706", botColorLight: "#FDE68A" },
  yellow: { botColor: "#F59E0B", botColorDark: "#D97706", botColorLight: "#FDE68A" },
  orange: { botColor: "#F97316", botColorDark: "#C2410C", botColorLight: "#FDBA74" },
  purple: { botColor: "#8B5CF6", botColorDark: "#6D28D9", botColorLight: "#C4B5FD" },
  cyan: { botColor: "#06B6D4", botColorDark: "#0E7490", botColorLight: "#67E8F9" },
  teal: { botColor: "#14B8A6", botColorDark: "#0F766E", botColorLight: "#5EEAD4" },
  coral: { botColor: "#F472B6", botColorDark: "#DB2777", botColorLight: "#FBCFE8" },
  pink: { botColor: "#EC4899", botColorDark: "#BE185D", botColorLight: "#F472B6" },
  red: { botColor: "#EF4444", botColorDark: "#B91C1C", botColorLight: "#FCA5A5" },
  silver: { botColor: "#94A3B8", botColorDark: "#475569", botColorLight: "#CBD5E1" },
  chrome: { botColor: "#A1A1AA", botColorDark: "#52525B", botColorLight: "#E4E4E7" },
};

export type OttyMood = "state-breath" | "state-smile" | "state-sleep" | "state-upset";

export function resolveOttyMood(state?: string, activity?: string): OttyMood {
  if (state === "sleeping" || state === "sleep" || state === "drowsy" || activity === "dead") {
    return "state-sleep";
  }
  if (
    state === "happy" ||
    state === "excited" ||
    state === "proud" ||
    state === "laughing" ||
    state === "celebrate" ||
    state === "playful"
  ) {
    return "state-smile";
  }
  if (
    state === "angry" ||
    state === "upset" ||
    state === "sad" ||
    state === "scared" ||
    state === "confused" ||
    activity === "no-signal"
  ) {
    return "state-upset";
  }
  return "state-breath";
}

export interface OttyMascotProps {
  color?: string;
  state?: string;
  activity?: string;
  size?: number;
  label?: string;
  animated?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const OttyMascot = forwardRef<MausAvatarHandle, OttyMascotProps>(function OttyMascot(
  {
    color = "blue",
    state = "idle",
    activity,
    size = 44,
    label = "OTTY",
    animated = true,
    className = "",
    style,
  },
  ref
) {
  useImperativeHandle(ref, () => ({
    blink: () => {},
    spin: () => {},
    setExpression: () => {},
  }));

  const gradKey = useId().replace(/[^a-zA-Z0-9_-]/g, "_");
  const bodyGradId = `ottyBodyGrad_${gradKey}`;
  const hornGradId = `ottyHornGrad_${gradKey}`;
  const bellyGradId = `bellyScreenGrad_${gradKey}`;
  const badgeGradId = `badgeGoldGrad_${gradKey}`;

  const normalizedColor = (color || "blue").toLowerCase();
  const theme = OTTY_BOT_COLORS[normalizedColor] || OTTY_BOT_COLORS.blue;
  const mood = animated ? resolveOttyMood(state, activity) : "state-breath";

  return (
    <div
      className="inline-flex shrink-0 items-center justify-center select-none"
      style={{
        display: "inline-flex",
        width: size,
        height: size,
        ["--botColor" as string]: theme.botColor,
        ["--botColorDark" as string]: theme.botColorDark,
        ["--botColorLight" as string]: theme.botColorLight,
        ...style,
      }}
    >
      <svg
        id="otty-mascot"
        className={`otty-svg ${mood} ${className} ${!animated ? "otty-static" : ""}`}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width={size}
        height={size}
        role="img"
        aria-label={label}
        style={{ display: "block", overflow: "visible", width: size, height: size }}
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--botColorLight, #38BDF8)" />
            <stop offset="55%" stopColor="var(--botColor, #0EA5E9)" />
            <stop offset="100%" stopColor="var(--botColorDark, #0284C7)" />
          </linearGradient>
          <linearGradient id={hornGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--botColorLight, #7DD3FC)" />
            <stop offset="100%" stopColor="var(--botColorDark, #0284C7)" />
          </linearGradient>
          <linearGradient id={bellyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0F2942" />
            <stop offset="100%" stopColor="#163A5F" />
          </linearGradient>
          <linearGradient id={badgeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        <ellipse id="shadow" cx="128" cy="238" rx="64" ry="10" fill="#0F172A" opacity="0.14" />

        <g id="feet">
          <path d="M74 206 C64 206, 58 216, 62 228 C64 234, 72 236, 86 236 C98 236, 104 228, 102 216 Z" fill="var(--botColorDark, #0284C7)" />
          <path d="M182 206 C192 206, 198 216, 194 228 C192 234, 184 236, 170 236 C158 236, 152 228, 154 216 Z" fill="var(--botColorDark, #0284C7)" />
        </g>

        <g id="upper-body">
          <path id="left-arm" d="M56 124 C34 138, 22 162, 28 178 C32 188, 46 188, 54 176 C60 166, 66 152, 72 142 Z" fill={`url(#${bodyGradId})`} />
          <path id="right-arm" d="M200 124 C222 138, 234 162, 228 178 C224 188, 210 188, 202 176 C196 166, 190 152, 184 142 Z" fill={`url(#${bodyGradId})`} />

          <path d="M74 52 C60 32, 56 18, 66 16 C76 14, 92 28, 102 44 Z" fill={`url(#${hornGradId})`} />
          <path d="M182 52 C196 32, 200 18, 190 16 C180 14, 164 28, 154 44 Z" fill={`url(#${hornGradId})`} />
          <path d="M122 36 C124 22, 134 20, 138 30 C140 35, 137 40, 132 42 Z" fill={`url(#${hornGradId})`} />

          <path d="M128 32 C84 32, 56 66, 56 122 C56 164, 52 194, 64 214 C72 226, 184 226, 192 214 C204 194, 200 164, 200 122 C200 66, 172 32, 128 32 Z" fill={`url(#${bodyGradId})`} />

          <g id="face-group">
            <path id="eyebrow-left" d="M78 74 Q92 67 106 73" fill="none" stroke="var(--botColorDark, #0369A1)" strokeWidth="6" strokeLinecap="round" />
            <path id="eyebrow-right" d="M150 73 Q164 67 178 74" fill="none" stroke="var(--botColorDark, #0369A1)" strokeWidth="6" strokeLinecap="round" />

            <g className="eye-open">
              <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
              <circle cx="96" cy="97" r="12.5" fill="#0F172A" />
              <circle cx="92" cy="92" r="4.5" fill="#FFFFFF" />
              <circle cx="100" cy="101" r="2" fill="var(--botColorLight, #7DD3FC)" />
              <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
              <circle cx="160" cy="97" r="12.5" fill="#0F172A" />
              <circle cx="156" cy="92" r="4.5" fill="#FFFFFF" />
              <circle cx="164" cy="101" r="2" fill="var(--botColorLight, #7DD3FC)" />
            </g>

            <g className="expr-sleep" stroke="var(--botColorDark, #0C4A6E)" strokeWidth="4.5" fill="none" strokeLinecap="round">
              <path d="M79 98 Q94 108 109 98" />
              <path d="M147 98 Q162 108 177 98" />
            </g>

            <path className="expr-default-mouth" d="M112 118 Q128 132 144 118" fill="none" stroke="var(--botColorDark, #0C4A6E)" strokeWidth="5.5" strokeLinecap="round" />

            <g className="expr-smile-big">
              <path d="M110 116 Q128 140 146 116 Z" fill="var(--botColorDark, #0C4A6E)" stroke="var(--botColorDark, #0C4A6E)" strokeWidth="3" strokeLinejoin="round" />
              <path d="M118 126 Q128 133 138 126" fill="#FB7185" />
            </g>

            <circle className="expr-sleep" cx="128" cy="122" r="5" fill="var(--botColorDark, #0C4A6E)" />
            <path className="expr-upset" d="M112 128 Q128 114 144 128" fill="none" stroke="var(--botColorDark, #0C4A6E)" strokeWidth="5.5" strokeLinecap="round" />
          </g>

          <path id="belly-window" d="M82 154 C82 142, 174 142, 174 154 L174 176 C174 198, 154 210, 128 210 C102 210, 82 198, 82 176 Z" fill={`url(#${bellyGradId})`} stroke="var(--botColorLight, #7DD3FC)" strokeWidth="3" />

          <g id="circuit-traces" stroke="var(--botColorLight, #38BDF8)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M114 174 L96 174 L96 160" />
            <path d="M142 174 L160 174 L160 188" />
            <path d="M128 160 L128 148" />
            <path d="M128 188 L128 202" />
            <path d="M114 182 L102 192" />
            <path d="M142 166 L154 156" />
          </g>
          <g fill="var(--botColorLight, #7DD3FC)">
            <circle cx="96" cy="159" r="2.6" />
            <circle cx="160" cy="189" r="2.6" />
            <circle cx="128" cy="147" r="2.6" />
            <circle cx="128" cy="203" r="2.6" />
            <circle cx="101" cy="193" r="2.6" />
            <circle cx="155" cy="155" r="2.6" />
          </g>

          <rect id="chip-core" x="114" y="160" width="28" height="28" rx="4" fill="var(--botColorLight, #38BDF8)" stroke="#E0F2FE" strokeWidth="1.8" />
          <rect x="121" y="167" width="14" height="14" rx="2" fill="var(--botColorDark, #0284C7)" />

          <g transform="translate(164, 126)">
            <circle cx="0" cy="0" r="21" fill={`url(#${badgeGradId})`} stroke="#FEF3C7" strokeWidth="2" />
            <circle cx="0" cy="0" r="17.5" fill="#0F172A" />
            <circle cx="0" cy="-5" r="3" fill="var(--botColorLight, #38BDF8)" />
            <circle cx="-6" cy="1" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
            <circle cx="6" cy="1" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
            <line x1="0" y1="-2" x2="-5" y2="0" stroke="var(--botColorLight, #38BDF8)" strokeWidth="1.5" />
            <line x1="0" y1="-2" x2="5" y2="0" stroke="var(--botColorLight, #38BDF8)" strokeWidth="1.5" />
            <text x="0" y="11" textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, -apple-system, sans-serif" fontSize="6.2" fontWeight="800" letterSpacing="0.4">OTECH</text>
          </g>
        </g>

        <g id="zzz-group" fill="var(--botColorDark, #0284C7)" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900">
          <text id="z1" x="188" y="64" fontSize="18">Z</text>
          <text id="z2" x="202" y="48" fontSize="14">z</text>
        </g>
      </svg>
    </div>
  );
});
