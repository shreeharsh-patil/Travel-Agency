import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import GlobalSearchModal from './GlobalSearchModal';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSavedPlaces } from '../services/savedPlaces';

const MAIN_LINKS = [
    ['Destinations', '/travel'],
    ['Stays', '/hotels'],
    ['Flights', '/flights']
];

const SERVICE_LINKS = [
    ['Villas', '/villas', 'Whole houses with staff'],
    ['Private jets', '/private-jets', 'Fly from smaller terminals'],
    ['Yacht charters', '/yacht-charters', 'Crewed, by the day or week'],
    ['Experiences', '/experiences', 'Guides, workshops, after-hours visits'],
    ['Concierge', '/concierge', 'Tables, tickets and transfers']
];

const MORE_LINKS = [
    ['Journal', '/journal'],
    ['Gallery', '/gallery'],
    ['Guides', '/guides'],
    ['Offers', '/offers'],
    ['My trips', '/my-trips'],
    ['Contact', '/contact']
];

const navClass = ({ isActive }) =>
    `relative py-2 text-[15px] transition-colors after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:origin-left after:bg-white after:transition-transform after:duration-300 ${
        isActive ? 'text-white after:scale-x-100' : 'text-white/80 after:scale-x-0 hover:text-white hover:after:scale-x-100'
    }`;

function CurrencySelect({ className = '' }) {
    const { currency, changeCurrency, currencies } = useCurrency();
    return (
        <select
            aria-label="Currency"
            value={currency}
            onChange={(event) => changeCurrency(event.target.value)}
            className={`h-10 rounded-full border border-white/20 bg-transparent px-3 text-sm text-white hover:border-white/50 ${className}`}
        >
            {currencies.map((item) => (
                <option key={item.code} value={item.code} className="bg-[#141414]">{item.code}</option>
            ))}
        </select>
    );
}

