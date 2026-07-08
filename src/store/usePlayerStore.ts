import { create } from "zustand";

interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  speed: number;
  speedOpen: boolean;
  controlsVisible: boolean;
  isFullscreen: boolean;
  isPiP: boolean;
  videoUrl: string | null;
  videoMimeType: string;
  isBuffering: boolean;
  hasError: boolean;
  pendingSeek: number | null;
  shouldPlay: boolean;

  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  setSpeed: (speed: number) => void;
  setSpeedOpen: (open: boolean) => void;
  setControlsVisible: (visible: boolean) => void;
  setIsFullscreen: (fullscreen: boolean) => void;
  setIsPiP: (pip: boolean) => void;
  setVideoUrl: (url: string | null) => void;
  setVideoMimeType: (mimeType: string) => void;
  setIsBuffering: (buffering: boolean) => void;
  setHasError: (hasError: boolean) => void;
  setPendingSeek: (time: number | null) => void;
  setShouldPlay: (play: boolean) => void;
  prepareForLesson: () => void;
  reset: () => void;
}

const initialState = {
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 72,
  speed: 1,
  speedOpen: false,
  controlsVisible: true,
  isFullscreen: false,
  isPiP: false,
  videoUrl: null,
  videoMimeType: "video/mp4",
  isBuffering: false,
  hasError: false,
  pendingSeek: null,
  shouldPlay: false,
};

export const usePlayerStore = create<PlayerState>((set) => ({
  ...initialState,

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  setSpeed: (speed) => set({ speed }),
  setSpeedOpen: (speedOpen) => set({ speedOpen }),
  setControlsVisible: (controlsVisible) => set({ controlsVisible }),
  setIsFullscreen: (isFullscreen) => set({ isFullscreen }),
  setIsPiP: (isPiP) => set({ isPiP }),
  setVideoUrl: (videoUrl) => set({ videoUrl, hasError: false }),
  setVideoMimeType: (videoMimeType) => set({ videoMimeType }),
  setIsBuffering: (isBuffering) => set({ isBuffering }),
  setHasError: (hasError) => set({ hasError }),
  setPendingSeek: (pendingSeek) => set({ pendingSeek }),
  setShouldPlay: (shouldPlay) => set({ shouldPlay }),
  prepareForLesson: () =>
    set({
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      isBuffering: true,
      hasError: false,
      pendingSeek: null,
      shouldPlay: false,
      controlsVisible: true,
    }),
  reset: () => set({ ...initialState }),
}));
