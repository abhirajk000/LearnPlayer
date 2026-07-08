import { memo } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { THEME_LIST, type ThemeId } from "@/constants/themes";

interface ThemePickerProps {
  value: ThemeId;
  onChange: (themeId: ThemeId) => void;
}

export const ThemePicker = memo(function ThemePicker({ value, onChange }: ThemePickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {THEME_LIST.map((theme) => {
        const selected = theme.id === value;
        const [accent, bg, card] = theme.preview;

        return (
          <motion.button
            key={theme.id}
            type="button"
            onClick={() => onChange(theme.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative flex flex-col rounded-xl border p-2.5 text-left transition-colors"
            style={{
              borderColor: selected ? "var(--accent)" : "var(--border)",
              backgroundColor: selected ? "var(--accent-muted)" : "var(--bg-app)",
              boxShadow: selected ? "0 0 0 1px var(--accent-glow)" : "none",
            }}
          >
            <div className="mb-2 flex gap-1">
              <span className="h-4 flex-1 rounded-md" style={{ backgroundColor: bg }} />
              <span className="h-4 w-4 rounded-full" style={{ backgroundColor: accent }} />
              <span className="h-4 flex-1 rounded-md" style={{ backgroundColor: card }} />
            </div>
            <span className="text-[12px] font-semibold" style={{ color: "var(--text-primary)" }}>
              {theme.name}
            </span>
            <span className="mt-0.5 line-clamp-2 text-[10px] leading-snug" style={{ color: "var(--text-muted)" }}>
              {theme.description}
            </span>
            {selected && (
              <span
                className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full"
                style={{ backgroundColor: "var(--accent)", color: "var(--text-on-accent)" }}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
});
