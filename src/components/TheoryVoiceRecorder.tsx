import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Mic, Pause, Play, Square } from "lucide-react";

function pickMimeType(): string | undefined {
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return types.find((type) => MediaRecorder.isTypeSupported(type));
}

interface TheoryVoiceRecorderProps {
  onHasRecordingChange?: (hasRecording: boolean) => void;
}

export const TheoryVoiceRecorder = memo(function TheoryVoiceRecorder({
  onHasRecordingChange,
}: TheoryVoiceRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const revokeUrl = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlaying(false);
  }, []);

  const cleanup = useCallback(() => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    stopPlayback();
    audioRef.current = null;
    revokeUrl();
    setRecording(false);
    setAudioUrl(null);
    setError(null);
  }, [revokeUrl, stopPlayback]);

  useEffect(() => {
    onHasRecordingChange?.(Boolean(audioUrl));
  }, [audioUrl, onHasRecordingChange]);

  useEffect(() => cleanup, [cleanup]);

  const startRecording = async () => {
    try {
      setError(null);
      stopPlayback();
      revokeUrl();
      setAudioUrl(null);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = pickMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || mimeType || "audio/webm",
        });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          urlRef.current = url;
          setAudioUrl(url);
        }
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      setError("Mic unavailable");
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    setRecording(false);
  };

  const toggleRecord = () => {
    if (recording) stopRecording();
    else void startRecording();
  };

  const togglePlay = () => {
    if (!audioUrl) return;

    if (!audioRef.current || audioRef.current.src !== audioUrl) {
      audioRef.current?.pause();
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setPlaying(false);
    }

    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      return;
    }

    void audioRef.current.play().catch(() => setError("Playback failed"));
    setPlaying(true);
  };

  return (
    <div className="theory-voice-recorder flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={toggleRecord}
        title={recording ? "Stop recording" : "Record answer"}
        aria-label={recording ? "Stop recording" : "Record answer"}
        className={[
          "theory-voice-btn",
          recording ? "theory-voice-btn--recording" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {recording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-4 w-4" />}
      </button>

      <button
        type="button"
        onClick={togglePlay}
        disabled={!audioUrl || recording}
        title={playing ? "Pause playback" : "Play recording"}
        aria-label={playing ? "Pause playback" : "Play recording"}
        className="theory-voice-btn theory-voice-btn--play"
      >
        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>

      {recording && (
        <span className="theory-voice-status" aria-live="polite">
          Rec
        </span>
      )}
      {!recording && audioUrl && !error && (
        <span className="theory-voice-status theory-voice-status--saved">Saved</span>
      )}
      {error && (
        <span className="theory-voice-status theory-voice-status--error" title={error}>
          !
        </span>
      )}
    </div>
  );
});
