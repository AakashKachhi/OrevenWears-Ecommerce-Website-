import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineShoppingBag,
  HiOutlineMagnifyingGlass,
  HiOutlineBars3,
  HiOutlineXMark,
} from 'react-icons/hi2';
import useCartStore from '../../store/cartStore';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Shop', path: '/shop' },
  { name: 'About Us', path: '/about' },
  { name: 'Track Order', path: '/track-order' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const totalItems = useCartStore((state) => state.getItemCount());
  const location = useLocation();

  const isHomePage = location.pathname === '/';
  const isTransparent = isHomePage && !isScrolled;

  const handleScroll = useCallback(() => {
    setIsScrolled(window.scrollY > 20);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isTransparent
            ? 'bg-transparent text-white'
            : 'bg-white/95 backdrop-blur-md shadow-soft text-primary'
        }`}
      >
        <div className="container-luxury">
          <nav className="relative flex items-center justify-between h-18 md:h-20">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className={`lg:hidden p-2 -ml-2 transition-colors ${
                isTransparent ? 'text-white hover:text-accent' : 'text-primary hover:text-accent'
              }`}
              aria-label="Open menu"
            >
              <HiOutlineBars3 className="w-6 h-6" />
            </button>

            {/* Logo (Left-aligned on desktop, Centered on mobile) */}
            <Link 
              to="/" 
              className="flex flex-col items-center lg:items-start group absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 z-10"
            >
              <motion.span
                whileHover={{ scale: 1.02 }}
                className={`font-heading text-xl md:text-2xl lg:text-3xl font-semibold tracking-[0.2em] uppercase transition-colors duration-300 ${
                  isTransparent ? 'text-white' : 'text-primary'
                }`}
              >
                ORVEN
              </motion.span>
              <span 
                className={`text-[8px] md:text-[9px] lg:text-[10px] tracking-[0.4em] uppercase font-light -mt-1 transition-colors duration-300 ${
                  isTransparent ? 'text-white/70' : 'text-text-secondary'
                }`}
              >
                Wears
              </span>
            </Link>

            {/* Desktop Nav - In sequence and Centered */}
            <ul className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2 z-10">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className={`relative text-sm font-medium tracking-widest uppercase transition-colors duration-300 group ${
                      isTransparent
                        ? 'text-white/90 hover:text-accent'
                        : 'text-primary hover:text-accent'
                    }`}
                  >
                    {link.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-accent transition-all duration-300 group-hover:w-full" />
                  </Link>
                </li>
              ))}
            </ul>

            {/* Right Actions */}
            <div className="flex items-center gap-3 md:gap-4 z-10">
              {/* Search Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsSearchOpen(true)}
                className={`p-2 transition-colors ${
                  isTransparent ? 'text-white hover:text-accent' : 'text-primary hover:text-accent'
                }`}
                aria-label="Search"
              >
                <HiOutlineMagnifyingGlass className="w-5 h-5" />
              </motion.button>

              {/* Cart Button */}
              <Link to="/cart">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative p-2 transition-colors ${
                    isTransparent ? 'text-white hover:text-accent' : 'text-primary hover:text-accent'
                  }`}
                >
                  <HiOutlineShoppingBag className="w-5 h-5" />
                  <AnimatePresence>
                    {totalItems > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute -top-0.5 -right-0.5 bg-accent text-white text-[10px] font-semibold w-5 h-5 flex items-center justify-center rounded-full"
                      >
                        {totalItems > 99 ? '99+' : totalItems}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 md:pt-32"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full max-w-2xl mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  autoFocus
                  className="w-full px-6 py-4 bg-white rounded-lg text-lg font-body text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent shadow-strong"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-primary transition-colors"
                  aria-label="Close search"
                >
                  <HiOutlineXMark className="w-6 h-6" />
                </button>
              </form>
              <p className="text-center text-white/60 text-sm mt-4">
                Press Enter to search or Esc to close
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Close search on Escape */}
      {isSearchOpen && (
        <KeyboardListener
          onEscape={() => setIsSearchOpen(false)}
        />
      )}

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[70] bg-black/50"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.4, ease: 'easeInOut' }}
              className="fixed top-0 left-0 bottom-0 z-[80] w-80 max-w-[85vw] bg-white shadow-strong flex flex-col"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-border">
                <Link
                  to="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex flex-col"
                >
                  <span className="font-heading text-2xl font-semibold tracking-[0.2em] uppercase">
                    ORVEN
                  </span>
                  <span className="text-[9px] tracking-[0.4em] uppercase text-text-secondary font-light -mt-1">
                    Wears
                  </span>
                </Link>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 -mr-2 text-primary hover:text-accent transition-colors"
                  aria-label="Close menu"
                >
                  <HiOutlineXMark className="w-6 h-6" />
                </button>
              </div>

              {/* Drawer Nav */}
              <nav className="flex-1 overflow-y-auto py-6 px-6">
                <ul className="space-y-1">
                  {navLinks.map((link, index) => (
                    <motion.li
                      key={link.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                    >
                      <Link
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block py-3 text-lg font-heading font-medium tracking-wide text-primary hover:text-accent hover:pl-2 transition-all duration-300 border-b border-border/50"
                      >
                        {link.name}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              {/* Drawer Footer */}
              <div className="px-6 py-5 border-t border-border">
                <p className="text-xs text-text-muted tracking-wide">
                  © {new Date().getFullYear()} ORVEN WEARS
                </p>
                <p className="text-xs text-text-muted mt-1">
                  Elevate Your Style
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* Small helper component for keyboard events */
function KeyboardListener({ onEscape }) {
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onEscape]);
  return null;
}
