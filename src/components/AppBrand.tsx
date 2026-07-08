import { memo } from "react";
import learnPlayerLogo from "@/assets/learn-player.png";
import { APP_NAME } from "@/constants/app";

export const AppBrand = memo(function AppBrand() {
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-[9px]"
        style={{
          background: "linear-gradient(145deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
          boxShadow: "0 4px 14px rgba(220, 38, 38, 0.22), 0 0 0 1px rgba(255,255,255,0.08)",
        }}
      >
        <img
          src={learnPlayerLogo}
          alt={APP_NAME}
          width={36}
          height={36}
          className="h-full w-full object-contain p-0.5"
          draggable={false}
          loading="lazy"
          decoding="async"
        />
      </div>
      <span className="text-gradient-apple text-[13px] font-semibold tracking-tight">{APP_NAME}</span>
    </div>
  );
});
