import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { GALLERY_ITEMS } from '../../lib/defaults';
import { ImageWithFallback, Reveal } from '../../components/ui/MotionPrimitives';

const CATEGORIES = ['All', 'Architecture', 'Strength', 'Recovery', 'Training', 'Team'];

export function GalleryPage() {
  const [category, setCategory] = useState('All');
  const [activeItem, setActiveItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const visible = useMemo(
    () => (category === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((g) => g.category === category)),
    [category]
  );

  return (
    <div className="pt-28 sm:pt-36 max-w-[1320px] mx-auto px-5 sm:px-8">
      <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#C6FF3D] mb-4">Gallery</p>
          <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[0.94]">
            Inside the spaces and sessions.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#111512] border border-white/[0.09]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#C6FF3D] text-[#090B0A]'
                  : 'text-[#929A91] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {visible.map((item) => (
            <motion.button
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              onClick={() => setActiveItem(item)}
              className="group text-left rounded-2xl overflow-hidden bg-[#111512] border border-white/[0.09] hover:border-white/[0.2] transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <ImageWithFallback
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  fallbackTitle={item.title}
                />
              </div>
              <div className="p-5">
                <p className="text-xs text-[#C6FF3D]">{item.category}</p>
                <h2 className="font-display text-2xl font-bold mt-0.5">{item.title}</h2>
                <p className="text-xs text-[#929A91] mt-1.5">{item.caption}</p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {activeItem && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveItem(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-4xl w-full rounded-2xl overflow-hidden bg-[#111512] border border-white/[0.12]"
            >
              <button
                onClick={() => setActiveItem(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-black transition-colors"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="max-h-[72vh] overflow-hidden bg-black">
                <ImageWithFallback
                  src={activeItem.image}
                  alt={activeItem.title}
                  className="w-full h-full object-contain max-h-[72vh]"
                  fallbackTitle={activeItem.title}
                />
              </div>
              <div className="p-6">
                <p className="text-xs text-[#C6FF3D]">{activeItem.category}</p>
                <h3 className="font-display text-3xl font-bold mt-1">{activeItem.title}</h3>
                <p className="text-sm text-[#929A91] mt-1">{activeItem.caption}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
