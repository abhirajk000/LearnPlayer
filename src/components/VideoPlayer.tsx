import { memo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  PictureInPicture2,
  Gauge,
  Loader2,
  AlertCircle,
  FolderOpen,
  FileVideo,
  RefreshCw,
} from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { useAppStore } from "@/store/useAppStore";
import { formatTime, clamp } from "@/utils/format";
import { debounce } from "@/utils/debounce";
import { exitPictureInPictureIfNeeded } from "@/utils/media";
import { VIDEO_ASPECT_RATIO } from "@/constants/video";
import { useNativeVideoPlayer } from "@/hooks/useNativeVideoPlayer";

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

function stepPlaybackSpeed(current: number, direction: -1 | 1): number {
  const epsilon = 0.01;
  let index = PLAYBACK_SPEEDS.findIndex((speed) => Math.abs(speed - current) < epsilon);
  if (index === -1) {
    index = PLAYBACK_SPEEDS.findIndex((speed) => speed >= current);
    if (index === -1) index = PLAYBACK_SPEEDS.length - 1;
  }
  const next = Math.min(PLAYBACK_SPEEDS.length - 1, Math.max(0, index + direction));
  return PLAYBACK_SPEEDS[next];
}

function isSlowSpeedShortcut(e: KeyboardEvent): boolean {
  return e.shiftKey && !e.metaKey && !e.altKey && !e.ctrlKey && (e.key === "<" || e.key === ",");
}

function isFastSpeedShortcut(e: KeyboardEvent): boolean {
  return e.shiftKey && !e.metaKey && !e.altKey && !e.ctrlKey && (e.key === ">" || e.key === ".");
}

const playerFrameClass =
  "relative w-full max-w-full shrink-0 overflow-hidden rounded-2xl border shadow-2xl";

function playerFrameStyle() {
  return {
    aspectRatio: VIDEO_ASPECT_RATIO,
    backgroundColor: "var(--player-frame)",
    borderColor: "var(--border)",
    boxShadow: "0 20px 40px -16px var(--shadow-color)",
  } as const;
}

interface PlayerPlaceholderProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  folderPath?: string;
  fileName?: string;
  onRefresh?: () => void;
}

const PlayerPlaceholder = memo(function PlayerPlaceholder({
  icon,
  title,
  description,
  folderPath,
  fileName,
  onRefresh,
}: PlayerPlaceholderProps) {
  return (
    <div className={playerFrameClass} style={playerFrameStyle()}>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 35%, rgba(255,255,255,0.06), transparent 70%), linear-gradient(180deg, rgba(255,255,255,0.03), transparent)",
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-8 py-10 text-center">
        <div
          className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border"
          style={{
            borderColor: "rgba(255,255,255,0.1)",
            backgroundColor: "rgba(255,255,255,0.05)",
          }}
        >
          {icon}
        </div>
        <h3 className="text-[17px] font-semibold text-white/90">{title}</h3>
        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-white/45">{description}</p>

        {folderPath && (
          <div
            className="mt-5 w-full max-w-lg rounded-xl border px-4 py-3 text-left"
            style={{ borderColor: "rgba(255,255,255,0.08)", backgroundColor: "rgba(0,0,0,0.28)" }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">Folder</p>
            <p className="mt-1 break-all font-mono text-[12px] text-white/70">{folderPath}</p>
            {fileName && (
              <>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                  Add this file
                </p>
                <p className="mt-1 break-all text-[13px] font-medium text-white/85">{fileName}</p>
              </>
            )}
          </div>
        )}

        {onRefresh && (
          <button
            onClick={onRefresh}
            className="mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-white transition-colors hover:brightness-110"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh course
          </button>
        )}
      </div>
    </div>
  );
});

interface InnerPlayerProps {
  lessonTitle: string;
  lessonOrder: number;
  moduleName: string;
  videoUrl: string;
  videoMimeType: string;
}

