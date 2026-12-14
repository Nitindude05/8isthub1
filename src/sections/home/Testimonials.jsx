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
import { creatorVideos } from "@/data/testimonials";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function VideoCard({
  item,
  isHovered,
  isMobileMode,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) {
  const videoRef = useRef(null);
  const cardRef = useRef(null);
  const [rotateY, setRotateY] = useState(0);

  // 3D Y-axis perspective tilt (desktop only)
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
        setRotateY(Math.abs(offset) < 0.14 ? 0 : -offset * 24);
      }
      frameId = requestAnimationFrame(updateTilt);
    };
    frameId = requestAnimationFrame(updateTilt);
    return () => cancelAnimationFrame(frameId);
  }, [isMobileMode]);

  const playPreviewWithSound = async () => {
    if (isMobileMode) return;
    const video = videoRef.current;
    if (!video) return;

    try {
      video.muted = false;
      video.volume = 1;
      await video.play();
    } catch {
      video.muted = true;
      await video.play();
    }
  };

  const handleMouseEnter = () => {
    if (isMobileMode) return;
    onHoverStart();
    playPreviewWithSound();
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

  const handleCardClick = () => {
    if (isMobileMode) {
      onSelect();
      return;
    }
    // On desktop, clicking unmutes/plays inline just like your original component
    playPreviewWithSound();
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
        isMobileMode ? `Play video by ${item.creator}` : undefined
      }
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (isMobileMode && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelect();
        }
      }}
      style={
        isMobileMode
          ? undefined
          : {
              transform: isHovered
                ? "perspective(1100px) rotateY(0deg) scale(1.05)"
                : `perspective(1100px) rotateY(${rotateY.toFixed(2)}deg)`,
              transformStyle: "preserve-3d",
            }
      }
      className="group relative aspect-[9/16] w-[210px] shrink-0 snap-center cursor-pointer overflow-hidden rounded-2xl bg-neutral-900 shadow-xl transition-[transform,box-shadow] duration-300 ease-out active:scale-[0.98] sm:w-[230px] md:w-[260px] md:hover:z-20 md:hover:shadow-2xl"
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

      {/* Play Badge — strictly mobile only (md:hidden), never shown on desktop hover */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 md:hidden">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md">
          <Play size={20} className="ml-0.5 fill-white" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

      <div className="pointer-events-none absolute bottom-4 left-4 right-4">
        {item.category && (
          <span className="mb-1 inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/90 backdrop-blur-sm md:hidden">
            {item.category}
          </span>
        )}
        <p className="truncate text-base font-semibold tracking-tight text-white">
          {item.creator}
        </p>
        {(item.brand || item.views) && (
          <p className="mt-0.5 truncate text-xs text-white/70 md:hidden">
            {[item.brand, item.views].filter(Boolean).join(" • ")}
          </p>
        )}
      </div>
    </div>
  );
}

function VideoPlayerModal({ videos, activeIndex, onClose, onChangeIndex }) {
  const modalVideoRef = useRef(null);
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
    const video = modalVideoRef.current;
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
    const video = modalVideoRef.current;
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
    const video = modalVideoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleSeekChange = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (modalVideoRef.current) {
      modalVideoRef.current.currentTime = nextTime;
    }
  };

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md md:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.creator} video player`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92dvh] w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#121212] text-white shadow-2xl"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video player"
          className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition active:scale-95"
        >
          <X size={18} />
        </button>

        {/* Full Video Stage (uncropped) */}
        <div className="relative aspect-[9/16] w-full flex-1 overflow-hidden bg-black">
          <video
            ref={modalVideoRef}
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
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition active:scale-95"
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
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition active:scale-95"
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
                className="absolute left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % videos.length)}
                aria-label="Next video"
                className="absolute right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          {/* Bottom Gradient, Creator Name & Interactive Video Scrubber / Timestamp */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/95 via-black/55 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 z-20">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="truncate text-base font-bold tracking-tight text-white">
                {item.creator}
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
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#121212] px-4 py-3">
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

export default function CreatorShowcase() {
  const [hoveredKey, setHoveredKey] = useState(null);
  const [mobileAutoScroll, setMobileAutoScroll] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const mobileTrackRef = useRef(null);

  const scrollMobileTrack = (direction) => {
    if (!mobileTrackRef.current) return;
    mobileTrackRef.current.scrollBy({
      left: direction * 234,
      behavior: "smooth",
    });
  };

  const duplicatedVideos = [...creatorVideos, ...creatorVideos];
  const isModalOpen = selectedIndex !== null;

  return (
    <section className="overflow-hidden bg-[#FFF3EF] py-16 text-[#171717] sm:py-20 md:py-28">
      <style>{`
        @keyframes marquee-rtl {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-marquee-rtl {
          display: flex;
          width: max-content;
          animation: marquee-rtl 28s linear infinite;
        }
        .animate-marquee-rtl.paused {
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
        <h2 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
          What we've <span className="text-[#E63922]">Built</span>
        </h2>
        <p className="mx-auto mt-3.5 max-w-lg text-sm leading-6 text-black/60 sm:mt-4 sm:leading-7 md:text-base">
          Every brand has a unique voice. Explore a curated showcase of the
          influencer collaborations, content launches, and digital experiences
          we’ve crafted to bring our clients' stories to life.
        </p>

        {/* Mobile Horizontal Bar Toggle Controls */}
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
                aria-label="Scroll left"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white text-[#171717] shadow-sm active:scale-95"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollMobileTrack(1)}
                aria-label="Scroll right"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-white text-[#171717] shadow-sm active:scale-95"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Horizontal Track: toggles between continuous marquee and manual touch swipe */}
      <div className="relative w-full py-4 md:hidden">
        {mobileAutoScroll ? (
          <div
            className={`animate-marquee-rtl gap-4 px-3 ${
              isModalOpen ? "paused" : ""
            }`}
          >
            {duplicatedVideos.map((item, index) => {
              const originalIndex = index % creatorVideos.length;
              return (
                <VideoCard
                  key={`m-auto-${item.id}-${index}`}
                  item={item}
                  isMobileMode
                  isHovered={false}
                  onHoverStart={() => {}}
                  onHoverEnd={() => {}}
                  onSelect={() => setSelectedIndex(originalIndex)}
                />
              );
            })}
          </div>
        ) : (
          <div
            ref={mobileTrackRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2"
          >
            {creatorVideos.map((item, index) => (
              <VideoCard
                key={`m-manual-${item.id}-${index}`}
                item={item}
                isMobileMode
                isHovered={false}
                onHoverStart={() => {}}
                onHoverEnd={() => {}}
                onSelect={() => setSelectedIndex(index)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop Horizontal Marquee (unchanged hover-to-play, no play icon overlay) */}
      <div className="relative hidden w-full py-8 md:block">
        <div
          className={`animate-marquee-rtl gap-6 px-3 ${
            hoveredKey ? "paused" : ""
          }`}
        >
          {duplicatedVideos.map((item, index) => {
            const uniqueKey = `${item.id}-${index}`;
            return (
              <VideoCard
                key={uniqueKey}
                item={item}
                isMobileMode={false}
                isHovered={hoveredKey === uniqueKey}
                onHoverStart={() => setHoveredKey(uniqueKey)}
                onHoverEnd={() => setHoveredKey(null)}
                onSelect={() => {}}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile Video Player & Details Modal */}
      {isModalOpen && (
        <VideoPlayerModal
          videos={creatorVideos}
          activeIndex={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onChangeIndex={setSelectedIndex}
        />
      )}
    </section>
  );
}