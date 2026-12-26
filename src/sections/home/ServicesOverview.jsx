import { useEffect } from "react";
import { ArrowUpRight, CornerDownRight, Sparkles } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { services } from "@/data/services";

const toSlug = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

const themeMap = {
  red: {
    card: "bg-[#E63922] text-white",
    muted: "text-white/85",
    button: "bg-white text-[#E63922]",
  },
  orange: {
    card: "bg-[#FF6B00] text-[#090909]",
    muted: "text-[#090909]/80",
    button: "bg-[#090909] text-white",
  },
  cream: {
    card: "bg-[#fff] text-[#090909] border border-black/10",
    muted: "text-[#090909]/70",
    button: "bg-[#090909] text-[#F5F2ED]",
  },
  dark: {
    card: "bg-[#090909] text-[#F5F2ED]",
    muted: "text-[#F5F2ED]/75",
    button: "bg-[#FF6B00] text-[#090909]",
  },
};

function ServiceCard({ service, index }) {
  const theme = themeMap[service.theme] || themeMap.dark;
  const serviceId = service.slug || toSlug(service.title) || service.id || index;

  return (
    <div
      id={String(serviceId)}
      className="service-sticky-card sticky mb-6 md:mb-8"
      style={{
        "--card-index": index,
        zIndex: index + 1,
      }}
    >
      <article
        className={`relative overflow-hidden rounded-[22px] shadow-[0_12px_40px_rgba(0,0,0,0.08)] md:rounded-[32px] ${theme.card}`}
      >
        <div
          className={`flex flex-col md:min-h-[540px] ${
            index % 2 !== 0 ? "md:flex-row-reverse" : "md:flex-row"
          }`}
        >
          {/* Image Wrapper: aspect-[4/3] + object-cover object-center fills the frame edge-to-edge and trims only slightly from top & bottom */}
          <div className="relative w-full px-4 pt-6 pb-0 sm:px-5 sm:pt-7 md:w-1/2 md:p-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl sm:aspect-[16/11] md:aspect-auto md:h-full md:min-h-[490px] md:rounded-2xl">
              <img
                src={service.image}
                alt={service.imageAlt}
                loading={index === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover object-center transition-transform duration-700 md:hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/10" />
            </div>
          </div>

          {/* Content Wrapper */}
          <div className="flex w-full flex-col justify-center p-5 pt-6 sm:p-6 md:w-1/2 md:p-12 lg:p-16">
            <h3 className="max-w-lg text-[28px] font-semibold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
              {service.title}
            </h3>

            <p
              className={`mt-3.5 max-w-lg text-sm leading-6 sm:mt-5 sm:leading-7 md:text-base ${theme.muted}`}
            >
              {service.description}
            </p>

            <ul className="mt-5 space-y-2.5 sm:mt-7 sm:space-y-3">
              {service.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-xs font-medium sm:text-sm"
                >
                  <CornerDownRight
                    size={15}
                    className="mt-0.5 shrink-0 opacity-75"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 sm:mt-9">
              <Link
                to="/contact"
                className={`group inline-flex w-full items-center justify-center gap-3 rounded-full px-6 py-3.5 text-xs font-semibold transition-all duration-300 active:scale-[0.98] sm:w-auto sm:justify-start sm:gap-5 md:hover:gap-8 ${theme.button}`}
              >
                <span>{service.cta}</span>
                <ArrowUpRight
                  size={16}
                  className="shrink-0 transition-transform duration-300 md:group-hover:rotate-45"
                />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function ServicesShowcase() {
  const { slug } = useParams();

  useEffect(() => {
    if (!slug) return;

    const timer = setTimeout(() => {
      const cards = Array.from(document.querySelectorAll(".service-sticky-card"));
      const targetIndex = cards.findIndex((card) => card.id === slug);

      if (targetIndex === -1) return;

      const targetCard = cards[targetIndex];
      const container = targetCard.parentElement;

      // 1. Container's real starting Y position
      const containerTop = container.getBoundingClientRect().top + window.scrollY;

      // 2. Sum height + bottom margin of every card BEFORE the target
      let offsetBeforeTarget = 0;
      for (let i = 0; i < targetIndex; i++) {
        const style = window.getComputedStyle(cards[i]);
        const marginBottom = parseFloat(style.marginBottom) || 0;
        offsetBeforeTarget += cards[i].offsetHeight + marginBottom;
      }

      // 3. Subtract the target card's sticky top offset so it sits cleanly below your navbar
      const stickyTop = parseFloat(window.getComputedStyle(targetCard).top) || 88;
      const finalY = containerTop + offsetBeforeTarget - stickyTop;

      window.scrollTo({
        top: Math.max(0, finalY),
        behavior: "smooth",
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [slug]);

  return (
    <section className="min-h-screen overflow-x-clip bg-[#FFF3EF] px-4 py-14 text-[#171717] sm:py-20 md:px-8 md:py-28">
      <style>{`
        .service-sticky-card {
          top: calc(72px + var(--card-index) * 14px);
        }
        @media (min-width: 768px) {
          .service-sticky-card {
            top: calc(88px + var(--card-index) * 44px);
          }
        }
      `}</style>

      <div className="mx-auto max-w-[1440px]">
        <div className="mx-auto mb-10 max-w-4xl text-center sm:mb-16 md:mb-24">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 px-3.5 py-1.5 sm:mb-6 sm:px-4 sm:py-2">
            <Sparkles size={13} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Services
            </span>
          </div>

          <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            What we Offer?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-black/60 sm:mt-6 sm:leading-7 md:text-base">
            From building powerful brand connections to creating content that
            stands out, we help creators and brands turn their potential into
            impact.
          </p>
        </div>

        <div className="relative mx-auto max-w-7xl pb-12 sm:pb-24">
          {services.map((service, index) => (
            <ServiceCard
              key={service.id ?? index}
              service={service}
              index={index}
            />
          ))}
        </div>

        <div className="mx-auto mt-6 max-w-3xl text-center sm:mt-10">
          <p className="text-[11px] font-medium tracking-[0.2em] text-black/45 sm:text-xs">
            ONE AGENCY. MULTIPLE POSSIBILITIES.
          </p>
        </div>
      </div>
    </section>
  );
}