export default function Header() {
    const { pathname } = useLocation();
    const saved = useSavedPlaces();
    const [searchOpen, setSearchOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [servicesOpen, setServicesOpen] = useState(false);
    const [hidden, setHidden] = useState(false);
    const servicesRef = useRef(null);
    const menuButtonRef = useRef(null);
    const servicesActive = SERVICE_LINKS.some(([, to]) => to === pathname);

    useEffect(() => {
        setMenuOpen(false);
        setServicesOpen(false);
        setHidden(false);
    }, [pathname]);

    // Slides away while reading down, returns on the way up.
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (Math.abs(y - last) < 8) return;
            setHidden(y > last && y > 200);
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const onKeyDown = (event) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setSearchOpen((open) => !open);
            } else if (event.key === 'Escape') {
                setServicesOpen(false);
                setSearchOpen(false);
                setMenuOpen(false);
            }
        };
        const onPointerDown = (event) => {
            if (!servicesRef.current?.contains(event.target)) setServicesOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        document.addEventListener('pointerdown', onPointerDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('pointerdown', onPointerDown);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = menuOpen ? 'hidden' : '';
        const button = menuButtonRef.current;
        return () => {
            document.body.style.overflow = '';
            if (menuOpen) button?.focus({ preventScroll: true });
        };
    }, [menuOpen]);

    return (
        <>
            <header
                className={`nav-font fixed inset-x-0 top-0 z-50 h-[72px] border-b border-white/10 bg-[#0c0c0c] transition-transform duration-500 ease-[cubic-bezier(0.22,0.8,0.2,1)] focus-within:translate-y-0 ${
                    hidden && !menuOpen && !servicesOpen ? '-translate-y-full' : ''
                }`}
            >
                <div className="mx-auto flex h-full max-w-[1600px] items-center gap-8 px-5 md:px-8">
                    <Link to="/" aria-label="Horizon Travels, home" className="flex items-center gap-2.5 whitespace-nowrap">
                        <svg viewBox="0 0 40 24" className="h-5 w-8" aria-hidden="true">
                            <path d="M9 17a11 11 0 0 1 22 0z" className="fill-brand-gold" />
                            <path d="M0 20h40" className="stroke-white" strokeWidth="2.5" />
                        </svg>
                        <span className="font-wide text-xl">Horizon</span>
                    </Link>

                    <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
                        {MAIN_LINKS.map(([label, to]) => (
                            <NavLink key={to} to={to} className={navClass}>{label}</NavLink>
                        ))}
                        <div ref={servicesRef} className="relative">
                            <button
                                type="button"
                                aria-expanded={servicesOpen}
                                onClick={() => setServicesOpen((open) => !open)}
                                className={`flex items-center gap-1.5 ${navClass({ isActive: servicesActive })}`}
                            >
                                Private travel
                                <svg viewBox="0 0 10 6" aria-hidden="true" className={`w-2.5 transition-transform duration-300 ${servicesOpen ? 'rotate-180' : ''}`}>
                                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
                                </svg>
                            </button>
                            <AnimatePresence>
                                {servicesOpen && (
                                    <motion.ul
                                        initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
                                        animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
                                        exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
                                        transition={{ duration: 0.35, ease: [0.22, 0.8, 0.2, 1] }}
                                        className="absolute -left-5 top-[calc(100%+14px)] w-80 rounded-b-2xl border border-t-0 border-white/10 bg-[#141414] p-2 text-white"
                                    >
                                        {SERVICE_LINKS.map(([label, to, note]) => (
                                            <li key={to}>
                                                <Link to={to} className="block rounded-xl px-4 py-3 transition-colors hover:bg-white/10">
                                                    <span className="block font-semibold">{label}</span>
                                                    <span className="block text-sm text-white/65">{note}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </motion.ul>
                                )}
                            </AnimatePresence>
                        </div>
                        <NavLink to="/journal" className={navClass}>Journal</NavLink>
                    </nav>

                    <div className="ml-auto flex items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            aria-label="Search"
                            className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/10"
                        >
                            <svg viewBox="0 0 20 20" className="w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                <circle cx="9" cy="9" r="6" /><path d="M13.5 13.5L18 18" strokeLinecap="round" />
                            </svg>
                        </button>
                        <Link to="/favorites" className="hidden h-10 items-center rounded-full px-3 text-[15px] text-white/90 transition-colors hover:bg-white/10 sm:flex">
                            Saved{saved.length > 0 && (
                                <motion.span
                                    key={saved.length}
                                    initial={{ y: -8, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    className="ml-2 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1.5 text-xs font-bold text-black"
                                >{saved.length}</motion.span>
                            )}
                        </Link>
                        <CurrencySelect className="hidden md:block" />
                        <Link to="/plan-trip" className="hidden h-11 items-center whitespace-nowrap rounded-full bg-white px-5 text-[15px] font-semibold text-black transition-colors hover:bg-brand-gold sm:flex">
                            Plan a trip
                        </Link>
                        <button
                            ref={menuButtonRef}
                            type="button"
                            aria-expanded={menuOpen}
                            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                            onClick={() => setMenuOpen((open) => !open)}
                            className="relative h-11 w-11 rounded-full hover:bg-white/10 lg:hidden"
                        >
                            <span className={`absolute left-3 right-3 h-0.5 bg-white transition-all duration-300 ${menuOpen ? 'top-[21px] rotate-45' : 'top-[17px]'}`} />
                            <span className={`absolute left-3 right-3 h-0.5 bg-white transition-all duration-300 ${menuOpen ? 'top-[21px] -rotate-45' : 'top-[25px]'}`} />
                        </button>
                    </div>
                </div>
            </header>

            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ clipPath: 'inset(0 0 100% 0)' }}
                        animate={{ clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ clipPath: 'inset(0 0 100% 0)' }}
                        transition={{ duration: 0.5, ease: [0.22, 0.8, 0.2, 1] }}
                        data-lenis-prevent
                        className="nav-font fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-[#0c0c0c] px-5 pb-10 pt-24 text-white lg:hidden"
                    >
                        <nav aria-label="Menu">
                            <ul className="border-b border-white/15 pb-6">
                                {[...MAIN_LINKS, ...SERVICE_LINKS].map(([label, to], index) => (
                                    <li key={to} className="rise" style={{ '--d': `${0.08 + index * 0.04}s` }}>
                                        <Link to={to} className="block py-1.5 font-wide text-[clamp(1.75rem,8vw,2.5rem)] leading-tight">{label}</Link>
                                    </li>
                                ))}
                            </ul>
                            <ul className="grid grid-cols-2 gap-x-4 pt-5">
                                {[...MORE_LINKS, ['Saved places', '/favorites']].map(([label, to]) => (
                                    <li key={to}><Link to={to} className="block py-2.5">{label}</Link></li>
                                ))}
                            </ul>
                        </nav>
                        <div className="mt-6 flex items-center gap-3">
                            <Link to="/plan-trip" className="flex h-12 flex-1 items-center justify-center rounded-full bg-white font-semibold text-black">Plan a trip</Link>
                            <CurrencySelect className="!h-12 md:hidden" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </>
    );
}
