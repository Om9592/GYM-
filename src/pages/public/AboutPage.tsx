import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GYM_IMAGES } from '../../lib/utils';
import { ImageWithFallback, Reveal } from '../../components/ui/MotionPrimitives';

export function AboutPage() {
  return (
    <div className="pt-28 sm:pt-36 max-w-[1320px] mx-auto px-5 sm:px-8">
      <Reveal className="max-w-3xl">
        <p className="text-xs font-medium text-[#C6FF3D] mb-4">About Ironhouse</p>
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[0.94] text-balance">
          A quieter, sharper environment for serious physical work.
        </h1>
        <p className="text-base sm:text-lg text-[#929A91] leading-relaxed mt-6">
          Founded to replace chaotic big-box gyms, Ironhouse combines calibrated strength infrastructure, accredited coaches, and calm architectural design under one capped membership roof.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-14 rounded-2xl overflow-hidden border border-white/[0.09] aspect-[16/8]">
        <ImageWithFallback
          src={GYM_IMAGES.hero}
          alt="Main strength arena at Ironhouse"
          className="w-full h-full object-cover"
          fallbackTitle="Ironhouse Main Arena"
        />
      </Reveal>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-white/[0.09] pt-12">
        <Reveal>
          <p className="font-mono-data text-xs text-[#C6FF3D]">01</p>
          <h2 className="font-display text-3xl font-bold mt-2">Coaching First</h2>
          <p className="text-sm text-[#929A91] leading-relaxed mt-3">
            Every new member begins with a movement screen and strength baseline so training progresses intelligently across quarterly blocks.
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="font-mono-data text-xs text-[#C6FF3D]">02</p>
          <h2 className="font-display text-3xl font-bold mt-2">No Overcrowding</h2>
          <p className="text-sm text-[#929A91] leading-relaxed mt-3">
            We cap active rosters at 350 athletes. Morning lifts move smoothly with open oak platforms and dedicated pacing bays.
          </p>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="font-mono-data text-xs text-[#C6FF3D]">03</p>
          <h2 className="font-display text-3xl font-bold mt-2">Recovery as Training</h2>
          <p className="text-sm text-[#929A91] leading-relaxed mt-3">
            Basalt cold plunges and dry cedar saunas are built directly into the club flow rather than treated as an afterthought.
          </p>
        </Reveal>
      </div>

      <Reveal className="mt-24 rounded-2xl bg-[#111512] border border-white/[0.09] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Experience the floor in person.</h2>
          <p className="text-sm text-[#929A91] mt-2">Schedule a complimentary walkthrough with our coaching team.</p>
        </div>
        <Link
          to="/contact"
          className="px-6 py-3 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#D4FF66] transition-colors whitespace-nowrap"
        >
          Book a Tour
          <ArrowRight className="w-4 h-4" />
        </Link>
      </Reveal>
    </div>
  );
}
