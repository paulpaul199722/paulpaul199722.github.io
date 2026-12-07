import { useCallback, useEffect, useRef, useState } from 'react';

export type RecorderStatus =
  | 'idle'
  | 'recording'
  | 'recorded'
  | 'unsupported'
  | 'denied';

export interface UseRecorderReturn {
  status: RecorderStatus;
  audioUrl: string | null;
  audioBlob: Blob | null;
  remainingSec: number;
  elapsedSec: number;
  formattedRemaining: string;
  errorMessage: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  resetRecording: () => void;
}

const DEFAULT_MAX_DURATION_SEC = 60;

function checkRecorderSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const secs = String(clamped % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function pickSupportedMimeType(): string | undefined {
  if (
    typeof MediaRecorder === 'undefined' ||
    typeof MediaRecorder.isTypeSupported !== 'function'
  ) {
    return undefined;
  }

  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];

  return candidates.find((mime) => MediaRecorder.isTypeSupported(mime));
}

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = 'name' in err ? String(err.name) : '';
  return (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'SecurityError'
  );
}

/**
 * Local-only 1-minute Speaking practice recorder built on `MediaRecorder`.
 * Stores audio strictly in an in-memory Blob / Object URL with automatic cleanup.
 */
export function useRecorder(
  maxDurationSec = DEFAULT_MAX_DURATION_SEC,
): UseRecorderReturn {
  const safeDuration = Math.max(1, Math.floor(maxDurationSec));
  const supported = checkRecorderSupport();

  const [status, setStatus] = useState<RecorderStatus>(() =>
    supported ? 'idle' : 'unsupported',
  );
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(safeDuration);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const objectUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const startingRef = useRef(false);

  const clearCountdown = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopStreamTracks = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  }, []);

  const revokeCurrentAudioUrl = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    clearCountdown();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      stopStreamTracks();
    }
  }, [clearCountdown, stopStreamTracks]);

  const resetRecording = useCallback(() => {
    clearCountdown();
    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;

    if (recorder) {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;
      if (recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          // Ignore recorder stop errors during reset teardown.
        }
      }
    }

    stopStreamTracks();
    revokeCurrentAudioUrl();
    chunksRef.current = [];
    startingRef.current = false;

    if (mountedRef.current) {
      setAudioUrl(null);
      setAudioBlob(null);
      setRemainingSec(safeDuration);
      setElapsedSec(0);
      setErrorMessage(null);
      setStatus(checkRecorderSupport() ? 'idle' : 'unsupported');
    }
  }, [clearCountdown, revokeCurrentAudioUrl, safeDuration, stopStreamTracks]);

  const startRecording = useCallback(async () => {
    if (!checkRecorderSupport()) {
      if (mountedRef.current) {
        setStatus('unsupported');
        setErrorMessage('此瀏覽器暫不支援錄音功能。');
      }
      return;
    }

    if (startingRef.current || mediaRecorderRef.current?.state === 'recording') {
      return;
    }

    startingRef.current = true;
    setErrorMessage(null);
    revokeCurrentAudioUrl();
    setAudioUrl(null);
    setAudioBlob(null);
    setRemainingSec(safeDuration);
    setElapsedSec(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      if (!mountedRef.current) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        return;
      }

      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        clearCountdown();
        stopStreamTracks();
        mediaRecorderRef.current = null;

        if (!mountedRef.current) {
          chunksRef.current = [];
          return;
        }

        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        chunksRef.current = [];

        revokeCurrentAudioUrl();
        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;

        setAudioBlob(blob);
        setAudioUrl(url);
        setStatus('recorded');
      };

      recorder.onerror = () => {
        clearCountdown();
        stopStreamTracks();
        mediaRecorderRef.current = null;
        chunksRef.current = [];
        if (mountedRef.current) {
          setErrorMessage('錄音過程中發生錯誤，請再試一次。');
          setStatus('idle');
        }
      };

      recorder.start();
      setStatus('recording');

      let elapsed = 0;
      timerRef.current = setInterval(() => {
        elapsed += 1;
        const nextRemaining = Math.max(0, safeDuration - elapsed);
        if (mountedRef.current) {
          setElapsedSec(Math.min(safeDuration, elapsed));
          setRemainingSec(nextRemaining);
        }
        if (nextRemaining <= 0) {
          stopRecording();
        }
      }, 1000);
    } catch (err) {
      stopStreamTracks();
      if (mountedRef.current) {
        if (isPermissionDeniedError(err)) {
          setStatus('denied');
          setErrorMessage('未獲咪高峰權限，請喺瀏覽器設定允許後再試（錄音只留喺本機）。');
        } else {
          setStatus('idle');
          setErrorMessage('無法啟動咪高峰，請檢查裝置音訊設定。');
        }
      }
    } finally {
      startingRef.current = false;
    }
  }, [
    clearCountdown,
    revokeCurrentAudioUrl,
    safeDuration,
    stopRecording,
    stopStreamTracks,
  ]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearCountdown();
      const recorder = mediaRecorderRef.current;
      mediaRecorderRef.current = null;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop();
          } catch {
            // Ignore cleanup error on unmount.
          }
        }
      }
      stopStreamTracks();
      revokeCurrentAudioUrl();
    };
  }, [clearCountdown, revokeCurrentAudioUrl, stopStreamTracks]);

  return {
    status,
    audioUrl,
    audioBlob,
    remainingSec,
    elapsedSec,
    formattedRemaining: formatTimer(remainingSec),
    errorMessage,
    startRecording,
    stopRecording,
    resetRecording,
  };
}
