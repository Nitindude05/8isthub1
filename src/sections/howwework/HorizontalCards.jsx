import { useEffect, useRef, useState } from "react";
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
import { horizontalCards } from "@/data/horizontalCards";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function CardItem({
  item,
  isHovered,
  isMobileMode,
  onHoverStart,
  onHoverEnd,
  onMobileSelect,
}) {
  const videoRef = useRef(null);
  const cardRef = useRef(null);
  const [rotateY, setRotateY] = useState(0);

  // 3D Y-axis perspective tilt based on distance from viewport center (desktop only)
  useEffect(() => {
    if (isMobileMode) {
      setRotateY(0);
      return;
    }

    let frameId;
    const updateTilt = () => {
      if (cardRef.current) {
        const { left, width } = cardRef.current.getBoundingClientRect();
        const halfViewport = window.innerWidth / 2;
        const offset = Math.max(
          -1,
          Math.min(1, (left + width / 2 - halfViewport) / halfViewport)
        );
        setRotateY(Math.abs(offset) < 0.16 ? 0 : -offset * 16);
      }
      frameId = requestAnimationFrame(updateTilt);
    };
    frameId = requestAnimationFrame(updateTilt);
    return () => cancelAnimationFrame(frameId);
  }, [isMobileMode]);

  const playWithSound = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      video.muted = false;
      video.volume = 1;
      await video.play();
    } catch {
      // Fallback if browser blocks unmuted autoplay before user interaction
      video.muted = true;
      await video.play();
    }
  };

  const handleMouseEnter = () => {
    if (isMobileMode) return;
    onHoverStart();
    playWithSound();
  };

  const handleMouseLeave = () => {
    if (isMobileMode) return;
    onHoverEnd();
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    video.muted = true;
    video.currentTime = 0.05;
  };

  const handleClick = () => {
    if (isMobileMode) {
      onMobileSelect();
      return;
    }
    playWithSound();
  };

  const videoSrc = item.videoUrl?.includes("#")
    ? item.videoUrl
    : `${item.videoUrl}#t=0.05`;

  return (
    <div
      ref={cardRef}
      role={isMobileMode ? "button" : undefined}
      tabIndex={isMobileMode ? 0 : undefined}
      aria-label={
        isMobileMode ? `Play ${item.title || "featured video"}` : undefined
      }
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (isMobileMode && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onMobileSelect();
        }
      }}
      style={
        isMobileMode
          ? undefined
          : {
              transform: isHovered
                ? "perspective(1300px) rotateY(0deg) scale(1.04)"
                : `perspective(1300px) rotateY(${rotateY.toFixed(2)}deg)`,
              transformStyle: "preserve-3d",
            }
      }
      className="relative aspect-video w-[280px] shrink-0 snap-center cursor-pointer overflow-hidden rounded-2xl bg-neutral-900 shadow-xl transition-[transform,box-shadow] duration-300 ease-out active:scale-[0.98] sm:w-[340px] md:w-[440px] md:hover:z-20 md:hover:shadow-2xl"
    >
      <video
        ref={videoRef}
        src={videoSrc}
        onLoadedMetadata={(e) => {
          if (e.currentTarget.currentTime === 0) {
            e.currentTarget.currentTime = 0.05;
          }
        }}
        muted
        loop
        playsInline
        preload={isMobileMode ? "metadata" : "auto"}
        className="h-full w-full object-cover"
      />

      {/* Play badge shown on mobile so users know tapping opens the player */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 md:hidden">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md">
          <Play size={18} className="ml-0.5 fill-white" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

      <div className="pointer-events-none absolute bottom-4 left-5 right-5">
        {item.title && (
          <p className="truncate text-base font-bold tracking-tight text-white md:text-lg">
            {item.title}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Mobile Video Player Modal (opens only when tapping a card on < 768px)
 */
function MobileHorizontalVideoPlayer({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const item = items[activeIndex];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (e.key === "ArrowLeft") {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, items.length, onClose, onChangeIndex]);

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md md:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.title || "Featured video player"}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#141414] text-white shadow-2xl"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video player"
          className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition active:scale-95"
        >
          <X size={18} />
        </button>

        {/* 16:9 Video Stage */}
        <div className="relative aspect-video w-full bg-black">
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
            className="h-full w-full cursor-pointer object-cover"
          />

          {/* Top-left Play & Mute Controls */}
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

          {/* Prev / Next Arrows */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous video"
                className="absolute left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                aria-label="Next video"
                className="absolute right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          {/* Bottom Gradient & Interactive Video Scrubber / Timestamp */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="absolute bottom-2 left-3.5 right-3.5 z-20 flex items-center gap-2.5">
            {/* Interactive Timeline Scrubber */}
            <div className="relative flex h-5 flex-1 items-center">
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

            {/* Live Timestamp */}
            <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-white/90">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Video Details Footer */}
        <div className="flex flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              {item.category && (
                <span className="inline-block rounded-full bg-[#E63922]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E63922]">
                  {item.category}
                </span>
              )}
              <h3 className="mt-1 text-lg font-bold leading-snug text-white">
                {item.title || "Featured Production"}
              </h3>
              {item.description && (
                <p className="mt-2 text-xs leading-relaxed text-white/75">
                  {item.description}
                </p>
              )}
            </div>

            <span className="shrink-0 text-xs font-medium text-white/45">
              {activeIndex + 1}/{items.length}
            </span>
          </div>

          <div className="flex items-center justify-end border-t border-white/10 pt-3">
            <Link
              to={item.ctaHref || "/contact"}
              className="inline-flex items-center justify-center rounded-full bg-[#E63922] px-4 py-2 text-xs font-semibold text-white transition active:scale-95"
            >
              Work With Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HorizontalCard({
  heading = "FAMOUS FACES. REAL CULTURE.",
  subheading = "Unscripted moments and headline-making shoots with icons you already know.",
  items = horizontalCards,
}) {
  const [hoveredKey, setHoveredKey] = useState(null);
  const [mobileAutoScroll, setMobileAutoScroll] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const mobileTrackRef = useRef(null);

  if (!items?.length) return null;

  const duplicatedItems = [...items, ...items];
  const isModalOpen = selectedIndex !== null;

  const scrollMobileTrack = (direction) => {
    if (!mobileTrackRef.current) return;
    mobileTrackRef.current.scrollBy({
      left: direction * 296,
      behavior: "smooth",
    });
  };

  return (
    <section className="overflow-hidden bg-[#FFF3EF] py-16 text-[#171717] sm:py-20 md:py-28">
      <style>{`
        @keyframes horizontal-marquee-rtl {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-horizontal-marquee {
          display: flex;
          width: max-content;
          animation: horizontal-marquee-rtl 36s linear infinite;
        }
        .animate-horizontal-marquee.paused {
          animation-play-state: paused;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div className="mx-auto mb-8 max-w-4xl px-4 text-center sm:mb-12 md:mb-14">
        <h2 className="text-3xl font-extrabold uppercase leading-[1.02] tracking-tight sm:text-4xl md:text-6xl">
          {heading}
        </h2>
        <p className="mx-auto mt-3.5 max-w-lg text-sm leading-relaxed text-black/60 sm:mt-4 md:text-base">
          {subheading}
        </p>

        {/* Mobile Slider / Auto-Scroll Toggle (< 768px) */}
        <div className="mt-6 flex items-center justify-center gap-2.5 md:hidden">
          <button
            type="button"
            onClick={() => setMobileAutoScroll((prev) => !prev)}
            aria-pressed={!mobileAutoScroll}
            className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#171717] shadow-sm transition active:scale-95"
          >
            {mobileAutoScroll ? (
              <>
                <Pause size={13} className="text-[#E63922]" />
                <span>Pause &amp; Swipe</span>
              </>
            ) : (
              <>
                <Play size={13} className="text-[#E63922]" />
                <span>Auto-Scroll</span>
              </>
            )}
          </button>

          {!mobileAutoScroll && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollMobileTrack(-1)}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white text-[#171717] shadow-sm active:scale-95"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollMobileTrack(1)}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white text-[#171717] shadow-sm active:scale-95"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Horizontal Track (< 768px): toggles between auto-scroll marquee and manual snap slider */}
      <div className="relative w-full py-4 md:hidden">
        {mobileAutoScroll ? (
          <div
            className={`animate-horizontal-marquee gap-4 px-3 ${
              isModalOpen ? "paused" : ""
            }`}
          >
            {duplicatedItems.map((item, index) => {
              const originalIndex = index % items.length;
              return (
                <CardItem
                  key={`m-auto-${item.id ?? index}-${index}`}
                  item={item}
                  isMobileMode
                  isHovered={false}
                  onHoverStart={() => {}}
                  onHoverEnd={() => {}}
                  onMobileSelect={() => setSelectedIndex(originalIndex)}
                />
              );
            })}
          </div>
        ) : (
          <div
            ref={mobileTrackRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2"
          >
            {items.map((item, index) => (
              <CardItem
                key={`m-slider-${item.id ?? index}-${index}`}
                item={item}
                isMobileMode
                isHovered={false}
                onHoverStart={() => {}}
                onHoverEnd={() => {}}
                onMobileSelect={() => setSelectedIndex(index)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop Marquee (>= 768px — completely unchanged) */}
      <div className="relative hidden w-full py-8 md:block">
        <div
          className={`animate-horizontal-marquee gap-6 px-3 ${
            hoveredKey ? "paused" : ""
          }`}
        >
          {duplicatedItems.map((item, index) => {
            const uniqueKey = `${item.id ?? index}-${index}`;
            return (
              <CardItem
                key={uniqueKey}
                item={item}
                isMobileMode={false}
                isHovered={hoveredKey === uniqueKey}
                onHoverStart={() => setHoveredKey(uniqueKey)}
                onHoverEnd={() => setHoveredKey(null)}
                onMobileSelect={() => {}}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile Video Player Modal */}
      {isModalOpen && (
        <MobileHorizontalVideoPlayer
          items={items}
          activeIndex={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onChangeIndex={setSelectedIndex}
        />
      )}
    </section>
  );
}