import { useLayoutEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { applyTheme } from "@/utils/applyTheme";

export function useTheme(): void {
  const theme = useAppStore((s) => s.settings.theme);

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);
}
