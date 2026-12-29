import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPublicTrainers } from '../../lib/db';
import { STARTER_TRAINERS } from '../../lib/defaults';
import type { TrainerRecord } from '../../lib/types';
import { ImageWithFallback, Reveal, StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';

export function TrainersPage() {
  const [trainers, setTrainers] = useState<TrainerRecord[]>(
    STARTER_TRAINERS.map((t, i) => ({ ...t, id: `preview_t${i + 1}` }))
  );

  useEffect(() => {
    let active = true;
    fetchPublicTrainers().then((rows) => {
      if (!active) return;
      const visible = rows.filter((t) => t.status === 'active');
      if (visible.length > 0) setTrainers(visible);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pt-28 sm:pt-36 max-w-[1320px] mx-auto px-5 sm:px-8">
      <Reveal className="max-w-2xl">
        <p className="text-xs font-medium text-[#C6FF3D] mb-4">Coaching Roster</p>
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[0.94] text-balance">
          Coaches accountable to your numbers.
        </h1>
        <p className="text-base text-[#929A91] leading-relaxed mt-5">
          Strength specialists, conditioning leads, and clinical physiotherapists collaborating to keep you strong, resilient, and steadily progressing.
        </p>
      </Reveal>

      <StaggerGrid className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {trainers.map((t) => (
          <StaggerItem key={t.id} className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden flex flex-col">
            <div className="aspect-[3/4] overflow-hidden bg-[#171C18]">
              <ImageWithFallback
                src={t.photoUrl}
                alt={`${t.name} — ${t.role}`}
                className="w-full h-full object-cover object-top"
                fallbackTitle={t.name}
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#C6FF3D]">{t.role}</p>
              <h2 className="font-display text-2xl font-bold mt-1">{t.name}</h2>
              <p className="text-xs text-[#929A91] mt-1">
                {t.experience}
                {t.credentials ? ` · ${t.credentials}` : ''}
              </p>
              <p className="text-sm text-[#CFD6CE] leading-relaxed mt-4 flex-1">{t.bio}</p>
              <p className="text-xs text-[#929A91] pt-4 mt-4 border-t border-white/[0.08]">
                Focus: <span className="text-white">{t.specialty}</span>
              </p>
            </div>
          </StaggerItem>
        ))}
      </StaggerGrid>

      <Reveal className="mt-20 text-center">
        <p className="text-sm text-[#929A91] mb-4">Interested in 1-on-1 personal training?</p>
        <Link
          to="/contact"
          className="inline-block px-6 py-3 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors"
        >
          Request a Coaching Consultation
        </Link>
      </Reveal>
    </div>
  );
}
