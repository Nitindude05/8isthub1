import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  successBoardItems,
  successBoardStats,
} from "@/data/successBoard";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Performant video tile:
 * - Plays muted & looped automatically while visible in viewport (IntersectionObserver)
 * - Desktop (>= 1024px): Unmutes & scales smoothly on hover/click
 * - Mobile (< 1024px): Opens the full-screen video player modal on tap
 */
function VideoTile({ item, isVisible, onMobileSelect }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isVisible) {
      video.play().catch(() => {});
    } else {
      video.pause();
      video.muted = true;
    }
  }, [isVisible]);

  const handleMouseEnter = () => {
    if (window.innerWidth < 1024) return;
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.volume = 1;
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {});
    });
  };

  const handleMouseLeave = () => {
    if (window.innerWidth < 1024) return;
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
  };

  const handleClick = () => {
    if (window.innerWidth < 1024) {
      onMobileSelect();
      return;
    }

    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted) {
      video.volume = 1;
    }
    video.play().catch(() => {});
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      className="
        group absolute cursor-pointer overflow-hidden
        -translate-x-1/2 -translate-y-1/2
        rounded-[18px] bg-[#1D1818]
        shadow-[0_18px_40px_rgba(0,0,0,0.55)]
        transition-all duration-300 ease-out
        lg:hover:z-30 lg:hover:scale-[1.42] lg:hover:shadow-[0_28px_60px_rgba(0,0,0,0.85)]
        will-change-transform
      "
      style={{
        left: item.left,
        top: item.top,
        width: item.width,
        height: item.height,
      }}
    >
      <video
        ref={videoRef}
        src={item.videoUrl}
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />

      {/* Subtle play badge visible only on mobile/tablet so users know tapping opens the player */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 lg:hidden">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md">
          <Play size={18} className="ml-0.5 fill-white" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </div>
  );
}

