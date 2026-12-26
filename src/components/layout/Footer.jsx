import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Logo from '@/components/common/Logo';
import TechText from '@/components/common/TechText';
import { services } from '@/data/services';
import { site } from '@/data/site';

const toSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');

const companyLinks = [
  { label: 'Contact', to: '/contact' },
  { label: 'Terms of Use', to: '/terms-of-use' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Refund Policy', to: '/refund-policy' },
];

export default function Footer() {
  const [techFontSize, setTechFontSize] = useState(260);

  useEffect(() => {
    const updateSize = () => {
      const width = window.innerWidth;
      if (width < 400) {
        setTechFontSize(68);
      } else if (width < 640) {
        setTechFontSize(88);
      } else if (width < 1024) {
        setTechFontSize(150);
      } else {
        setTechFontSize(260);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  return (
    <footer className="relative overflow-hidden bg-black pb-[env(safe-area-inset-bottom)] text-white lg:h-screen">
      <div className="mx-auto flex w-full max-w-[1800px] flex-col justify-between px-4 py-8 sm:px-6 sm:py-10 md:px-10 lg:h-full lg:px-14">
        {/* Top Interactive Wordmark: proportional height on mobile, full-bleed flex-1 on desktop */}
        <div className="relative flex h-[100px] w-full items-center justify-center overflow-hidden sm:h-[160px] md:h-[210px] lg:h-auto lg:min-h-[200px] lg:flex-1">
          <TechText
            text="8ISTHUB"
            fontWeight={700}
            fontSize={techFontSize}
            letterSpacing={-0.05}
            color="#ffffff"
            accentColor="#E63922"
            reveal="letter"
            dashLength={4}
            dashGap={2}
            specks={techFontSize < 120 ? 8 : 15}
            intro="none"
            introDuration={2}
            clickKick
            guides={false}
          />
        </div>

        {/* Bottom footer content */}
        <div className="mt-4 shrink-0 sm:mt-6 lg:mt-0">
          <div className="grid gap-6 border-t border-white/10 pt-6 sm:gap-8 sm:pt-8 md:grid-cols-12 md:border-t-0 md:pt-0">
            {/* Brand Logo & Tagline - Left */}
            <div className="flex flex-col items-start md:col-span-4">
              <div className="shrink-0 [&_img]:h-8 [&_img]:w-auto sm:[&_img]:h-10 lg:[&_img]:h-12 xl:[&_img]:h-14 [&_svg]:h-8 [&_svg]:w-auto sm:[&_svg]:h-10 lg:[&_svg]:h-12 xl:[&_svg]:h-14">
                <Logo />
              </div>

              <p className="mt-2.5 max-w-xs text-[11px] leading-relaxed text-white/50 sm:mt-3.5 sm:text-sm">
                Strategists, creators, and editors helping brands move at the speed of culture.
              </p>
            </div>

            {/* Footer links - Right */}
            <div className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-8 md:col-span-8">
              {/* Services */}
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white sm:text-sm">
                  Services
                </h3>

                <ul className="mt-2.5 space-y-1.5 sm:mt-5 sm:space-y-3">
                  {services.map((service, idx) => {
                    const serviceId =
                      service.slug || toSlug(service.title) || service.id || idx;

                    return (
                      <li key={serviceId}>
                        <Link
                          to={`/services/${serviceId}`}
                          className="inline-block py-0.5 text-xs text-white/60 transition active:text-white hover:text-[#E63922] sm:text-sm"
                        >
                          {service.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Company */}
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white sm:text-sm">
                  Company
                </h3>

                <ul className="mt-2.5 space-y-1.5 sm:mt-5 sm:space-y-3">
                  {companyLinks.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="inline-block py-0.5 text-xs text-white/60 transition active:text-white hover:text-[#E63922] sm:text-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div className="col-span-2 border-t border-white/10 pt-4 sm:col-span-1 sm:border-t-0 sm:pt-0">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white sm:text-sm">
                  Contact
                </h3>

                <div className="mt-2.5 space-y-1.5 text-xs text-white/60 sm:mt-5 sm:space-y-3 sm:text-sm">
                  <a
                    href={`mailto:${site.email}`}
                    className="inline-block break-all py-0.5 transition active:text-white hover:text-[#E63922]"
                  >
                    {site.email}
                  </a>

                  <p className="text-white/50">{site.location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-6 flex flex-col justify-between gap-1.5 border-t border-white/10 pt-4 text-[11px] text-white/45 sm:mt-10 sm:flex-row sm:gap-3 sm:pt-5 sm:text-xs">
            <p>© {new Date().getFullYear()} 8ist Hub. All rights reserved.</p>

            <p>Made for creators and the brands that love them.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}