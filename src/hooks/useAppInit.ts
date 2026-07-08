import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { ipcService } from "@/services/ipc";

export function useAppInit(): { isLoading: boolean; error: string | null } {
  const initialize = useAppStore((s) => s.initialize);
  const isLoading = useAppStore((s) => s.isLoading);
  const error = useAppStore((s) => s.error);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    const unsubscribe = ipcService.onDurationUpdated(({ lessonId, durationSeconds }) => {
      useAppStore.getState().updateLessonDuration(lessonId, durationSeconds);
    });
    return unsubscribe;
  }, []);

  return { isLoading, error };
}