const InnerPlayer = memo(function InnerPlayer({
  lessonTitle,
  lessonOrder,
  moduleName,
  videoUrl,
  videoMimeType,
}: InnerPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    videoRef,
    paused,
    currentTime,
    duration,
    volume,
    muted,
    playbackRate,
    fullscreen,
    pictureInPicture,
    waiting,
    controls,
  } = useNativeVideoPlayer(videoUrl, containerRef);

  const {
    speedOpen,
    controlsVisible,
    hasError,
    setSpeedOpen,
    setControlsVisible,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setVolume,
    setSpeed,
    setIsFullscreen,
    setIsPiP,
    setIsBuffering,
    setHasError,
  } = usePlayerStore();

  const selectedLessonId = useAppStore((s) => s.selectedLessonId);
  const updateLessonProgress = useAppStore((s) => s.updateLessonProgress);
  const handleLessonEnded = useAppStore((s) => s.handleLessonEnded);
  const playNextLesson = useAppStore((s) => s.playNextLesson);
  const playPreviousLesson = useAppStore((s) => s.playPreviousLesson);
  const settingsVolume = useAppStore((s) => s.settings.volume);
  const settingsSpeed = useAppStore((s) => s.settings.playbackSpeed);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const selectLesson = useAppStore((s) => s.selectLesson);

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);
  const playbackSessionRef = useRef(0);
  const playerStateRef = useRef({ currentTime: 0, duration: 0, volume: 1, muted: false, playbackRate: 1 });

  useEffect(() => {
    playerStateRef.current = { currentTime, duration, volume, muted, playbackRate };
  }, [currentTime, duration, volume, muted, playbackRate]);

  useEffect(() => {
    const onVisibility = () => {
      const video = videoRef.current;
      if (!video) return;
      if (document.hidden) video.pause();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [videoRef]);

  const debouncedSaveProgress = useRef(
    debounce((lessonId: string, time: number, dur: number) => {
      if (dur <= 0) return;
      const pct = (time / dur) * 100;
      const { progress, selectedCourseId } = useAppStore.getState();
      const existing =
        selectedCourseId != null
          ? progress.courses[selectedCourseId]?.lessons[lessonId]
          : undefined;
      const completed = existing?.completed ?? false;
      void updateLessonProgress(lessonId, {
        lastPosition: completed ? 0 : time,
        watchPercentage: Math.min(100, pct),
      });
    }, 2000)
  ).current;

  useEffect(() => {
    playbackSessionRef.current += 1;
    initializedRef.current = false;
    setHasError(false);
    setIsBuffering(true);

    return () => {
      playbackSessionRef.current += 1;
      void exitPictureInPictureIfNeeded();
      videoRef.current?.pause();
      setDuration(0);
      setCurrentTime(0);
      setIsBuffering(false);
    };
  }, [videoUrl, setHasError, setIsBuffering, setDuration, setCurrentTime, videoRef]);

  useEffect(() => {
    setIsPlaying(!paused);
  }, [paused, setIsPlaying]);

  useEffect(() => {
    setCurrentTime(currentTime);
  }, [currentTime, setCurrentTime]);

  useEffect(() => {
    if (duration > 0 && Number.isFinite(duration)) {
      setDuration(duration);
      if (selectedLessonId) {
        useAppStore.getState().updateLessonDuration(selectedLessonId, duration);
      }
    }
  }, [duration, selectedLessonId, setDuration]);

  useEffect(() => {
    setIsFullscreen(fullscreen);
  }, [fullscreen, setIsFullscreen]);

  useEffect(() => {
    setIsPiP(pictureInPicture);
  }, [pictureInPicture, setIsPiP]);

  useEffect(() => {
    setIsBuffering(waiting);
  }, [waiting, setIsBuffering]);

  useEffect(() => {
    if (selectedLessonId && duration > 0) {
      debouncedSaveProgress(selectedLessonId, currentTime, duration);
    }
  }, [currentTime, duration, selectedLessonId, debouncedSaveProgress]);

  const resetHideTimer = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (!paused) {
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), 3000);
    }
  }, [paused, setControlsVisible]);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [paused, resetHideTimer]);

  const displayVolume = muted ? 0 : Math.round(volume * 100);
  const VolumeIcon = displayVolume === 0 ? VolumeX : displayVolume < 50 ? Volume1 : Volume2;
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const storeDuration = usePlayerStore((s) => s.duration);
  const effectiveDuration = duration > 0 ? duration : storeDuration;
  const progress = effectiveDuration > 0 ? (currentTime / effectiveDuration) * 100 : 0;
  const showBuffering = waiting || (isBuffering && !hasError && effectiveDuration === 0);

  useEffect(() => {
    if (fullscreen) {
      setControlsVisible(true);
      resetHideTimer();
    }
  }, [fullscreen, resetHideTimer, setControlsVisible]);

  const toggleFullscreen = () => controls.toggleFullscreen();
  const togglePlay = () => controls.togglePaused();

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (effectiveDuration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    controls.seek((pct / 100) * effectiveDuration);
  };

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    const vol = pct / 100;
    controls.changeVolume(vol);
    if (vol > 0 && muted) controls.unmute();
    setVolume(pct);
    void updateSettings({ volume: pct });
  };

  const handleSpeedChange = useCallback((s: number) => {
    controls.changePlaybackRate(s);
    setSpeed(s);
    setSpeedOpen(false);
    void updateSettings({ playbackSpeed: s });
  }, [controls, setSpeed, setSpeedOpen, updateSettings]);

  const handleRetry = () => {
    if (!selectedLessonId) return;
    setHasError(false);
    void selectLesson(selectedLessonId, { autoPlay: true });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      const { currentTime: t, duration: d, volume: v, muted: m, playbackRate: rate } =
        playerStateRef.current;

      if (isSlowSpeedShortcut(e)) {
        e.preventDefault();
        handleSpeedChange(stepPlaybackSpeed(rate, -1));
        return;
      }

      if (isFastSpeedShortcut(e)) {
        e.preventDefault();
        handleSpeedChange(stepPlaybackSpeed(rate, 1));
        return;
      }

      switch (e.key) {
        case " ":
        case "k":
          e.preventDefault();
          controls.togglePaused();
          break;
        case "ArrowLeft":
          e.preventDefault();
          controls.seek(Math.max(0, t - 5));
          break;
        case "ArrowRight":
          e.preventDefault();
          controls.seek(Math.min(d, t + 5));
          break;
        case "ArrowUp":
          e.preventDefault();
          controls.changeVolume(Math.min(1, v + 0.05));
          break;
        case "ArrowDown":
          e.preventDefault();
          controls.changeVolume(Math.max(0, v - 0.05));
          break;
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
        case "m":
          e.preventDefault();
          m ? controls.unmute() : controls.mute();
          break;
        case "n":
          e.preventDefault();
          void playNextLesson();
          break;
        case "p":
          e.preventDefault();
          void playPreviousLesson();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [controls, playNextLesson, playPreviousLesson, toggleFullscreen, handleSpeedChange]);

  useEffect(() => {
    const flush = () => {
      const { selectedLessonId } = useAppStore.getState();
      const { currentTime: t, duration: d } = usePlayerStore.getState();
      if (!selectedLessonId || d <= 0) return;
      const pct = (t / d) * 100;
      const { progress, selectedCourseId } = useAppStore.getState();
      const completed =
        selectedCourseId != null
          ? progress.courses[selectedCourseId]?.lessons[selectedLessonId]?.completed ?? false
          : false;
      void updateLessonProgress(selectedLessonId, {
        lastPosition: completed ? 0 : t,
        watchPercentage: Math.min(100, pct),
      });
    };
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("beforeunload", flush);
      flush();
    };
  }, [updateLessonProgress]);

  const initPlayback = useCallback(() => {
    const session = playbackSessionRef.current;
    if (initializedRef.current) return;

    initializedRef.current = true;
    setIsBuffering(false);

    const { pendingSeek, shouldPlay } = usePlayerStore.getState();
    controls.changeVolume(settingsVolume / 100);
    controls.changePlaybackRate(settingsSpeed);

    if (pendingSeek !== null && pendingSeek > 0) {
      controls.seek(pendingSeek);
      usePlayerStore.getState().setPendingSeek(null);
    }

    if (shouldPlay && session === playbackSessionRef.current) {
      controls.play();
      usePlayerStore.getState().setShouldPlay(false);
    }
  }, [controls, settingsVolume, settingsSpeed, setIsBuffering]);

  return (
    <div
      ref={containerRef}
      className="group/player video-chrome relative w-full max-w-full shrink-0 overflow-hidden rounded-2xl border shadow-2xl"
      style={{
        aspectRatio: VIDEO_ASPECT_RATIO,
        backgroundColor: "var(--player-frame)",
        borderColor: "var(--border)",
        boxShadow: "0 20px 40px -16px var(--shadow-color)",
      }}
      onMouseMove={resetHideTimer}
      onMouseLeave={() => !paused && !fullscreen && setControlsVisible(false)}
      onDoubleClick={toggleFullscreen}
    >
      <video
        ref={videoRef}
        key={videoUrl}
        className="absolute inset-0 z-0 h-full w-full bg-black object-contain"
        playsInline
        preload="metadata"
        onCanPlay={initPlayback}
        onEnded={() => handleLessonEnded()}
        onError={(e) => {
          const code = e.currentTarget.error?.code;
          if (code === MediaError.MEDIA_ERR_ABORTED) return;
          setHasError(true);
          setIsBuffering(false);
          useAppStore.setState({ error: "Unable to play this video file." });
        }}
      >
        <source src={videoUrl} type={videoMimeType} />
      </video>

      {/* Top bar */}
      <AnimatePresence>
        {(controlsVisible || paused) && !hasError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3"
            style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.65), transparent)" }}
          >
            <div
              className="pointer-events-auto max-w-[min(70%,420px)] truncate rounded-full px-3 py-1 text-[13px] font-medium text-white backdrop-blur-sm"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            >
              {lessonTitle}
            </div>
            <motion.button
              onClick={toggleFullscreen}
              whileHover={{ scale: 1.08, backgroundColor: "rgba(255,255,255,0.12)" }}
              whileTap={{ scale: 0.92 }}
              className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
            >
              {fullscreen ? (
                <Minimize className="h-4 w-4 text-white" />
              ) : (
                <Maximize className="h-4 w-4 text-white" />
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBuffering && !hasError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center"
            style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
          >
            <div
              className="flex items-center gap-2 rounded-full px-4 py-2 backdrop-blur-md"
              style={{ backgroundColor: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <Loader2 className="h-4 w-4 animate-spin text-white/80" />
              <span className="text-[12px] text-white/70">Loading video...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hasError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3"
            style={{ backgroundColor: "rgba(11,12,13,0.92)" }}
          >
            <AlertCircle className="h-10 w-10 text-red-400/80" />
            <p className="text-[13px] text-white/60">Could not play this video</p>
            <button
              onClick={handleRetry}
              className="rounded-full px-4 py-1.5 text-[12px] font-medium text-white"
              style={{ backgroundColor: "var(--accent)" }}
            >
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paused && !hasError && !showBuffering && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={togglePlay}
            className="absolute left-1/2 top-1/2 z-10 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-md"
            style={{
              backgroundColor: "rgba(0,0,0,0.45)",
              border: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            <Play className="ml-1 h-8 w-8 fill-white text-white" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom overlay controls — YouTube style */}
      <AnimatePresence>
        {(controlsVisible || paused) && !hasError && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="video-controls-bar absolute inset-x-0 bottom-0 z-10 px-3 pb-2 pt-10"
          >
            {/* Progress bar */}
            <div className="mb-2 flex justify-end px-1">
              <span className="shrink-0 text-[13px] font-medium tabular-nums text-white">
                {formatTime(currentTime)}
                <span className="video-time-muted">
                  {" "}
                  / {effectiveDuration > 0 ? formatTime(effectiveDuration) : "--:--"}
                </span>
              </span>
            </div>

            <div
              className="video-progress-track group/progress relative mb-2 h-1 cursor-pointer rounded-full transition-all hover:h-1.5"
              onClick={handleSeek}
            >
              <div
                className="video-progress-fill absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${progress}%` }}
              />
              <div
                className="video-progress-thumb absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full opacity-0 transition-opacity group-hover/progress:opacity-100"
                style={{ left: `calc(${progress}% - 6px)` }}
              />
            </div>

            {/* Control buttons */}
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-0.5">
                <motion.button
                  onClick={() => void playPreviousLesson()}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15"
                >
                  <SkipBack className="h-4 w-4 fill-white text-white" />
                </motion.button>

                <motion.button
                  onClick={togglePlay}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={paused ? "Play" : "Pause"}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15"
                >
                  {paused ? (
                    <Play className="h-5 w-5 fill-white text-white" />
                  ) : (
                    <Pause className="h-5 w-5 fill-white text-white" />
                  )}
                </motion.button>

                <motion.button
                  onClick={() => void playNextLesson()}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15"
                >
                  <SkipForward className="h-4 w-4 fill-white text-white" />
                </motion.button>

                <div className="ml-1 flex items-center gap-1.5">
                  <motion.button
                    onClick={() => (muted ? controls.unmute() : controls.mute())}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15"
                  >
                    <VolumeIcon className="h-4 w-4 text-white" />
                  </motion.button>
                  <div
                    className="video-progress-track hidden h-1 w-16 cursor-pointer rounded-full sm:block"
                    onClick={handleVolumeClick}
                  >
                    <div
                      className="video-volume-fill h-full rounded-full"
                      style={{ width: `${displayVolume}%` }}
                    />
                  </div>
                </div>

                <div className="relative ml-1">
                  <motion.button
                    onClick={() => setSpeedOpen(!speedOpen)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-8 items-center gap-1 rounded px-2 text-[12px] font-medium text-white hover:bg-white/15"
                  >
                    <Gauge className="h-3.5 w-3.5 text-white" />
                    {playbackRate}x
                  </motion.button>
                  <AnimatePresence>
                    {speedOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="absolute bottom-10 left-0 z-50 flex flex-col overflow-hidden rounded-lg border p-1 backdrop-blur-xl"
                        style={{ borderColor: "rgba(255,255,255,0.1)", backgroundColor: "rgba(20,20,20,0.95)" }}
                      >
                        {PLAYBACK_SPEEDS.map((s) => (
                          <button
                            key={s}
                            onClick={() => handleSpeedChange(s)}
                            className="rounded px-3 py-1.5 text-left text-[12px] text-white/80 hover:bg-white/10 hover:text-white"
                            style={s === playbackRate ? { color: "#5AC8FA" } : undefined}
                          >
                            {s}x
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center gap-0.5">
                <motion.button
                  onClick={() => controls.togglePictureInPicture()}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15"
                >
                  <PictureInPicture2 className="h-4 w-4 text-white" />
                </motion.button>
                <motion.button
                  onClick={toggleFullscreen}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15"
                >
                  {fullscreen ? (
                    <Minimize className="h-4 w-4 text-white" />
                  ) : (
                    <Maximize className="h-4 w-4 text-white" />
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

interface VideoPlayerProps {
  lessonTitle: string;
  lessonOrder: number;
  moduleName: string;
}

export const VideoPlayer = memo(function VideoPlayer({
  lessonTitle,
  lessonOrder,
  moduleName,
}: VideoPlayerProps) {
  const videoUrl = usePlayerStore((s) => s.videoUrl);
  const videoMimeType = usePlayerStore((s) => s.videoMimeType);
  const currentLesson = useAppStore((s) => s.getCurrentLesson());
  const course = useAppStore((s) => s.getCurrentCourse());
  const lessons = useAppStore((s) => s.lessons);
  const refreshCourse = useAppStore((s) => s.refreshCourse);

  const handleRefresh = useCallback(() => {
    void refreshCourse();
  }, [refreshCourse]);

  if (videoUrl) {
    return (
      <InnerPlayer
        key={videoUrl}
        videoUrl={videoUrl}
        videoMimeType={videoMimeType}
        lessonTitle={lessonTitle}
        lessonOrder={lessonOrder}
        moduleName={moduleName}
      />
    );
  }

  if (currentLesson && !currentLesson.videoAvailable) {
    return (
      <PlayerPlaceholder
        icon={<FileVideo className="h-8 w-8 text-amber-300/90" />}
        title="Video not in folder"
        description="Copy this lesson file into your course folder, then refresh."
        folderPath={course?.path}
        fileName={currentLesson.videoFile ?? currentLesson.title}
        onRefresh={handleRefresh}
      />
    );
  }

  const hasLessons = lessons.length > 0;
  const hasAvailableVideo = lessons.some((lesson) => lesson.videoAvailable);

  if (course && hasLessons && !hasAvailableVideo) {
    return (
      <PlayerPlaceholder
        icon={<FolderOpen className="h-8 w-8 text-amber-300/90" />}
        title="Please add Video in Folder"
        description="Copy your lesson videos (.mp4, .mov, etc.) into this folder, then refresh the course."
        folderPath={course.path}
        onRefresh={handleRefresh}
      />
    );
  }

  if (!currentLesson) {
    return (
      <PlayerPlaceholder
        icon={<Play className="ml-1 h-8 w-8 text-white/25" />}
        title="Select a lesson"
        description="Choose a lesson from the sidebar to start watching."
      />
    );
  }

  return (
    <PlayerPlaceholder
      icon={<Loader2 className="h-8 w-8 animate-spin text-white/50" />}
      title="Loading video"
      description="Preparing playback..."
    />
  );
});
