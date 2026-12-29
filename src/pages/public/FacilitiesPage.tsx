import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { FACILITIES_SHOWCASE } from '../../lib/defaults';
import { ImageWithFallback, Reveal } from '../../components/ui/MotionPrimitives';

export function FacilitiesPage() {
  return (
    <div className="pt-28 sm:pt-36 max-w-[1320px] mx-auto px-5 sm:px-8">
      <Reveal className="max-w-2xl">
        <p className="text-xs font-medium text-[#C6FF3D] mb-4">Club Facilities</p>
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[0.94] text-balance">
          Architecture engineered around output and recovery.
        </h1>
        <p className="text-base text-[#929A91] leading-relaxed mt-5">
          Every zone inside Ironhouse is acoustically dampened, HEPA-filtered, and stocked with competition-grade hardware.
        </p>
      </Reveal>

      <div className="mt-16 space-y-12">
        {FACILITIES_SHOWCASE.map((zone, idx) => (
          <Reveal
            key={zone.number}
            className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden items-stretch"
          >
            <div className={`lg:col-span-7 min-h-[340px] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <ImageWithFallback
                src={zone.image}
                alt={zone.title}
                className="w-full h-full object-cover"
                fallbackTitle={zone.title}
              />
            </div>
            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center">
              <p className="font-mono-data text-xs text-[#C6FF3D] mb-3">{zone.number}. Club Zone</p>
              <h2 className="font-display text-4xl font-bold tracking-tight">{zone.title}</h2>
              <p className="text-xs text-[#929A91] mt-2">{zone.specs}</p>
              <p className="text-sm text-[#CFD6CE] leading-relaxed mt-5">{zone.description}</p>
              <ul className="mt-6 pt-6 border-t border-white/[0.08] space-y-2.5">
                {zone.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-[#E4E9E3]">
                    <Check className="w-4 h-4 text-[#C6FF3D] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16 flex justify-center">
        <Link
          to="/contact"
          className="px-7 py-3.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors"
        >
          Schedule a Private Walkthrough
        </Link>
      </Reveal>
    </div>
  );
}
