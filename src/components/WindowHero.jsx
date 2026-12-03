import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { destinations } from '../data/destinations';

const VIEWS = [
    { label: 'Above the clouds', file: 'wing-golden-hour' },
    { label: 'Santorini', file: 'santorini-hero' },
    { label: 'Palms at dusk', file: 'tropical-sunset-palms' }
];

const SHADE_MS = 700;
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One aircraft window in a matte cabin wall. The shade lifts to show the view. */
function CabinWindow() {
    const [view, setView] = useState(0);      // what is outside the glass
    const [chosen, setChosen] = useState(0);  // what the passenger picked
    const [open, setOpen] = useState(false);
    const frameRef = useRef(null);
    const videoRef = useRef(null);
    const timerRef = useRef(null);

    // Lift the shade once there is something to see (the poster covers slow networks).
    useEffect(() => {
        const video = videoRef.current;
        if (prefersStill()) video.pause();
        const lift = () => setOpen(true);
        const fallback = setTimeout(lift, 900);
        video.addEventListener('playing', lift, { once: true });
        return () => {
            clearTimeout(fallback);
            video.removeEventListener('playing', lift);
        };
    }, [view]);

    useEffect(() => () => clearTimeout(timerRef.current), []);

    const choose = useCallback((index) => {
        if (index === chosen) return;
        clearTimeout(timerRef.current);
        setChosen(index);
        setOpen(false);
        timerRef.current = setTimeout(() => {
            if (index === view) setOpen(true);
            else setView(index);
        }, SHADE_MS);
    }, [chosen, view]);

    // The view shifts against the frame as the pointer moves, and the shade
    // comes down as the page scrolls away. Both write CSS variables only.
    useEffect(() => {
        if (prefersStill()) return undefined;
        const frame = frameRef.current;
        const onMove = (event) => {
            if (event.pointerType !== 'mouse') return;
            frame.style.setProperty('--px', `${(0.5 - event.clientX / window.innerWidth) * 26}px`);
            frame.style.setProperty('--py', `${(0.5 - event.clientY / window.innerHeight) * 20}px`);
        };
        const onScroll = () => {
            const pull = Math.min(0.75, Math.max(0, window.scrollY / window.innerHeight));
            frame.style.setProperty('--pull', pull.toFixed(3));
        };
        onScroll();
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    const { file, label } = VIEWS[view];
    return (
        <div className="flex flex-col items-center">
            <div ref={frameRef} className={`cabin-window ${open ? 'is-open' : ''}`}>
                <div className="cabin-window__glass">
                    <video
                        key={file}
                        ref={videoRef}
                        src={`/videos/${file}.mp4`}
                        poster={`/videos/${file}.jpg`}
                        aria-label={`View from the window: ${label}`}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="cabin-window__view"
                    />
                    <div className="cabin-window__shade" aria-hidden="true"><span /></div>
                </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-center sm:gap-1" role="group" aria-label="Change the view">
                {VIEWS.map((item, index) => (
                    <button
                        key={item.file}
                        type="button"
                        aria-pressed={chosen === index}
                        onClick={() => choose(index)}
                        className={`min-h-11 whitespace-nowrap rounded-full px-2.5 text-[13px] transition-colors sm:px-4 sm:text-sm ${chosen === index ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'}`}
                    >{item.label}</button>
                ))}
            </div>
        </div>
    );
}

function TripForm() {
    const navigate = useNavigate();
    const [destination, setDestination] = useState('goa');
    const [days, setDays] = useState('4');
    const submit = (event) => {
        event.preventDefault();
        navigate(`/plan-trip?destination=${destination}&days=${days}`);
    };
    return (
        <form onSubmit={submit} className="flex w-full max-w-[30rem] rounded-2xl border border-white/15 bg-[#151515] p-1.5">
            <label className="min-w-0 flex-1 px-3.5 py-1.5">
                <span className="block text-[13px] text-white/60">Where to</span>
                <select value={destination} onChange={(event) => setDestination(event.target.value)} className="-ml-1 w-full bg-transparent font-medium">
                    {destinations.map((place) => <option key={place.slug} value={place.slug} className="bg-[#151515]">{place.name}</option>)}
                </select>
            </label>
            <label className="border-l border-white/15 px-3.5 py-1.5">
                <span className="block text-[13px] text-white/60">Days</span>
                <select value={days} onChange={(event) => setDays(event.target.value)} className="-ml-1 bg-transparent font-medium">
                    {[2, 3, 4, 5, 6, 7].map((count) => <option key={count} className="bg-[#151515]">{count}</option>)}
                </select>
            </label>
            <button type="submit" className="whitespace-nowrap rounded-[10px] bg-white px-5 font-semibold text-black transition-colors hover:bg-brand-gold">Plan it</button>
        </form>
    );
}

export default function WindowHero() {
    return (
        <section className="nav-font overflow-hidden bg-[#0c0c0c] pt-[72px] text-white">
            <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-x-10 gap-y-9 px-5 pb-14 pt-9 md:px-8 lg:min-h-[calc(100svh-72px)] lg:grid-cols-[1.35fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:py-8">
                <h1 className="widen font-wide text-[clamp(3.1rem,8.1vw,9rem)] leading-[0.94] lg:row-start-2">Take the window seat</h1>
                <div className="rise lg:col-start-2 lg:row-span-4 lg:row-start-1" style={{ '--d': '0.1s' }}><CabinWindow /></div>
                <div className="rise lg:row-start-3" style={{ '--d': '0.3s' }}>
                    <p className="mb-7 max-w-[34rem] text-lg leading-relaxed text-white/75">
                        Stays, flights and private charters across India and beyond. Choose a place and how long you have, and get a day-by-day plan.
                    </p>
                    <TripForm />
                </div>
            </div>
        </section>
    );
}
