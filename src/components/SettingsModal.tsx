import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ThemePicker } from "@/components/ThemePicker";
import type { ThemeId } from "@/constants/themes";
import { useAppStore } from "@/store/useAppStore";

export const SettingsModal = memo(function SettingsModal() {
  const settingsOpen = useAppStore((s) => s.settingsOpen);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const selectCoursesFolder = useAppStore((s) => s.selectCoursesFolder);
  const refreshCourse = useAppStore((s) => s.refreshCourse);

  return (
    <AnimatePresence>
      {settingsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
          onClick={() => setSettingsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="glass-panel glass-panel--rounded surface-popover relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-6"
            style={{ borderColor: "var(--border)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-white">Settings</h2>
              <motion.button
                onClick={() => setSettingsOpen(false)}
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.06)" }}
                whileTap={{ scale: 0.95 }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-[12px] font-medium text-white/45">Default Courses Folder</label>
                <div className="mt-2 flex items-center gap-2">
                  <div
                    className="flex-1 truncate rounded-xl border px-3 py-2 text-[12px] text-white/70"
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-app)" }}
                  >
                    {settings.coursesFolder ?? "Not set"}
                  </div>
                  <motion.button
                    onClick={() => void selectCoursesFolder()}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="shrink-0 rounded-full px-3.5 py-2 text-[12px] font-medium text-white"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    Browse
                  </motion.button>
                  <motion.button
                    onClick={() => void refreshCourse()}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="shrink-0 rounded-full border px-3.5 py-2 text-[12px] font-medium"
                    style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
                  >
                    Refresh
                  </motion.button>
                </div>
              </div>

              <div>
                <label className="text-[12px] font-medium text-white/45">Default Playback Speed</label>
                <select
                  value={settings.playbackSpeed}
                  onChange={(e) => void updateSettings({ playbackSpeed: parseFloat(e.target.value) })}
                  className="mt-2 w-full rounded-xl border px-3 py-2 text-[13px] text-white focus:outline-none"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-app)" }}
                >
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                    <option key={s} value={s}>
                      {s}x
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-[13px] text-white/75">Auto Next Lesson</span>
                <input
                  type="checkbox"
                  checked={settings.autoNext}
                  onChange={(e) => void updateSettings({ autoNext: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-[13px] text-white/75">Resume Playback</span>
                <input
                  type="checkbox"
                  checked={settings.autoResume}
                  onChange={(e) => void updateSettings({ autoResume: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
              </label>

              <div>
                <label className="text-[12px] font-medium text-white/45">Appearance</label>
                <p className="mt-1 text-[11px] text-white/35">Choose from 14 built-in themes</p>
                <div className="mt-3">
                  <ThemePicker
                    value={settings.theme}
                    onChange={(themeId: ThemeId) => void updateSettings({ theme: themeId })}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
