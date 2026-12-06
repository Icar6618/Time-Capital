import { useEffect, useRef, useState } from 'react';

interface VoiceRecorderWidgetProps {
  audioUrl: string | null;
  onChangeAudio: (url: string | null, durationSec?: number) => void;
  label?: string;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function VoiceRecorderWidget({
  audioUrl,
  onChangeAudio,
  label = 'Голосове повідомлення'
}: VoiceRecorderWidgetProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [seconds, setSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startRecording = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        onChangeAudio(url, seconds);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start(250);
      setSeconds(0);
      setStatus('recording');
      clearTimer();
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg('Немає доступу до мікрофона');
    }
  };

  const pauseRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state === 'recording') {
      rec.pause();
      setStatus('paused');
      clearTimer();
    }
  };

  const resumeRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state === 'paused') {
      rec.resume();
      setStatus('recording');
      clearTimer();
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
  };

  const stopRecording = () => {
    clearTimer();
    const rec = recorderRef.current;
    if (rec && (rec.state === 'recording' || rec.state === 'paused')) {
      rec.stop();
    }
    setStatus('idle');
  };

  return (
    <div className="space-y-2">
      {status === 'idle' && !audioUrl && (
        <button
          type="button"
          onClick={startRecording}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-purple-400/35 bg-purple-500/15 px-3 py-2.5 text-[0.76rem] font-extrabold text-purple-100 transition-colors hover:bg-purple-500/25"
        >
          <span>🎙️</span>
          <span>{label}</span>
        </button>
      )}

      {(status === 'recording' || status === 'paused') && (
        <div className="space-y-2 rounded-2xl border border-rose-400/45 bg-rose-950/25 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  status === 'recording' ? 'animate-pulse bg-rose-500' : 'bg-amber-400'
                }`}
              />
              <span className="text-[0.74rem] font-extrabold text-white">
                {status === 'recording' ? 'Йде запис...' : 'На паузі'}
              </span>
            </div>
            <span className="font-mono text-[0.8rem] font-black text-rose-200">
              {formatTimer(seconds)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {status === 'recording' ? (
              <button
                type="button"
                onClick={pauseRecording}
                className="cursor-pointer rounded-xl border border-amber-400/50 bg-amber-500/20 py-2 text-[0.74rem] font-extrabold text-amber-200 hover:bg-amber-500/30"
              >
                ⏸ Пауза
              </button>
            ) : (
              <button
                type="button"
                onClick={resumeRecording}
                className="cursor-pointer rounded-xl border border-emerald-400/50 bg-emerald-500/20 py-2 text-[0.74rem] font-extrabold text-emerald-200 hover:bg-emerald-500/30"
              >
                ▶ Продовжити
              </button>
            )}
            <button
              type="button"
              onClick={stopRecording}
              className="cursor-pointer rounded-xl border border-purple-300/60 bg-purple-600/40 py-2 text-[0.74rem] font-extrabold text-white hover:bg-purple-600/55"
            >
              ⏹ Готово
            </button>
          </div>
        </div>
      )}

      {status === 'idle' && audioUrl && (
        <div className="space-y-2 rounded-2xl border border-purple-400/35 bg-black/45 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[0.72rem] font-extrabold text-purple-200">
              🎙️ Голосове записано (переслухайте)
            </span>
            <button
              type="button"
              onClick={() => onChangeAudio(null)}
              className="cursor-pointer text-[0.7rem] font-bold text-rose-300 hover:underline"
            >
              Видалити ✕
            </button>
          </div>
          <audio src={audioUrl} controls className="h-9 w-full" />
        </div>
      )}

      {errorMsg && <p className="text-[0.7rem] font-semibold text-rose-300">⚠️ {errorMsg}</p>}
    </div>
  );
}
