'use client';

// MusicPlayer — play/pause button for optional background music.
// Never autoplays (IDEA.md requirement). Uses a hidden <audio> element managed by a ref.

import { useEffect, useRef, useState } from 'react';
import { useInviteLocale } from './InviteLocaleProvider';

interface MusicPlayerProps {
  url: string;
  title?: string;
  loop?: boolean;
}

export function MusicPlayer({
  url,
  title = 'Background music',
  loop = true,
}: MusicPlayerProps) {
  const { s } = useInviteLocale();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Create the audio element lazily so no network request fires on load.
    const audio = new Audio();
    audio.src = url;
    audio.loop = loop;
    audio.preload = 'none';
    audio.addEventListener('ended', () => setPlaying(false));
    audio.addEventListener('error', () => setError(true));
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
    };
  }, [url, loop]);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setError(true);
      }
    }
  }

  if (error) return null;

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      aria-label={`${playing ? s.pauseMusic : s.playMusic}: ${title}`}
      aria-pressed={playing}
      title={playing ? s.pauseMusic : s.playMusic}
      className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-purple-600 text-white shadow-lg hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 transition-transform active:scale-95"
    >
      {playing ? <PauseIcon /> : <PlayIcon />}
    </button>
  );
}

function PlayIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}
