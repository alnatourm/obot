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
  if (
    s === "happy" ||
    s === "excited" ||
    s === "celebrate" ||
    s === "playful" ||
    s === "laughing"
  ) {
    return "happy";
  }
  if (s === "proud") return "proud";
  if (s === "curious") return "curious";
  if (s === "thinking" || s === "searching") return "thinking";
  if (s === "working" || s === "loading") return "working";
  if (s === "listening") return "listening";
  if (s === "suspicious") return "suspicious";
  if (
    s === "angry" ||
    s === "upset" ||
    s === "sad" ||
    s === "scared" ||
    s === "confused"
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

  const faceInk = faceColor === "white" ? "#FFFFFF" : "var(--botColorDark, #0369A1)";
  const mouthInk = faceColor === "white" ? "#FFFFFF" : "var(--botColorDark, #0C4A6E)";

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

          <path d="M74 52 C60 32, 56 18, 66 16 C76 14, 92 28, 102 44 Z" fill={"url(#" + hornGradId + ")"} />
          <path d="M182 52 C196 32, 200 18, 190 16 C180 14, 164 28, 154 44 Z" fill={"url(#" + hornGradId + ")"} />
          <path d="M122 36 C124 22, 134 20, 138 30 C140 35, 137 40, 132 42 Z" fill={"url(#" + hornGradId + ")"} />

          <path d="M128 32 C84 32, 56 66, 56 122 C56 164, 52 194, 64 214 C72 226, 184 226, 192 214 C204 194, 200 164, 200 122 C200 66, 172 32, 128 32 Z" fill={"url(#" + bodyGradId + ")"} />

          {/* FACIAL EXPRESSIONS GROUP */}
          <g id="face-group">
            {expr === "happy" && (
              <g id="face-happy">
                <path d="M76 66 Q92 58 108 66" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M148 66 Q164 58 180 66" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M78 100 Q94 82 110 100" fill="none" stroke={mouthInk} strokeWidth="6" strokeLinecap="round" />
                <path d="M146 100 Q162 82 178 100" fill="none" stroke={mouthInk} strokeWidth="6" strokeLinecap="round" />
                <ellipse cx="74" cy="112" rx="9" ry="4.5" fill="#FB7185" opacity="0.65" />
                <ellipse cx="182" cy="112" rx="9" ry="4.5" fill="#FB7185" opacity="0.65" />
                <path d="M110 115 Q128 141 146 115 Z" fill={mouthInk} stroke={mouthInk} strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M117 127 Q128 135 139 127" fill="#FB7185" />
              </g>
            )}

            {expr === "curious" && (
              <g id="face-curious">
                <path d="M76 62 Q92 52 108 63" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M150 78 Q164 74 178 80" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="94" cy="94" r="20.5" fill="#FFFFFF" />
                <circle cx="97" cy="92" r="13.5" fill="#0F172A" />
                <circle cx="94" cy="87" r="5" fill="#FFFFFF" />
                <circle cx="102" cy="97" r="2.5" fill="var(--botColorLight, #7DD3FC)" />
                <circle cx="162" cy="97" r="17" fill="#FFFFFF" />
                <circle cx="164" cy="95" r="11" fill="#0F172A" />
                <circle cx="161" cy="90" r="4" fill="#FFFFFF" />
                <circle cx="168" cy="99" r="2" fill="var(--botColorLight, #7DD3FC)" />
                <path d="M116 123 Q126 128 140 118" fill="none" stroke={mouthInk} strokeWidth="5" strokeLinecap="round" />
                <path d="M192 52 Q196 44 204 46 Q210 49 207 56 Q204 60 203 64" fill="none" stroke="var(--botColorLight, #38BDF8)" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="203" cy="71" r="2.2" fill="var(--botColorLight, #38BDF8)" />
              </g>
            )}

            {expr === "drowsy" && (
              <g id="face-drowsy">
                <path d="M78 77 Q92 78 106 73" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M150 73 Q164 78 178 77" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="95" cy="101" r="10" fill="#0F172A" />
                <circle cx="92" cy="98" r="3.2" fill="#FFFFFF" />
                <path d="M74 95 Q94 107 114 95 L114 74 L74 74 Z" fill={"url(#" + bodyGradId + ")"} />
                <path d="M74 95 Q94 107 114 95" fill="none" stroke={mouthInk} strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="161" cy="101" r="10" fill="#0F172A" />
                <circle cx="158" cy="98" r="3.2" fill="#FFFFFF" />
                <path d="M142 95 Q162 107 182 95 L182 74 L142 74 Z" fill={"url(#" + bodyGradId + ")"} />
                <path d="M142 95 Q162 107 182 95" fill="none" stroke={mouthInk} strokeWidth="4.5" strokeLinecap="round" />
                <path d="M115 122 Q122 126 128 122 Q134 118 141 122" fill="none" stroke={mouthInk} strokeWidth="4.5" strokeLinecap="round" />
                <text x="190" y="66" fontSize="13" fill="var(--botColorDark, #0284C7)" fontWeight="800" opacity="0.75">z</text>
              </g>
            )}

            {expr === "working" && (
              <g id="face-working">
                <path d="M78 82 L108 71" fill="none" stroke={faceInk} strokeWidth="6.5" strokeLinecap="round" />
                <path d="M148 71 L178 82" fill="none" stroke={faceInk} strokeWidth="6.5" strokeLinecap="round" />
                <ellipse cx="94" cy="97" rx="19" ry="14" fill="#FFFFFF" />
                <circle cx="95" cy="97" r="10.5" fill="#0F172A" />
                <circle cx="95" cy="97" r="5" fill="var(--botColorLight, #38BDF8)" />
                <circle cx="95" cy="97" r="2.5" fill="#0F172A" />
                <path d="M75 89 L113 84" fill="none" stroke={mouthInk} strokeWidth="3" />
                <ellipse cx="162" cy="97" rx="19" ry="14" fill="#FFFFFF" />
                <circle cx="161" cy="97" r="10.5" fill="#0F172A" />
                <circle cx="161" cy="97" r="5" fill="var(--botColorLight, #38BDF8)" />
                <circle cx="161" cy="97" r="2.5" fill="#0F172A" />
                <path d="M143 84 L181 89" fill="none" stroke={mouthInk} strokeWidth="3" />
                <path d="M115 122 L141 122" fill="none" stroke={mouthInk} strokeWidth="5" strokeLinecap="round" />
              </g>
            )}

            {expr === "thinking" && (
              <g id="face-thinking">
                <path d="M78 72 Q92 66 106 73" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M150 68 Q164 60 178 65" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="100" cy="90" r="11.5" fill="#0F172A" />
                <circle cx="97" cy="86" r="4.2" fill="#FFFFFF" />
                <circle cx="103" cy="94" r="2" fill="var(--botColorLight, #7DD3FC)" />
                <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="168" cy="90" r="11.5" fill="#0F172A" />
                <circle cx="165" cy="86" r="4.2" fill="#FFFFFF" />
                <circle cx="171" cy="94" r="2" fill="var(--botColorLight, #7DD3FC)" />
                <path d="M117 122 Q125 119 133 123 Q139 126 143 121" fill="none" stroke={mouthInk} strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="188" cy="62" r="2.5" fill="var(--botColorLight, #38BDF8)" opacity="0.75" />
                <circle cx="197" cy="53" r="3.8" fill="var(--botColorLight, #38BDF8)" opacity="0.8" />
                <circle cx="209" cy="42" r="5.5" fill="var(--botColorLight, #38BDF8)" opacity="0.9" />
              </g>
            )}

            {expr === "listening" && (
              <g id="face-listening">
                <path d="M78 69 Q92 63 106 69" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M150 69 Q164 63 178 69" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="94" cy="96" r="19.5" fill="#FFFFFF" />
                <circle cx="94" cy="96" r="13" fill="#0F172A" />
                <circle cx="91" cy="91" r="5.5" fill="#FFFFFF" />
                <circle cx="98" cy="101" r="3.2" fill="#FFFFFF" />
                <circle cx="90" cy="101" r="2" fill="var(--botColorLight, #7DD3FC)" />
                <circle cx="162" cy="96" r="19.5" fill="#FFFFFF" />
                <circle cx="162" cy="96" r="13" fill="#0F172A" />
                <circle cx="159" cy="91" r="5.5" fill="#FFFFFF" />
                <circle cx="166" cy="101" r="3.2" fill="#FFFFFF" />
                <circle cx="158" cy="101" r="2" fill="var(--botColorLight, #7DD3FC)" />
                <path d="M114 119 Q128 131 142 119" fill="none" stroke={mouthInk} strokeWidth="5" strokeLinecap="round" />
                <path d="M54 38 Q46 48 54 58" fill="none" stroke="var(--botColorLight, #38BDF8)" strokeWidth="3" strokeLinecap="round" />
                <path d="M44 32 Q34 48 44 64" fill="none" stroke="var(--botColorLight, #38BDF8)" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
              </g>
            )}

            {expr === "sleeping" && (
              <g id="face-sleeping">
                <path d="M80 77 Q94 81 108 76" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M148 76 Q162 81 176 77" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M78 97 Q94 109 110 97" fill="none" stroke={mouthInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M146 97 Q162 109 178 97" fill="none" stroke={mouthInk} strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="128" cy="122" r="5" fill={mouthInk} />
                <text className="otty-float-z1" x="188" y="64" fontSize="18" fill="var(--botColorDark, #0284C7)" fontWeight="900">Z</text>
                <text className="otty-float-z2" x="202" y="48" fontSize="14" fill="var(--botColorDark, #0284C7)" fontWeight="900">z</text>
              </g>
            )}

            {expr === "suspicious" && (
              <g id="face-suspicious">
                <path d="M78 78 L106 77" fill="none" stroke={faceInk} strokeWidth="6.5" strokeLinecap="round" />
                <path d="M148 75 Q164 62 180 68" fill="none" stroke={faceInk} strokeWidth="6.5" strokeLinecap="round" />
                <path d="M75 96 Q94 85 113 96 Q94 106 75 96 Z" fill="#FFFFFF" />
                <ellipse cx="86" cy="96" rx="9" ry="8.5" fill="#0F172A" />
                <circle cx="84" cy="93" r="2.8" fill="#FFFFFF" />
                <path d="M75 96 Q94 85 113 96" fill="none" stroke={mouthInk} strokeWidth="3.5" />
                <path d="M143 96 Q162 85 181 96 Q162 106 143 96 Z" fill="#FFFFFF" />
                <ellipse cx="154" cy="96" rx="9" ry="8.5" fill="#0F172A" />
                <circle cx="152" cy="93" r="2.8" fill="#FFFFFF" />
                <path d="M143 96 Q162 85 181 96" fill="none" stroke={mouthInk} strokeWidth="3.5" />
                <path d="M114 124 Q124 121 133 124 Q139 126 144 120" fill="none" stroke={mouthInk} strokeWidth="4.8" strokeLinecap="round" />
              </g>
            )}

            {expr === "proud" && (
              <g id="face-proud">
                <path d="M76 66 Q92 58 108 67" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M148 67 Q164 58 180 66" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="95" cy="96" r="12.5" fill="#0F172A" />
                <path d="M92 88 Q92 93 87 93 Q92 93 92 98 Q92 93 97 93 Q92 93 92 88 Z" fill="#FFFFFF" />
                <circle cx="99" cy="101" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
                <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="161" cy="96" r="12.5" fill="#0F172A" />
                <path d="M159 88 Q159 93 154 93 Q159 93 159 98 Q159 93 164 93 Q159 93 159 88 Z" fill="#FFFFFF" />
                <circle cx="166" cy="101" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
                <ellipse cx="74" cy="112" rx="9" ry="4.5" fill="#FB7185" opacity="0.6" />
                <ellipse cx="182" cy="112" rx="9" ry="4.5" fill="#FB7185" opacity="0.6" />
                <path d="M112 123 Q126 130 146 114" fill="none" stroke={mouthInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M164 104 Q164 110 158 110 Q164 110 164 116 Q164 110 170 110 Q164 110 164 104 Z" fill="#FDE68A" />
              </g>
            )}

            {expr === "upset" && (
              <g id="face-upset">
                <path d="M78 79 Q92 74 106 82" fill="none" stroke={faceInk} strokeWidth="6" strokeLinecap="round" />
                <path d="M150 82 Q164 74 178 79" fill="none" stroke={faceInk} strokeWidth="6" strokeLinecap="round" />
                <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="96" cy="98" r="11" fill="#0F172A" />
                <circle cx="93" cy="94" r="4" fill="#FFFFFF" />
                <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                <circle cx="160" cy="98" r="11" fill="#0F172A" />
                <circle cx="157" cy="94" r="4" fill="#FFFFFF" />
                <path d="M112 128 Q128 114 144 128" fill="none" stroke={mouthInk} strokeWidth="5.5" strokeLinecap="round" />
              </g>
            )}

            {expr === "idle" && (
              <g id="face-idle">
                <path d="M78 74 Q92 67 106 73" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <path d="M150 73 Q164 67 178 74" fill="none" stroke={faceInk} strokeWidth="5.5" strokeLinecap="round" />
                <g className="otty-eye-blink">
                  <circle cx="94" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="96" cy="97" r="12.5" fill="#0F172A" />
                  <circle cx="92" cy="92" r="4.5" fill="#FFFFFF" />
                  <circle cx="100" cy="101" r="2" fill="var(--botColorLight, #7DD3FC)" />
                  <circle cx="162" cy="96" r="19" fill="#FFFFFF" />
                  <circle cx="160" cy="97" r="12.5" fill="#0F172A" />
                  <circle cx="156" cy="92" r="4.5" fill="#FFFFFF" />
                  <circle cx="164" cy="101" r="2" fill="var(--botColorLight, #7DD3FC)" />
                </g>
                <path d="M112 118 Q128 132 144 118" fill="none" stroke={mouthInk} strokeWidth="5.5" strokeLinecap="round" />
              </g>
            )}
          </g>

          <path id="belly-window" d="M82 154 C82 142, 174 142, 174 154 L174 176 C174 198, 154 210, 128 210 C102 210, 82 198, 82 176 Z" fill={"url(#" + bellyGradId + ")"} stroke="var(--botColorLight, #7DD3FC)" strokeWidth="3" />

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
            <circle cx="0" cy="0" r="21" fill={"url(#" + badgeGradId + ")"} stroke="#FEF3C7" strokeWidth="2" />
            <circle cx="0" cy="0" r="17.5" fill="#0F172A" />
            <circle cx="0" cy="-5" r="3" fill="var(--botColorLight, #38BDF8)" />
            <circle cx="-6" cy="1" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
            <circle cx="6" cy="1" r="2.2" fill="var(--botColorLight, #7DD3FC)" />
            <line x1="0" y1="-2" x2="-5" y2="0" stroke="var(--botColorLight, #38BDF8)" strokeWidth="1.5" />
            <line x1="0" y1="-2" x2="5" y2="0" stroke="var(--botColorLight, #38BDF8)" strokeWidth="1.5" />
            <text x="0" y="11" textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, -apple-system, sans-serif" fontSize="6.2" fontWeight="800" letterSpacing="0.4">OTECH</text>
          </g>
        </g>
      </svg>
    </div>
  );
});
