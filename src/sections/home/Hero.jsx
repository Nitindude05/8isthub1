import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Link } from "react-router-dom";
import { Volume2, VolumeX } from "lucide-react";

import { heroConfig } from "@/data/hero";
import { useElementSize } from "@/hooks/useElementSize";
import SideRays from "@/components/ui/SideRays";

const clamp = (min, value, max) =>
  Math.min(max, Math.max(min, value));

const lerp = (start, end, progress) =>
  start + (end - start) * progress;

const easeInOutCubic = (value) =>
  value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2;

/* ------------------------------------------------------------------ */
/* Story text settings                                                 */
/* ------------------------------------------------------------------ */

const STORY_EXTRA_VH = 100;

const STORY_LINES = [
  ["Every Brands"],
  ["has a "],
  ["Story."],
  ["We"],
  ["Make the"],
  ["World"],
  ["Listen."],
  [""],
];

const STORY_WORD_COUNT = STORY_LINES.flat().length;

function getVideoLayout(width, height) {
  const isMobile =
    typeof window !== "undefined" ? window.innerWidth < 768 : width < 768;
  const padding = isMobile ? 8 : 24;

  const startWidth = isMobile
    ? width
    : clamp(220, width * 0.48, width - padding * 2);

  const startHeight = isMobile
    ? height
    : startWidth * (9 / 16);

  const start = isMobile
    ? {
        x: 0,
        y: 0,
        width,
        height,
      }
    : {
        x: width - startWidth - padding,
        y: height - startHeight - padding,
        width: startWidth,
        height: startHeight,
      };

  const end = {
    x: 0,
    y: 0,
    width,
    height,
  };

  return { start, end };
}

/* ------------------------------------------------------------------ */
/* Animated story word                                                 */
/* ------------------------------------------------------------------ */

