import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SafeImage from './SafeImage';
import { useToast } from '../contexts/ToastContext';
import { toggleSavedPlace, useSavedPlaces } from '../services/savedPlaces';

export default function FavoritesPage() {
  const toast = useToast();
  const favorites = useSavedPlaces();

  const removeFavorite = (place) => {
    toggleSavedPlace(place);
    toast.info(`Removed ${place.name} from saved places`);
  };

  return (
    <section className="min-h-screen w-full bg-[#0c0c0c] pt-32 pb-24 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-mono text-brand-gold uppercase tracking-[0.3em]">Personal Collection</span>
          <h1 className="font-serif text-4xl sm:text-6xl text-white">Your Saved <span className="text-brand-gold italic">Sanctuaries</span></h1>
          <p className="text-white/60 text-sm max-w-md mx-auto">
            Kept on this device. No account needed.
          </p>
        </div>

        {favorites.length === 0 ? (
          <div className="py-16 text-center bg-[#121214] border border-white/10 rounded-3xl p-8 space-y-4">
            <span className="text-4xl block">♡</span>
            <h3 className="font-serif text-2xl text-white">No Saved Places Yet</h3>
            <p className="text-white/60 text-xs max-w-sm mx-auto">
              Explore our global sanctuaries and click "♡ Save" to save your favorite destinations.
            </p>
            <Link to="/travel" className="inline-block px-8 py-3 rounded-full bg-brand-gold text-black font-bold text-xs uppercase tracking-widest hover:bg-white transition-colors">
              Browse Destinations
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((item) => (
              <motion.div
                key={item.slug}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#141416] border border-white/10 rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between group"
              >
                <div className="h-52 relative overflow-hidden">
                  <SafeImage src={item.image} alt={item.name} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500" />
                  <button
                    onClick={() => removeFavorite(item)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-red-400 flex items-center justify-center hover:bg-black"
                    title="Remove from favorites"
                  >
                    ♥
                  </button>
                  <span className="absolute bottom-3 left-4 text-[10px] font-mono text-white/80 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                    {item.location}
                  </span>
                </div>

                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif text-2xl text-white group-hover:text-brand-gold transition-colors">{item.name}</h4>
                    <span className="font-mono text-lg font-bold text-brand-gold block mt-1">{item.price}</span>
                  </div>

                  <Link
                    to={`/places/${item.slug}`}
                    className="w-full py-2.5 rounded-full bg-white/10 text-white text-center text-xs font-bold uppercase tracking-widest hover:bg-brand-gold hover:text-black transition-colors block"
                  >
                    View Sanctuary →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
