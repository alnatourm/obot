import React, { forwardRef, useId, useImperativeHandle } from "react";
import type { MausAvatarHandle } from "./Avatar";
import type { MascotFaceColor } from "../../shared/bot-avatar";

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

export type OttyExpression =
  | "idle"
  | "happy"
  | "curious"
  | "drowsy"
  | "working"
  | "thinking"
  | "listening"
  | "sleeping"
  | "suspicious"
  | "proud"
  | "upset";

export function resolveOttyExpression(state?: string, activity?: string): OttyExpression {
  if (activity === "dead") return "sleeping";
  if (activity === "no-signal") return "suspicious";
  if (!state) return "idle";
  const s = state.toLowerCase();
  if (s === "sleeping" || s === "sleep") return "sleeping";
  if (s === "drowsy") return "drowsy";
  if (s === "happy" || s === "celebrate" || s === "laughing") return "happy";
  if (s === "proud" || s === "excited") return "proud";
  if (s === "curious" || s === "playful") return "curious";
  if (s === "thinking" || s === "searching") return "thinking";
  if (s === "working" || s === "loading") return "working";
  if (s === "listening" || s === "radar") return "listening";
  if (s === "suspicious") return "suspicious";
  if (
    s === "angry" ||
    s === "upset" ||
    s === "sad" ||
    s === "scared" ||
    s === "confused" ||
    s === "alerting"
  ) {
    return "upset";
  }
  return "idle";
}

export interface OttyMascotProps {
  color?: string;
  faceColor?: MascotFaceColor | null;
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
    faceColor,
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
  const bodyGradId = "ottyBodyGrad_" + gradKey;
  const hornGradId = "ottyHornGrad_" + gradKey;
  const bellyGradId = "bellyScreenGrad_" + gradKey;
  const badgeGradId = "badgeGoldGrad_" + gradKey;

  const normalizedColor = (color || "blue").toLowerCase();
  const theme = OTTY_BOT_COLORS[normalizedColor] || OTTY_BOT_COLORS.blue;
  const expr = resolveOttyExpression(state, activity);
  const isCompact = size <= 48;

  // High-contrast facial ink: crisp white if white, deep charcoal ink (#0F172A) if black/default
  const isWhite = faceColor === "white";
  const faceInk = isWhite ? "#FFFFFF" : "#0F172A";
  const mouthInk = isWhite ? "#FFFFFF" : "#0F172A";

  let leftArmTransform: string | undefined;
  let rightArmTransform: string | undefined;

  if (expr === "happy") {
    leftArmTransform = "rotate(24 64 132)";
    rightArmTransform = "rotate(-24 192 132)";
  } else if (expr === "thinking") {
    rightArmTransform = "rotate(-52 192 132) translate(-6, -14)";
  } else if (expr === "working") {
    leftArmTransform = "rotate(8 64 132) translate(4, -3)";
    rightArmTransform = "rotate(-8 192 132) translate(-4, -3)";
  } else if (expr === "proud") {
    leftArmTransform = "rotate(-12 64 132) translate(4, -2)";
    rightArmTransform = "rotate(12 192 132) translate(-4, -2)";
  }

  let animClass = "otty-breathe";
  if (expr === "happy" || expr === "proud") animClass = "otty-bounce";
  else if (expr === "sleeping" || expr === "drowsy") animClass = "otty-sleepy";
  else if (expr === "upset") animClass = "otty-shake";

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
        className={"otty-svg expr-" + expr + " " + animClass + " " + className + " " + (!animated ? "otty-static" : "")}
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
          <path
            id="left-arm"
            d="M56 124 C34 138, 22 162, 28 178 C32 188, 46 188, 54 176 C60 166, 66 152, 72 142 Z"
            fill={"url(#" + bodyGradId + ")"}
            transform={leftArmTransform}
          />
          <path
            id="right-arm"
            d="M200 124 C222 138, 234 162, 228 178 C224 188, 210 188, 202 176 C196 166, 190 152, 184 142 Z"
            fill={"url(#" + bodyGradId + ")"}
            transform={rightArmTransform}
          />

          {/* Monster horns */}
          <path d="M74 52 C60 32, 56 18, 66 16 C76 14, 92 28, 102 44 Z" fill={"url(#" + hornGradId + ")"} />
          <path d="M182 52 C196 32, 200 18, 190 16 C180 14, 164 28, 154 44 Z" fill={"url(#" + hornGradId + ")"} />
          <path d="M122 36 C124 22, 134 20, 138 30 C140 35, 137 40, 132 42 Z" fill={"url(#" + hornGradId + ")"} />

