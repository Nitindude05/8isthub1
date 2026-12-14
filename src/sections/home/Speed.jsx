/**
 * Speed — 8ist Hub home page section
 */
import { Link } from "react-router-dom";

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "h-5 w-5 sm:h-6 sm:w-6",
};

const UserIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
  </svg>
);
const HomeIcon = () => (
  <svg {...iconProps}>
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </svg>
);
const EyeIcon = () => (
  <svg {...iconProps}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const ClockIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const CARDS = [
  {
    key: "brands",
    icon: <HomeIcon />,
    value: "25+",
    label: "Brands served",
    pos: "left-[140px] top-[55px] w-[208px] h-[260px] rotate-[-4deg] z-[2]",
    mobileTilt: "-rotate-1",
  },
  {
    key: "creators",
    icon: <UserIcon />,
    value: "150+",
    label: "Creators in our network",
    pos: "left-[26px] top-[149px] w-[208px] h-[260px] rotate-[-12deg] z-[1]",
    mobileTilt: "rotate-1",
  },
  {
    key: "views",
    icon: <EyeIcon />,
    value: "15M+",
    label: "Views generated",
    pos: "left-[260px] top-[105px] w-[208px] h-[260px] rotate-[4deg] z-[3]",
    mobileTilt: "rotate-1",
  },
  {
    key: "turnaround",
    icon: <ClockIcon />,
    value: "48hrs",
    label: "Avg. first-draft turnaround",
    pos: "left-[375px] top-[23px] w-[211px] h-[264px] rotate-[13deg] z-[4]",
    mobileTilt: "-rotate-1",
    accent: true,
  },
];

function DesktopStatCard({ icon, value, label, pos, accent }) {
  return (
    <div
      className={`absolute flex flex-col justify-between rounded-[28px] p-[22px] transition-[transform,box-shadow] duration-300 ease-out hover:z-50 hover:-translate-y-4 motion-reduce:transition-none ${pos} ${
        accent
          ? "bg-[#E63922] text-white shadow-[0_24px_50px_-12px_rgba(230,57,34,0.45)] hover:shadow-[0_36px_70px_-10px_rgba(230,57,34,0.6)]"
          : "border border-white/[0.06] bg-[#1a1a1c] text-white shadow-[0_24px_50px_-12px_rgba(0,0,0,0.8)] hover:border-[#E63922]/40 hover:shadow-[0_36px_70px_-10px_rgba(0,0,0,0.9)]"
      }`}
    >
      <span className={accent ? "text-white" : "text-[#E63922]"}>{icon}</span>

      <div>
        <p className="text-[44px] font-extrabold leading-none tracking-tight">
          {value}
        </p>
        <p
          className={`mt-2 whitespace-nowrap text-[13px] leading-snug ${
            accent ? "text-white/85" : "text-white/55"
          }`}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

function MobileStatCard({ icon, value, label, accent, mobileTilt }) {
  return (
    <div
      className={`flex min-h-[156px] flex-col justify-between rounded-2xl p-4 sm:min-h-[180px] sm:rounded-[24px] sm:p-5 ${mobileTilt} ${
        accent
          ? "bg-[#E63922] text-white shadow-[0_16px_36px_-10px_rgba(230,57,34,0.45)]"
          : "border border-white/[0.08] bg-[#1a1a1c] text-white shadow-[0_16px_36px_-10px_rgba(0,0,0,0.7)]"
      }`}
    >
      <span className={accent ? "text-white" : "text-[#E63922]"}>{icon}</span>

      <div className="mt-5">
        <p className="text-3xl font-extrabold leading-none tracking-tight sm:text-4xl">
          {value}
        </p>
        <p
          className={`mt-1.5 text-xs leading-snug sm:text-[13px] ${
            accent ? "text-white/85" : "text-white/60"
          }`}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

export default function Speed({ ctaHref = "/about" }) {
  return (
    <section
      className="overflow-x-clip bg-[#0c0c0c] px-4 py-16 text-white sm:px-8 sm:py-20 md:py-28 lg:px-16"
      aria-labelledby="speed-heading"
    >
      <div className="mx-auto grid max-w-[1420px] items-center gap-10 sm:gap-12 lg:grid-cols-2 lg:gap-8">
        {/* Left: copy */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E63922]/30 bg-[#E63922]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E63922] sm:px-4 sm:py-2 sm:text-xs">
            <svg
              viewBox="0 0 24 24"
              className="h-3 w-3"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
            </svg>
            Why 8ist Hub
          </span>

          <h2
            id="speed-heading"
            className="mt-5 text-4xl font-extrabold leading-[1.06] tracking-tight text-[#fdf3ee] sm:mt-6 sm:text-5xl md:text-6xl"
          >
            Speed is our
            <span className="block text-[1.08em] leading-[1.02] text-[#E63922]">
              Currency.
            </span>
          </h2>

          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/65 sm:mt-6 sm:text-[17px]">
            Trends do not wait, so neither do we. No layered agency red tape —
            just a tight team of strategists, creators, writers, and editors
            shipping fast and communicating clearly.
          </p>

          <Link
            to={ctaHref}
            className="group mt-7 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#fdf3ee] px-6 py-3.5 text-sm font-semibold text-[#0c0c0c] transition-transform duration-300 active:scale-[0.98] sm:mt-9 sm:w-auto sm:justify-start sm:text-[15px] md:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E63922] motion-reduce:transition-none"
          >
            More about 8ist Hub
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 transition-transform md:group-hover:translate-x-0.5 md:group-hover:-translate-y-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12L12 4M5.5 4H12v6.5" />
            </svg>
          </Link>
        </div>

        {/* Mobile / Small Tablet (< 768px): crisp 2x2 grid with subtle tilt */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:hidden">
          {CARDS.map(({ key, ...card }) => (
            <MobileStatCard key={key} {...card} />
          ))}
        </div>

        {/* Tablet & Desktop (>= 768px): original fanned deck */}
        <div className="hidden justify-center md:flex lg:justify-start 2xl:-translate-y-[55px]">
          <div className="h-[450px] w-[640px] lg:h-[300px] lg:w-[420px] xl:h-[383px] xl:w-[544px] 2xl:h-[450px] 2xl:w-[640px]">
            <div className="relative h-[450px] w-[640px] origin-top-left scale-100 lg:scale-[0.66] xl:scale-[0.85] 2xl:scale-100">
              {CARDS.map(({ key, ...card }) => (
                <DesktopStatCard key={key} {...card} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}