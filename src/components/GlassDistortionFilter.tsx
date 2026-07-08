import { memo } from "react";

/** SVG filter for liquid glass distortion — mount once at app root */
export const GlassDistortionFilter = memo(function GlassDistortionFilter() {
  return (
    <svg aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden">
      <filter id="glass-distortion">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves={3} result="noise" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale={10}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  );
});
