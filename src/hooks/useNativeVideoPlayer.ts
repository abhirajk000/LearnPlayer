import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ipcService } from "@/services/ipc";

interface NativeVideoControls {
  togglePaused: () => void;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  changeVolume: (volume: number) => void;
  mute: () => void;
  unmute: () => void;
  changePlaybackRate: (rate: number) => void;
  toggleFullscreen: () => void;
  togglePictureInPicture: () => void;
}

export function useNativeVideoPlayer(
  videoUrl: string,
  _containerRef: RefObject<HTMLDivElement | null>
) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [pictureInPicture, setPictureInPicture] = useState(false);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    void ipcService.isWindowFullscreen().then(setFullscreen);
    return ipcService.onWindowFullscreenChanged(setFullscreen);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setPaused(false);
    const onPause = () => setPaused(true);
    const onTimeUpdate = () => setCurrentTime(video.currentTime);
    const onDurationChange = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
      }
    };
    const onVolumeChange = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };
    const onRateChange = () => setPlaybackRate(video.playbackRate);
    const onWaiting = () => setWaiting(true);
    const onPlaying = () => setWaiting(false);
    const onCanPlay = () => setWaiting(false);
    const onEnterPiP = () => setPictureInPicture(true);
    const onLeavePiP = () => setPictureInPicture(false);

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("loadedmetadata", onDurationChange);
    video.addEventListener("volumechange", onVolumeChange);
    video.addEventListener("ratechange", onRateChange);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("canplay", onCanPlay);
    video.addEventListener("enterpictureinpicture", onEnterPiP);
    video.addEventListener("leavepictureinpicture", onLeavePiP);

    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("loadedmetadata", onDurationChange);
      video.removeEventListener("volumechange", onVolumeChange);
      video.removeEventListener("ratechange", onRateChange);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("enterpictureinpicture", onEnterPiP);
      video.removeEventListener("leavepictureinpicture", onLeavePiP);
    };
  }, [videoUrl]);

  const toggleFullscreen = useCallback(() => {
    void ipcService.toggleWindowFullscreen().then(setFullscreen);
  }, []);

  const togglePaused = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  }, []);

  const play = useCallback(() => {
    void videoRef.current?.play();
  }, []);

  const pause = useCallback(() => {
    videoRef.current?.pause();
  }, []);

  const seek = useCallback((time: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(time)) return;
    video.currentTime = time;
    setCurrentTime(time);
  }, []);

  const changeVolume = useCallback((value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = value;
    if (value > 0 && video.muted) video.muted = false;
  }, []);

  const mute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
  }, []);

  const unmute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
  }, []);

  const changePlaybackRate = useCallback((rate: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = rate;
  }, []);

  const togglePictureInPicture = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (document.pictureInPictureElement === video) {
      void document.exitPictureInPicture();
    } else {
      void video.requestPictureInPicture();
    }
  }, []);

  const controls: NativeVideoControls = useMemo(
    () => ({
      togglePaused,
      play,
      pause,
      seek,
      changeVolume,
      mute,
      unmute,
      changePlaybackRate,
      toggleFullscreen,
      togglePictureInPicture,
    }),
    [
      togglePaused,
      play,
      pause,
      seek,
      changeVolume,
      mute,
      unmute,
      changePlaybackRate,
      toggleFullscreen,
      togglePictureInPicture,
    ]
  );

  return {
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
  };
};
