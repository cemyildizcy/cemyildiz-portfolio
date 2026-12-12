"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";

export interface VideoChapter {
  time: number;
  label: string;
}

interface ExoMindVideoPlayerProps {
  src: string;
  poster: string;
  defaultDuration?: number;
  chapters?: readonly VideoChapter[];
  playLabel: string;
  pauseLabel: string;
  replayLabel?: string;
  badgeText?: string;
  compact?: boolean;
  className?: string;
}

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

function formatTime(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ExoMindVideoPlayer({
  src,
  poster,
  defaultDuration = 60,
  chapters = [],
  playLabel,
  pauseLabel,
  replayLabel = "Replay",
  badgeText,
  compact = false,
  className = "",
}: ExoMindVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scrubRef = useRef<HTMLDivElement | null>(null);
  const volRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const [playing, setPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(defaultDuration);
  const [bufferedPct, setBufferedPct] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hoverTime, setHoverTime] = useState<{ pct: number; sec: number } | null>(null);

  const resetIdleTimer = useCallback(() => {
    setControlsVisible(true);
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setControlsVisible(false);
      }
    }, 2600);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      if (v.ended) {
        v.currentTime = 0;
        setCurrentTime(0);
      }
      v.muted = muted;
      v.volume = volume;
      v.playbackRate = playbackRate;
      void v.play();
      setPlaying(true);
      setHasEnded(false);
      resetIdleTimer();
    } else {
      v.pause();
      setPlaying(false);
      setControlsVisible(true);
    }
  }, [muted, volume, playbackRate, resetIdleTimer]);

  const seekTo = useCallback(
    (sec: number) => {
      const v = videoRef.current;
      if (!v) return;
      const clamped = Math.max(0, Math.min(duration || defaultDuration, sec));
      v.currentTime = clamped;
      setCurrentTime(clamped);
      resetIdleTimer();
    },
    [duration, defaultDuration, resetIdleTimer]
  );

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !muted;
    v.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted && volume === 0) {
      v.volume = 0.8;
      setVolume(0.8);
    }
    resetIdleTimer();
  }, [muted, volume, resetIdleTimer]);

  const updateVolumeFromClientX = (clientX: number) => {
    const el = volRef.current;
    const v = videoRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setVolume(ratio);
    setMuted(ratio === 0);
    if (v) {
      v.volume = ratio;
      v.muted = ratio === 0;
    }
  };

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
    resetIdleTimer();
  };

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (videoRef.current && "webkitEnterFullscreen" in videoRef.current) {
          (videoRef.current as HTMLVideoElement & { webkitEnterFullscreen: () => void }).webkitEnterFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser fullscreen denial
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLButtonElement && e.key === "Enter") return;
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      void toggleFullscreen();
    } else if (e.key === "m" || e.key === "M") {
      e.preventDefault();
      toggleMute();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekTo(currentTime + 5);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekTo(currentTime - 5);
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = muted ? 0 : volume;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseMove={resetIdleTimer}
      onTouchStart={resetIdleTimer}
      onMouseLeave={() => {
        setHoverTime(null);
        if (playing) setControlsVisible(false);
      }}
      aria-label="ExoMind Cinema Video Player"
      className={`group relative overflow-hidden bg-[#0A0B0E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${className}`}
    >
      {/* 16:9 Video Stage */}
      <div className="relative aspect-video w-full bg-[#0A0B0E]">
        <video
          key={src}
          ref={videoRef}
          autoPlay={false}
          loop={false}
          playsInline
          muted={muted}
          preload="metadata"
          poster={poster}
          src={src}
          onClick={togglePlay}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (d && Number.isFinite(d)) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            setCurrentTime(v.currentTime);
            if (v.duration && Number.isFinite(v.duration)) {
              setDuration(v.duration);
              if (v.buffered.length > 0) {
                const end = v.buffered.end(v.buffered.length - 1);
                setBufferedPct(Math.min(100, (end / v.duration) * 100));
              }
            }
          }}
          onEnded={(e) => {
            e.currentTarget.pause();
            setPlaying(false);
            setHasEnded(true);
            setControlsVisible(true);
          }}
          className="h-full w-full object-cover cursor-pointer"
        />

        {/* Center Play / Watch Again Overlay when Paused or Ended */}
        {!playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={hasEnded ? replayLabel : playLabel}
            className={`absolute inset-0 flex items-center justify-center transition-colors cursor-pointer ${
              hasEnded
                ? "bg-[#040507]/20 hover:bg-[#040507]/10"
                : "bg-[#040507]/30 hover:bg-[#040507]/15"
            }`}
          >
            <span className="inline-flex items-center gap-3 bg-[#FFFFFF] text-[#0A0B0E] font-bold text-[0.86rem] px-5 sm:px-6 py-3 rounded-full shadow-lg transition-transform duration-200 group-hover:scale-[1.03]">
              {hasEnded ? (
                <RotateCcw className="h-4 w-4 text-[#2563EB]" />
              ) : (
                <Play className="h-4 w-4 fill-current text-[#2563EB]" />
              )}
              <span>{hasEnded ? replayLabel : playLabel}</span>
              {!hasEnded && badgeText && !compact && (
                <span className="hidden sm:inline text-[0.74rem] font-medium text-[#6B7280] pl-2 border-l border-[#E5E7EB]">
                  {badgeText}
                </span>
              )}
            </span>
          </button>
        )}

        {/* Auto-Hiding Bottom Control Bar Overlay */}
        <div
          className={`absolute inset-x-0 bottom-0 pt-10 pb-3 px-4 sm:px-5 transition-opacity duration-250 ${
            controlsVisible || !playing ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(4,5,7,0) 0%, rgba(4,5,7,0.78) 45%, rgba(4,5,7,0.95) 100%)",
            fontFamily: "var(--font-exomind-mono), monospace",
          }}
        >
          {/* Interactive Scrub Bar + Hover Preview + Chapter Dots */}
          <div
            ref={scrubRef}
            role="slider"
            tabIndex={0}
            aria-label="Video timeline"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onPointerDown={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              seekTo(ratio * duration);
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              setHoverTime({ pct: ratio * 100, sec: ratio * duration });
            }}
            onMouseLeave={() => setHoverTime(null)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.stopPropagation();
                seekTo(currentTime + 5);
              } else if (e.key === "ArrowLeft") {
                e.stopPropagation();
                seekTo(currentTime - 5);
              }
            }}
            className="relative h-5 flex items-center cursor-pointer mb-1.5"
          >
            {/* Hover Time Preview Pill */}
            {hoverTime && (
              <div
                style={{ left: `${Math.max(4, Math.min(96, hoverTime.pct))}%` }}
                className="pointer-events-none absolute -top-7 -translate-x-1/2 bg-[#0A0B0E] border border-white/[0.18] text-[#FFFFFF] text-[0.65rem] px-1.5 py-0.5 rounded-[3px] tabular-nums"
              >
                {formatTime(hoverTime.sec)}
              </div>
            )}

            {/* Track Base + Buffered + Progress */}
            <div className="relative h-[4px] w-full bg-white/[0.18] rounded-full overflow-hidden">
              <div
                style={{ width: `${bufferedPct}%` }}
                className="absolute inset-y-0 left-0 bg-white/[0.22]"
              />
              <div
                style={{ width: `${progressPct}%` }}
                className="absolute inset-y-0 left-0 bg-[#3B82F6]"
              />
            </div>

            {/* Chapter Dot Markers */}
            {chapters.map((ch) => {
              const dotPct = duration > 0 ? Math.min(99, (ch.time / duration) * 100) : 0;
              return (
                <button
                  key={ch.label}
                  type="button"
                  title={ch.label}
                  aria-label={ch.label}
                  onClick={(e) => {
                    e.stopPropagation();
                    seekTo(ch.time);
                  }}
                  style={{ left: `${dotPct}%` }}
                  className="absolute h-2 w-2 -translate-x-1/2 rounded-full bg-[#D4A359] hover:scale-150 transition-transform cursor-pointer"
                />
              );
            })}

            {/* Active Scrubber Thumb */}
            <div
              style={{ left: `${progressPct}%` }}
              className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[#FFFFFF] shadow"
            />
          </div>

          {/* Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[0.72rem] text-[#E5E7EB]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? pauseLabel : playLabel}
                className="inline-flex items-center gap-1.5 bg-white/[0.12] hover:bg-white/[0.22] text-[#FFFFFF] px-2.5 py-1 rounded-full transition-colors cursor-pointer"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {!compact && <span>{playing ? pauseLabel : playLabel}</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  seekTo(0);
                  if (videoRef.current) {
                    videoRef.current.muted = muted;
                    void videoRef.current.play();
                    setPlaying(true);
                  }
                }}
                aria-label={replayLabel}
                className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-[#D1D5DB] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              {/* Volume Button + Custom Pointer-Drag Volume Bar */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-[#D1D5DB] cursor-pointer"
                >
                  {effectiveVolume === 0 ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>
                <div
                  ref={volRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Volume"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(effectiveVolume * 100)}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateVolumeFromClientX(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1) updateVolumeFromClientX(e.clientX);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                      e.stopPropagation();
                      e.preventDefault();
                      const next = Math.min(1, effectiveVolume + 0.1);
                      setVolume(next);
                      setMuted(false);
                      if (videoRef.current) {
                        videoRef.current.volume = next;
                        videoRef.current.muted = false;
                      }
                    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                      e.stopPropagation();
                      e.preventDefault();
                      const next = Math.max(0, effectiveVolume - 0.1);
                      setVolume(next);
                      setMuted(next === 0);
                      if (videoRef.current) {
                        videoRef.current.volume = next;
                        videoRef.current.muted = next === 0;
                      }
                    }
                  }}
                  className="hidden sm:flex items-center w-16 h-5 cursor-pointer select-none touch-none"
                >
                  <div className="relative w-full h-[3px] bg-white/[0.2] rounded-full">
                    <div
                      style={{ width: `${effectiveVolume * 100}%` }}
                      className="h-full bg-[#FFFFFF] rounded-full"
                    />
                  </div>
                </div>
              </div>

              <span className="tabular-nums text-[#D1D5DB] ml-1">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleSpeed}
                aria-label="Playback speed"
                className="px-2 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-[#E5E7EB] text-[0.68rem] font-semibold cursor-pointer tabular-nums"
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.18] text-[#FFFFFF] cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Clickable Chapter Pills Row (below video on full-size player) */}
      {chapters.length > 0 && !compact && (
        <div
          className="px-4 sm:px-5 py-2.5 bg-[#0A0B0E] border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[0.7rem]"
          style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {chapters.map((ch, idx) => {
              const nextTime = chapters[idx + 1]?.time ?? Infinity;
              const isActive = currentTime >= ch.time && currentTime < nextTime;
              return (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => seekTo(ch.time)}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#2563EB] text-[#FFFFFF] font-semibold"
                      : "text-[#9CA3AF] hover:text-[#FFFFFF] hover:bg-white/[0.08]"
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
          {badgeText && <span className="text-[#6B7280]">{badgeText}</span>}
        </div>
      )}
    </div>
  );
}
