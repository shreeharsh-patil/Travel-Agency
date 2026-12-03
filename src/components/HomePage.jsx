import React from 'react';
import PricingSection from './PricingSection';
import BentoGrid from './BentoGrid';
import WindowHero from './WindowHero';

export default function HomePage() {
    return (
        <main className="w-full bg-[#0c0c0c]">
            <WindowHero />
            <div className="relative z-10 bg-[#0c0c0c]">
                <PricingSection />
                <BentoGrid />
            </div>
        </main>
    );
}