function BrandItem({ item }) {
  return (
    <div
      className="
        absolute flex aspect-square cursor-pointer items-center justify-center
        -translate-x-1/2 -translate-y-1/2
        rounded-[18px] border-[5px] border-[#E8E8E8]
        bg-white p-2.5
        shadow-[0_14px_30px_rgba(0,0,0,0.45)]
        transition-all duration-300 ease-out
        hover:z-20 hover:rotate-3 hover:scale-110
        will-change-transform
      "
      style={{
        left: item.left,
        top: item.top,
        width: item.width,
        backgroundColor: item.bgColor || "#FFFFFF",
      }}
    >
      {item.logoUrl ? (
        <img
          src={item.logoUrl}
          alt={item.name}
          loading="lazy"
          className="h-full w-full rounded-[10px] object-contain"
        />
      ) : (
        <span
          className="text-center text-xs sm:text-sm font-black leading-tight tracking-tight"
          style={{ color: item.textColor || "#111111" }}
        >
          {item.name}
        </span>
      )}
    </div>
  );
}

function BoardStat({ stat }) {
  return (
    <div
      className="
        pointer-events-none absolute select-none
        -translate-x-1/2 -translate-y-1/2
        font-display font-black uppercase
        leading-[0.92] tracking-[-0.04em]
        text-[#E63922]
      "
      style={{
        left: stat.left,
        top: stat.top,
      }}
    >
      <h2 className="text-[clamp(38px,4.2vw,68px)]">{stat.number}</h2>
      {stat.lines.map((line) => (
        <p key={line} className="whitespace-nowrap text-[clamp(22px,2.5vw,40px)]">
          {line}
        </p>
      ))}
    </div>
  );
}

/**
 * Mobile Video Player Modal (opens only when tapping a video tile on < 1024px)
 */
function MobileBoardVideoPlayer({ videos, activeIndex, onClose, onChangeIndex }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const item = videos[activeIndex];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % videos.length);
      }
      if (e.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + videos.length) % videos.length);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, videos.length, onClose, onChangeIndex]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setCurrentTime(0);
    setDuration(0);
    video.currentTime = 0;
    video.muted = isMuted;
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().then(() => setIsPlaying(true)).catch(() => {});
      });
  }, [activeIndex]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleSeekChange = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
  };

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  if (!item) return null;

  const title = item.creator || item.title || item.name || "Campaign Highlight";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md lg:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92dvh] w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#161111] text-white shadow-2xl"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close player"
          className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition active:scale-95"
        >
          <X size={18} />
        </button>

        {/* Full Video Stage (uncropped) */}
        <div className="relative aspect-[9/16] w-full flex-1 overflow-hidden bg-black">
          <video
            ref={videoRef}
            src={item.videoUrl}
            playsInline
            loop
            onClick={togglePlay}
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration || 0);
            }}
            onTimeUpdate={(e) => {
              if (!isSeeking) {
                setCurrentTime(e.currentTarget.currentTime || 0);
              }
            }}
            className="h-full w-full cursor-pointer object-contain"
          />

          {/* Top-left Play/Mute Controls */}
          <div className="absolute left-3 top-3 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause video" : "Play video"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition active:scale-95"
            >
              {isPlaying ? (
                <Pause size={16} />
              ) : (
                <Play size={16} className="ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition active:scale-95"
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>

          {/* Prev / Next Overlay Arrows */}
          {videos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + videos.length) % videos.length)
                }
                aria-label="Previous video"
                className="absolute left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % videos.length)}
                aria-label="Next video"
                className="absolute right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          {/* Bottom Gradient, Title & Interactive Video Scrubber / Timestamp */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/95 via-black/55 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 z-20">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="truncate text-base font-bold tracking-tight text-white">
                {title}
              </h3>
              <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-white/85">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Interactive Timeline Scrubber */}
            <div className="relative flex h-5 w-full items-center">
              {/* Visual Track */}
              <div className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-white/25 backdrop-blur-sm">
                <div
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-[#E63922] transition-[width] duration-75"
                />
              </div>

              {/* Draggable Marker Thumb */}
              <div
                style={{ left: `${progressPercent}%` }}
                className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#E63922] shadow-md transition-transform ${
                  isSeeking ? "scale-125" : "scale-100"
                }`}
              />

              {/* Accessible Range Input Overlay */}
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.05}
                value={currentTime}
                aria-label="Seek video timeline"
                onPointerDown={() => setIsSeeking(true)}
                onPointerUp={() => setIsSeeking(false)}
                onPointerCancel={() => setIsSeeking(false)}
                onChange={handleSeekChange}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          </div>
        </div>

        {/* Minimal Footer: Count & Start Campaign CTA */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#161111] px-4 py-3">
          <span className="text-xs font-medium text-white/60">
            {activeIndex + 1} of {videos.length}
          </span>
          <Link
            to={item.ctaHref || "/contact"}
            className="inline-flex items-center justify-center rounded-full bg-[#E63922] px-5 py-2 text-xs font-semibold text-white transition active:scale-95"
          >
            Start a Campaign
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SuccessBoard() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const isVisibleRef = useRef(true);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(null);

  const videoItems = useMemo(
    () =>
      successBoardItems.filter(
        (item) => item.type === "creator" || item.type === "campaign"
      ),
    []
  );

  useEffect(() => {
    let frameId;

    // Pause offscreen videos automatically for smooth 60fps scrolling
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        const videos = sectionRef.current?.querySelectorAll("video");
        videos?.forEach((v) => {
          if (entry.isIntersecting) {
            v.play().catch(() => {});
          } else {
            v.pause();
            v.muted = true;
          }
        });
      },
      { threshold: 0.05 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    // Subtle GPU-accelerated 2-axis parallax pan on desktop
    const animate = () => {
      const canvas = canvasRef.current;
      if (canvas && isVisibleRef.current) {
        currentRef.current.x +=
          (targetRef.current.x - currentRef.current.x) * 0.07;
        currentRef.current.y +=
          (targetRef.current.y - currentRef.current.y) * 0.07;

        canvas.style.transform = `translate3d(${currentRef.current.x.toFixed(2)}px, ${currentRef.current.y.toFixed(2)}px, 0)`;
      }
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const section = sectionRef.current;
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    targetRef.current.x = -nx * 70;
    targetRef.current.y = -ny * 45;
  };

  const handleMouseLeave = () => {
    targetRef.current.x = 0;
    targetRef.current.y = 0;
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-x-auto lg:overflow-hidden bg-[#100B0B]"
    >
      {/* Increased mobile height (h-[1560px]) so bottom cards & badges never clip */}
      <div
        ref={canvasRef}
        className="
          relative
          h-[1560px] lg:h-[1440px]
          min-w-[1280px] w-[106%] -ml-[3%]
          bg-[#100B0B]
          will-change-transform
        "
      >
        {/* Smaller Square Red Grid Lines */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(230, 57, 34, 0.38) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(230, 57, 34, 0.38) 1px, transparent 1px)
            `,
            backgroundSize: "8.333% 145px",
          }}
        />

        {/* Subtle warm center ambient glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(230,57,34,0.12),transparent_72%)]" />

        {/* Video & Brand Logo Tiles */}
        {successBoardItems.map((item) => {
          if (item.type === "brand") {
            return <BrandItem key={item.id} item={item} />;
          }

          if (item.type === "creator" || item.type === "campaign") {
            const videoIdx = videoItems.findIndex((v) => v.id === item.id);
            return (
              <VideoTile
                key={item.id}
                item={item}
                isVisible
                onMobileSelect={() => setSelectedVideoIndex(videoIdx)}
              />
            );
          }

          return null;
        })}

        {/* Brand Red Stats */}
        {successBoardStats.map((stat) => (
          <BoardStat key={stat.id} stat={stat} />
        ))}
      </div>

      {/* Mobile Video Player Modal */}
      {selectedVideoIndex !== null && (
        <MobileBoardVideoPlayer
          videos={videoItems}
          activeIndex={selectedVideoIndex}
          onClose={() => setSelectedVideoIndex(null)}
          onChangeIndex={setSelectedVideoIndex}
        />
      )}
    </section>
  );
}