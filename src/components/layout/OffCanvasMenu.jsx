import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import useLockBodyScroll from '@/hooks/useLockBodyScroll';
import { navLinks } from '@/data/navigation';
import { site } from '@/data/site';

export default function OffCanvasMenu({ open, onClose }) {
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-line bg-surface p-6 sm:p-8"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35 }}
          >
            <div className="flex items-center justify-between">
              <div className="[&_img]:h-8 [&_img]:w-auto sm:[&_img]:h-10 [&_svg]:h-8 [&_svg]:w-auto sm:[&_svg]:h-10">
                <Logo />
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition active:scale-95 hover:border-accent hover:text-accent sm:h-11 sm:w-11"
              >
                <X size={18} className="sm:h-5 sm:w-5" />
              </button>
            </div>

            <p className="mt-6 font-display text-lg font-medium text-white/90 sm:mt-10 sm:text-2xl">
              Hello There!
            </p>
            <p className="mt-1 text-xs text-muted sm:mt-2 sm:text-base">
              {site.tagline}
            </p>

            
            <nav
              className="mt-6 flex flex-col sm:mt-10 sm:gap-1"
              aria-label="Menu"
            >
              {[
                { label: 'Home', to: '/' },
                ...navLinks.filter((link) => link.to !== '/'),
                { label: 'Contact', to: '/contact' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={onClose}
                  className="border-b border-line py-3 font-display text-xl font-medium transition hover:pl-2 hover:text-accent sm:py-4 sm:text-3xl"
                >
                  {link.label}
                </Link>
              ))}
            </nav>


            <div className="mt-auto pt-8 sm:pt-10">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent sm:text-xs">
                Information
              </h3>
              <a
                href={`mailto:${site.email}`}
                className="mt-2 block text-sm text-white/90 hover:text-accent sm:mt-3 sm:text-base"
              >
                {site.email}
              </a>
              <p className="mt-1 text-xs text-muted sm:text-base">{site.location}</p>

              {/* <h3 className="mt-6 text-[11px] font-semibold uppercase tracking-[0.25em] text-accent sm:mt-8 sm:text-xs">
                Follow Us
              </h3>
              <div className="mt-2.5 flex gap-2.5 sm:mt-3 sm:gap-3">
                {site.socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition hover:border-accent hover:text-accent sm:h-10 sm:w-10"
                  >
                    <Icon size={16} className="sm:h-[18px] sm:w-[18px]" />
                  </a>
                ))}
              </div> */}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}