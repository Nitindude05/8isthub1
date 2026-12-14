import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import Logo from '@/components/common/Logo';
import { navLinks } from '@/data/navigation';
import { cn } from '@/utils/cn';

export default function Navbar({ onMenuClick, isMenuOpen = false }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = Math.max(0, window.scrollY);

    const handleScroll = () => {
      // Clamp scrollY to 0 to prevent iOS Safari rubber-band bounce from hiding the navbar
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastY.current;

      setScrolled(currentY > 24);

      if (currentY < 80 || isMenuOpen) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }

      lastY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMenuOpen]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b border-transparent pt-[env(safe-area-inset-top)] transition-all duration-300 ease-out',
        hidden && !isMenuOpen
          ? '-translate-y-full opacity-0 pointer-events-none'
          : 'translate-y-0 opacity-100',
        scrolled
          ? 'border-white/10 bg-ink/80 shadow-[0_8px_32px_rgba(0,0,0,0.18)] backdrop-blur-xl backdrop-saturate-150'
          : 'bg-transparent backdrop-blur-0',
      )}
    >
      <Container className="flex h-14 items-center justify-between gap-2 sm:h-20 lg:h-24">
        {/* Matched logo size on mobile/sm (h-8 / sm:h-10), large on desktop */}
        <div className="shrink-0 [&_img]:h-8 [&_img]:w-auto sm:[&_img]:h-10 lg:[&_img]:h-12 xl:[&_img]:h-14 [&_svg]:h-8 [&_svg]:w-auto sm:[&_svg]:h-10 lg:[&_svg]:h-12 xl:[&_svg]:h-14">
          <Logo />
        </div>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'text-sm font-medium transition hover:text-accent',
                  isActive ? 'text-accent' : 'text-white/80',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {/* Extra-compact single-line pill on mobile; standard size from sm up */}
          <Button
            to="/contact"
            className="!h-7 !min-h-0 whitespace-nowrap !px-2.5 !py-0 !text-[10px] leading-none tracking-tight sm:!h-auto sm:!px-5 sm:!py-2.5 sm:!text-sm sm:tracking-normal"
          >
            Book a Call
          </Button>
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-white transition active:scale-95 hover:border-accent hover:text-accent sm:h-11 sm:w-11 lg:hidden"
          >
            <Menu size={14} className="sm:h-5 sm:w-5" />
          </button>
        </div>
      </Container>
    </header>
  );
}