          {/* Main monster body */}
          <path d="M128 32 C84 32, 56 66, 56 122 C56 164, 52 194, 64 214 C72 226, 184 226, 192 214 C204 194, 200 164, 200 122 C200 66, 172 32, 128 32 Z" fill={"url(#" + bodyGradId + ")"} />

          {/* FACIAL EXPRESSIONS GROUP */}
          <g id="face-group">
            {expr === "happy" && (
              <g id="face-happy">
                <path d="M74 62 Q92 52 110 62" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <path d="M146 62 Q164 52 182 62" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                {/* Big cheerful smiling curved eyes */}
                <path d="M74 98 Q94 76 114 98" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 8.5 : 6.5} strokeLinecap="round" />
                <path d="M142 98 Q162 76 182 98" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 8.5 : 6.5} strokeLinecap="round" />
                {/* Rosy blush cheeks */}
                <ellipse cx="70" cy="112" rx={isCompact ? 12 : 10} ry={isCompact ? 7 : 5.5} fill="#FB7185" opacity="0.8" />
                <ellipse cx="186" cy="112" rx={isCompact ? 12 : 10} ry={isCompact ? 7 : 5.5} fill="#FB7185" opacity="0.8" />
                {/* Wide open laughing mouth with tongue */}
                <path d="M106 114 Q128 144 150 114 Z" fill="#0F172A" />
                <path d="M116 128 Q128 144 140 128 Z" fill="#FB7185" />
                <path d="M106 114 Q128 144 150 114 Z" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 6 : 4} />
              </g>
            )}

            {expr === "curious" && (
              <g id="face-curious">
                {/* Left eyebrow raised high with wonder, right eyebrow flat */}
                <path d="M72 52 Q92 38 112 54" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <path d="M146 76 Q164 74 182 80" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <g className="otty-eye-blink">
                  <circle cx="94" cy="94" r="21" fill="#FFFFFF" />
                  <circle cx="97" cy="92" r="14" fill="#0F172A" />
                  <circle cx="94" cy="87" r="5.5" fill="#FFFFFF" />
                  <circle cx="102" cy="97" r="3" fill="var(--botColorLight, #7DD3FC)" />
                  <circle cx="162" cy="97" r="16.5" fill="#FFFFFF" />
                  <circle cx="164" cy="95" r="10.5" fill="#0F172A" />
                  <circle cx="161" cy="90" r="4.2" fill="#FFFFFF" />
                  <circle cx="168" cy="99" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
                </g>
                {/* Cute tilted smirk mouth */}
                <path d="M114 124 Q126 132 144 116" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7.5 : 5.5} strokeLinecap="round" />
                {/* Floating question mark with glow */}
                <g className="otty-question-mark">
                  <path d="M192 48 Q198 34 210 37 Q220 42 214 53 Q209 59 207 65" fill="none" stroke="#38BDF8" strokeWidth={isCompact ? 6.5 : 4.5} strokeLinecap="round" />
                  <circle cx="207" cy="74" r={isCompact ? 4.2 : 3} fill="#38BDF8" />
                </g>
              </g>
            )}

            {expr === "drowsy" && (
              <g id="face-drowsy">
                {/* Drooping sleepy brows */}
                <path d="M74 76 Q92 79 110 72" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
                <path d="M146 72 Q164 79 182 76" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
                {/* Left eye half-closed heavy eyelid */}
                <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="95" cy="101" r="11" fill="#0F172A" />
                <circle cx="92" cy="98" r="3.5" fill="#FFFFFF" />
                <path d="M74 95 Q94 108 114 95 L114 74 L74 74 Z" fill={"url(#" + bodyGradId + ")"} />
                <path d="M74 95 Q94 108 114 95" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7 : 5} strokeLinecap="round" />
                {/* Right eye half-closed heavy eyelid */}
                <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="161" cy="101" r="11" fill="#0F172A" />
                <circle cx="158" cy="98" r="3.5" fill="#FFFFFF" />
                <path d="M142 95 Q162 108 182 95 L182 74 L142 74 Z" fill={"url(#" + bodyGradId + ")"} />
                <path d="M142 95 Q162 108 182 95" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7 : 5} strokeLinecap="round" />
                {/* Tired wavy yawn mouth */}
                <path d="M112 122 Q121 127 128 122 Q135 117 144 122" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7 : 5} strokeLinecap="round" />
                {/* Floating gold sleepy z */}
                <text className="otty-float-z1" x="190" y="66" fontSize={isCompact ? 22 : 16} fill="#FBBF24" fontWeight="900">z</text>
              </g>
            )}

            {expr === "working" && (
              <g id="face-working">
                {/* Sharp determined slanted brows */}
                <path d="M74 84 L110 68" fill="none" stroke={faceInk} strokeWidth={isCompact ? 9 : 7} strokeLinecap="round" />
                <path d="M146 68 L182 84" fill="none" stroke={faceInk} strokeWidth={isCompact ? 9 : 7} strokeLinecap="round" />
                {/* Left eye focused cyber visor */}
                <ellipse cx="94" cy="97" rx="19" ry="14" fill="#FFFFFF" />
                <circle cx="95" cy="97" r="11" fill="#0F172A" />
                <circle className="otty-cyber-eye" cx="95" cy="97" r={isCompact ? 6.5 : 5.5} fill="#38BDF8" />
                <circle cx="95" cy="97" r="2.8" fill="#0F172A" />
                <line x1="68" y1="97" x2="120" y2="97" stroke="#38BDF8" strokeWidth={isCompact ? 3.5 : 2.5} opacity="0.85" />
                {/* Right eye focused cyber visor */}
                <ellipse cx="162" cy="97" rx="19" ry="14" fill="#FFFFFF" />
                <circle cx="161" cy="97" r="11" fill="#0F172A" />
                <circle className="otty-cyber-eye" cx="161" cy="97" r={isCompact ? 6.5 : 5.5} fill="#38BDF8" />
                <circle cx="161" cy="97" r="2.8" fill="#0F172A" />
                <line x1="136" y1="97" x2="188" y2="97" stroke="#38BDF8" strokeWidth={isCompact ? 3.5 : 2.5} opacity="0.85" />
                {/* Determined straight mouth */}
                <path d="M112 122 L144 122" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7.5 : 5.5} strokeLinecap="round" />
              </g>
            )}

            {expr === "thinking" && (
              <g id="face-thinking">
                {/* Left brow raised high, right brow furrowed */}
                <path d="M74 68 Q92 58 110 68" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <path d="M146 66 Q164 58 182 66" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <g className="otty-eye-blink">
                  <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="101" cy="89" r="12" fill="#0F172A" />
                  <circle cx="98" cy="85" r="4.8" fill="#FFFFFF" />
                  <circle cx="104" cy="93" r="2.5" fill="var(--botColorLight, #7DD3FC)" />
                  <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="169" cy="89" r="12" fill="#0F172A" />
                  <circle cx="166" cy="85" r="4.8" fill="#FFFFFF" />
                  <circle cx="172" cy="93" r="2.5" fill="var(--botColorLight, #7DD3FC)" />
                </g>
                {/* Thoughtful wavy mouth */}
                <path d="M114 122 Q124 117 132 122 Q139 127 146 120" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7 : 5} strokeLinecap="round" />
                {/* Bright thought bubbles floating up */}
                <g className="otty-thought-bubble">
                  <circle cx="190" cy="62" r={isCompact ? 5 : 3.5} fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" />
                  <circle cx="204" cy="49" r={isCompact ? 7.5 : 5} fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.8" />
                  <circle cx="222" cy="34" r={isCompact ? 11 : 7.5} fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.2" />
                </g>
              </g>
            )}

            {expr === "listening" && (
              <g id="face-listening">
                {/* Attentive raised alert eyebrows */}
                <path d="M74 66 Q92 56 110 65" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <path d="M146 65 Q164 56 182 66" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <g className="otty-eye-blink">
                  <circle cx="94" cy="96" r="19.5" fill="#FFFFFF" />
                  <circle cx="94" cy="96" r="13.5" fill="#0F172A" />
                  <circle cx="91" cy="90" r="5.5" fill="#FFFFFF" />
                  <circle cx="98" cy="101" r="3.2" fill="#FFFFFF" />
                  <circle cx="90" cy="101" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
                  <circle cx="162" cy="96" r="19.5" fill="#FFFFFF" />
                  <circle cx="162" cy="96" r="13.5" fill="#0F172A" />
                  <circle cx="159" cy="90" r="5.5" fill="#FFFFFF" />
                  <circle cx="166" cy="101" r="3.2" fill="#FFFFFF" />
                  <circle cx="158" cy="101" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
                </g>
                {/* Pleasant attentive smile */}
                <path d="M112 118 Q128 134 144 118" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7.5 : 5.5} strokeLinecap="round" />
                {/* Audio sound waves on BOTH sides of the head */}
                <g className="otty-audio-wave">
                  <path d="M48 42 Q36 54 48 66" fill="none" stroke="#38BDF8" strokeWidth={isCompact ? 5.5 : 3.5} strokeLinecap="round" />
                  <path d="M36 32 Q22 54 36 76" fill="none" stroke="#38BDF8" strokeWidth={isCompact ? 4.5 : 3} strokeLinecap="round" opacity="0.8" />
                  <path d="M208 42 Q220 54 208 66" fill="none" stroke="#38BDF8" strokeWidth={isCompact ? 5.5 : 3.5} strokeLinecap="round" />
                  <path d="M220 32 Q234 54 220 76" fill="none" stroke="#38BDF8" strokeWidth={isCompact ? 4.5 : 3} strokeLinecap="round" opacity="0.8" />
                </g>
              </g>
            )}

            {expr === "sleeping" && (
              <g id="face-sleeping">
                {/* Soft peaceful sleepy eyebrows */}
                <path d="M78 78 Q94 82 110 77" fill="none" stroke={faceInk} strokeWidth={isCompact ? 7.5 : 5.5} strokeLinecap="round" />
                <path d="M146 77 Q162 82 178 78" fill="none" stroke={faceInk} strokeWidth={isCompact ? 7.5 : 5.5} strokeLinecap="round" />
                {/* Peaceful closed curved eyelids with lashes */}
                <path d="M74 98 Q94 112 114 98" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
                <path d="M142 98 Q162 112 182 98" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
                {/* Cute translucent sleep bubble with glint */}
                <circle cx="134" cy="116" r={isCompact ? 11 : 9} fill="#E0F2FE" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="2" />
                <circle cx="131" cy="113" r="3" fill="#FFFFFF" />
                {/* Bold gold floating Zzz */}
                <text className="otty-float-z1" x="188" y="64" fontSize={isCompact ? 26 : 20} fill="#FBBF24" stroke="#D97706" strokeWidth="1" fontWeight="900">Z</text>
                <text className="otty-float-z2" x="208" y="44" fontSize={isCompact ? 19 : 15} fill="#FBBF24" stroke="#D97706" strokeWidth="0.9" fontWeight="900">z</text>
              </g>
            )}

            {expr === "suspicious" && (
              <g id="face-suspicious">
                {/* One eyebrow pressed low and flat, one raised high skeptically */}
                <path d="M74 80 L110 79" fill="none" stroke={faceInk} strokeWidth={isCompact ? 9 : 6.5} strokeLinecap="round" />
                <path d="M146 62 Q164 54 182 64" fill="none" stroke={faceInk} strokeWidth={isCompact ? 9 : 6.5} strokeLinecap="round" />
                <g className="otty-eye-blink">
                  {/* Left eye glaring sideways */}
                  <path d="M74 96 Q94 84 114 96 Q94 108 74 96 Z" fill="#FFFFFF" />
                  <ellipse cx="85" cy="96" rx="9" ry="8.5" fill="#0F172A" />
                  <circle cx="83" cy="93" r="3" fill="#FFFFFF" />
                  <path d="M74 96 Q94 84 114 96" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 5 : 3.5} />
                  {/* Right eye squinched into narrow cynical slit */}
                  <path d="M144 96 Q162 88 180 96 Q162 104 144 96 Z" fill="#FFFFFF" />
                  <ellipse cx="156" cy="96" rx="8" ry="7" fill="#0F172A" />
                  <circle cx="154" cy="93" r="2.5" fill="#FFFFFF" />
                  <path d="M144 96 Q162 88 180 96" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 5 : 3.5} />
                </g>
                {/* Crooked skeptical side-mouth */}
                <path d="M112 125 Q126 121 136 125 Q143 128 148 118" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7 : 5} strokeLinecap="round" />
              </g>
            )}

            {expr === "proud" && (
              <g id="face-proud">
                {/* Confident arched proud brows */}
                <path d="M74 62 Q92 54 110 63" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <path d="M146 63 Q164 54 182 62" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6} strokeLinecap="round" />
                <g className="otty-eye-blink">
                  {/* Star sparkle in left eye */}
                  <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="95" cy="96" r="13" fill="#0F172A" />
                  <path d="M95 86 L97 93 L104 95 L97 97 L95 104 L93 97 L86 95 L93 93 Z" fill="#FFFFFF" />
                  <circle cx="101" cy="101" r="2.5" fill="var(--botColorLight, #7DD3FC)" />
                  {/* Star sparkle in right eye */}
                  <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="161" cy="96" r="13" fill="#0F172A" />
                  <path d="M161 86 L163 93 L170 95 L163 97 L161 104 L159 97 L152 95 L159 93 Z" fill="#FFFFFF" />
                  <circle cx="167" cy="101" r="2.5" fill="var(--botColorLight, #7DD3FC)" />
                </g>
                {/* Blushing proud cheeks */}
                <ellipse cx="70" cy="112" rx={isCompact ? 12 : 10} ry={isCompact ? 7 : 5.5} fill="#FB7185" opacity="0.75" />
                <ellipse cx="186" cy="112" rx={isCompact ? 12 : 10} ry={isCompact ? 7 : 5.5} fill="#FB7185" opacity="0.75" />
                {/* Broad confident beaming smile */}
                <path d="M108 120 Q128 138 148 120" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
                {/* Gold star shine glint next to eye */}
                <path className="otty-star-glint" d="M174 72 L178 79 L185 82 L178 85 L174 92 L170 85 L163 82 L170 79 Z" fill="#FBBF24" />
              </g>
            )}

            {expr === "upset" && (
              <g id="face-upset">
                <path d="M76 84 Q92 74 108 84" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6.5} strokeLinecap="round" />
                <path d="M148 84 Q164 74 180 84" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8.5 : 6.5} strokeLinecap="round" />
                <g className="otty-eye-blink">
                  <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="96" cy="98" r="11" fill="#0F172A" />
                  <circle cx="93" cy="94" r="4" fill="#FFFFFF" />
                  <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="160" cy="98" r="11" fill="#0F172A" />
                  <circle cx="157" cy="94" r="4" fill="#FFFFFF" />
                </g>
                <path d="M110 128 Q128 114 146 128" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
              </g>
            )}

            {expr === "idle" && (
              <g id="face-idle">
                <path d="M76 70 Q92 63 108 70" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
                <path d="M148 70 Q164 63 180 70" fill="none" stroke={faceInk} strokeWidth={isCompact ? 8 : 6} strokeLinecap="round" />
                <g className="otty-eye-blink">
                  <circle cx="94" cy="96" r="19.5" fill="#FFFFFF" />
                  <circle cx="96" cy="97" r="13" fill="#0F172A" />
                  <circle cx="92" cy="91" r="5" fill="#FFFFFF" />
                  <circle cx="100" cy="101" r="2.5" fill="var(--botColorLight, #7DD3FC)" />
                  <circle cx="162" cy="96" r="19.5" fill="#FFFFFF" />
                  <circle cx="160" cy="97" r="13" fill="#0F172A" />
                  <circle cx="156" cy="91" r="5" fill="#FFFFFF" />
                  <circle cx="164" cy="101" r="2.5" fill="var(--botColorLight, #7DD3FC)" />
                </g>
                <path d="M110 118 Q128 134 146 118" fill="none" stroke={mouthInk} strokeWidth={isCompact ? 7.5 : 6} strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* Belly screen window */}
          <g id="belly-screen">
            <rect
              id="belly-window"
              x="88"
              y="136"
              width="80"
              height="60"
              rx="18"
              fill={"url(#" + bellyGradId + ")"}
              stroke="var(--botColorLight, #38BDF8)"
              strokeWidth="2.5"
            />
            {/* Embedded circuit traces */}
            <path
              id="circuit-traces"
              d="M102 166 L118 166 L124 156 L138 156 M118 166 L124 176 L144 176"
              fill="none"
              stroke="var(--botColorLight, #7DD3FC)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />
            {/* Microchip processor core */}
            <rect id="chip-core" x="122" y="160" width="12" height="12" rx="2" fill="var(--botColorLight, #38BDF8)" />
          </g>

          {/* Gold chest emblem badge */}
          <g id="chest-badge">
            <circle cx="128" cy="142" r="6" fill={"url(#" + badgeGradId + ")"} stroke="#B45309" strokeWidth="0.8" />
            <polygon points="128,138 130,141.5 133.5,142 131,144 131.5,147 128,145.5 124.5,147 125,144 122.5,142 126,141.5" fill="#FFFFFF" />
          </g>
        </g>
      </svg>
    </div>
  );
});