function StoryWord({ progress, start, end, accent, children }) {
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const x = useTransform(progress, [start, end], [-90, 0]);
  const y = useTransform(progress, [start, end], [24, 0]);
  const scale = useTransform(progress, [start, end], [0.92, 1]);
  const blur = useTransform(progress, [start, end], [10, 0]);
  const filter = useTransform(blur, (value) => `blur(${value}px)`);

  return (
    <motion.span
      style={{ opacity, x, y, scale, filter }}
      className={`mr-[0.22em] inline-block will-change-transform ${
        accent ? "text-[#FF6B00]" : ""
      }`}
    >
      {children}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Main Hero Component                                                  */
/* ------------------------------------------------------------------ */

export default function Hero({ config = heroConfig }) {
  const sectionRef = useRef(null);
  const videoAreaRef = useRef(null);
  const videoRef = useRef(null);

  // Default muted; tracks whether the user explicitly enabled audio
  const [isMuted, setIsMuted] = useState(true);
  const userWantsSoundRef = useRef(false);

  const applyMuteState = (shouldMute) => {
    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.muted = shouldMute;
      if (!shouldMute && videoEl.paused) {
        videoEl.play().catch(() => {});
      }
    }
    setIsMuted(shouldMute);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    userWantsSoundRef.current = !nextMuted;
    applyMuteState(nextMuted);
  };

  // Mute only when the entire Hero section has completely scrolled out of view;
  // restore sound as soon as any part of the Hero section re-enters (if user unmuted it).
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          applyMuteState(true);
        } else if (userWantsSoundRef.current) {
          applyMuteState(false);
        }
      },
      { threshold: 0 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Also mute if the user switches browser tabs/windows while unmuted
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        applyMuteState(true);
      } else if (userWantsSoundRef.current && sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const isInViewport = rect.bottom > 0 && rect.top < window.innerHeight;
        if (isInViewport) {
          applyMuteState(false);
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const { w, h } = useElementSize(videoAreaRef);

  const layout = useMemo(
    () => getVideoLayout(w || 800, h || 600),
    [w, h]
  );

  const rects = useMotionValue(layout);

  useLayoutEffect(() => {
    rects.set(layout);
  }, [layout, rects]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
  });

  const baseScrollVh = Math.max(1, config.scroll.heightVh - 100);
  const totalScrollVh = baseScrollVh + STORY_EXTRA_VH;

  const growEnd =
    (config.scroll.growEnd * baseScrollVh) / totalScrollVh;

  const grow = useTransform(
    smoothProgress,
    [0, growEnd],
    [0, 1],
    { clamp: true }
  );

  const eased = useTransform(grow, easeInOutCubic);

  const x = useTransform(
    [eased, rects],
    ([progress, rect]) =>
      lerp(rect.start.x, rect.end.x, progress)
  );

  const y = useTransform(
    [eased, rects],
    ([progress, rect]) =>
      lerp(rect.start.y, rect.end.y, progress)
  );

  const width = useTransform(
    [eased, rects],
    ([progress, rect]) =>
      lerp(rect.start.width, rect.end.width, progress)
  );

  const height = useTransform(
    [eased, rects],
    ([progress, rect]) =>
      lerp(rect.start.height, rect.end.height, progress)
  );

  const radius = useTransform(eased, [0, 1], [14, 22]);

  const contentOpacity = useTransform(
    grow,
    [0, 0.55],
    [1, 0]
  );

  const contentY = useTransform(
    grow,
    [0, 1],
    [0, -60]
  );

  const storyStart = growEnd + 0.02;
  const revealSpan = (1 - storyStart) * 0.8;
  const wordStep = revealSpan / (STORY_WORD_COUNT + 0.6);

  let wordIndex = 0;

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative bg-[#090909] text-[#F5F2ED]"
      style={{
        height: `${config.scroll.heightVh + STORY_EXTRA_VH}vh`,
      }}
    >
      {/* Sticky viewport */}
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* Interactive React Bits Side Rays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <SideRays
            rayColor1="#ff6b00"
            rayColor2="#e63922"
            origin="top-right"
            speed={2.5}
            intensity={1.5}
            spread={2.5}
            density={4.5}
            followMouse={true}
            blend={0.6}
            sharpness={0.5}
            tilt={0}
            falloff={1.8}
            glow={1.1}
            saturation={1}
            dust={0.07}
            mouseInfluence={0.53}
            intro={true}
            lightMode={false}
            opacity={1}
          />
        </div>

        {/* Main two-column layout */}
        <div
          className="
            relative z-10 grid h-full w-full
            grid-cols-1 grid-rows-[auto_1fr]
            gap-5 px-4 pb-5 pt-20
            sm:px-6 sm:pt-24
            md:grid-cols-[0.85fr_1.15fr] md:grid-rows-1
            md:gap-10 md:px-10 md:py-10
            lg:gap-16 lg:px-16
          "
        >
          {/* LEFT / TOP: Tagline and buttons */}
          <div className="relative flex items-center md:pr-4">
            {/* Original hero content */}
            <motion.div
              style={{
                opacity: contentOpacity,
                y: contentY,
              }}
              className="relative z-30 max-w-xl"
            >
              <p
                className="
                  mb-3.5 flex items-center gap-2.5
                  text-[10px] font-semibold
                  uppercase tracking-[0.24em]
                  text-[#FF6B00]
                  sm:mb-6 sm:gap-3 sm:tracking-[0.3em]
                  md:text-xs
                "
              >
                <span className="h-px w-6 bg-[#FF6B00] sm:w-8" />
                The Creative Force Behind Your Growth
              </p>

              <h1
                className="
                  max-w-[13ch]
                  font-semibold
                  text-[clamp(2.25rem,8vw,6rem)]
                  leading-[1.02]
                  tracking-[-0.045em]
                  text-[#F5F2ED]
                  md:max-w-[12ch] md:leading-[0.98] md:tracking-[-0.055em]
                "
              >
                {config.tagline}
              </h1>

              {/* CTA Buttons */}
              <div className="relative z-30 mt-6 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
                {config.buttons.map((button) => {
                  const isExploreButton = button.label
                    ?.toLowerCase()
                    .includes("explore");
                  const targetHref = isExploreButton
                    ? "/how-we-work"
                    : button.href;

                  return (
                    <Link
                      key={button.label}
                      to={targetHref}
                      className={`
                        inline-flex items-center justify-center
                        gap-2.5 rounded-full
                        px-5 py-3 text-xs font-semibold
                        transition-all duration-300 active:scale-[0.98]
                        sm:gap-3 sm:px-6 sm:py-3.5 sm:text-sm
                        ${
                          button.primary
                            ? "bg-[#E63922] text-white hover:bg-[#FF6B00] hover:text-[#090909]"
                            : "border border-white/20 bg-white/5 text-[#F5F2ED] hover:border-[#FF6B00] hover:text-[#FF6B00]"
                        }
                      `}
                    >
                      {button.label}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>

            {/* Where Brands Tell Their Story */}
            <h2
              aria-label="Where Brands Tell Their Story"
              className="
                pointer-events-none absolute inset-0 z-10
                flex flex-col justify-center md:pr-4
                font-semibold
                text-[clamp(2.1rem,7.5vw,6rem)]
                leading-[1.02]
                tracking-[-0.045em]
                text-[#F5F2ED]
                md:leading-[0.98] md:tracking-[-0.055em]
              "
            >
              {STORY_LINES.map((line, lineIndex) => (
                <span
                  key={lineIndex}
                  className="block"
                  aria-hidden="true"
                >
                  {line.map((word) => {
                    const start =
                      storyStart + wordIndex * wordStep;

                    const end = Math.min(
                      1,
                      start + wordStep * 1.6
                    );

                    const isAccent = word === "Story." || word === "World";

                    wordIndex += 1;

                    return (
                      <StoryWord
                        key={word}
                        progress={smoothProgress}
                        start={start}
                        end={end}
                        accent={isAccent}
                      >
                        {word}
                      </StoryWord>
                    );
                  })}
                </span>
              ))}
            </h2>
          </div>

          {/* RIGHT / BOTTOM: Scroll-driven video */}
          <div
            ref={videoAreaRef}
            className="
              relative min-h-[210px] min-w-0
              overflow-hidden
              rounded-2xl
            "
          >
            <motion.div
              style={{
                x,
                y,
                width,
                height,
                borderRadius: radius,
              }}
              className="
                absolute left-0 top-0
                overflow-hidden
                bg-[#17100D]
                ring-1 ring-white/10
                will-change-transform
              "
            >
              <video
                ref={videoRef}
                className="h-full w-full object-cover"
                src={config.video.src}
                poster={config.video.poster}
                autoPlay
                muted={isMuted}
                loop
                playsInline
                preload="auto"
                aria-label={config.video.alt}
              />

              <div
                className="
                  pointer-events-none absolute inset-0
                  bg-gradient-to-t
                  from-black/25 via-transparent to-black/10
                "
              />

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                aria-pressed={!isMuted}
                className="
                  absolute bottom-3.5 right-3.5 z-20
                  flex h-9 w-9 items-center justify-center
                  rounded-full border border-white/20
                  bg-black/55 text-white/90 backdrop-blur-md
                  transition-all duration-200 active:scale-95
                  sm:bottom-5 sm:right-5
                  hover:border-[#FF6B00] hover:bg-black/65 hover:text-[#FF6B00]
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]
                "
              >
                {isMuted ? (
                  <VolumeX size={16} className="text-[#FF6B00]" />
                ) : (
                  <Volume2 size={16} />
                )}
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}