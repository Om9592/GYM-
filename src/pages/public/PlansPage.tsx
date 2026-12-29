import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Check } from 'lucide-react';
import { fetchPublicPlans } from '../../lib/db';
import { DEFAULT_GYM_SETTINGS, STARTER_PLANS } from '../../lib/defaults';
import type { GymSettings, MembershipPlan } from '../../lib/types';
import { formatCurrency } from '../../lib/utils';
import { Reveal, StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';

export function PlansPage() {
  const ctx = useOutletContext<{ settings?: GymSettings } | null>();
  const settings = ctx?.settings || DEFAULT_GYM_SETTINGS;

  const [plans, setPlans] = useState<MembershipPlan[]>(
    STARTER_PLANS.map((p, idx) => ({ ...p, id: `preview_${idx + 1}` }))
  );

  useEffect(() => {
    let active = true;
    fetchPublicPlans().then((rows) => {
      if (!active) return;
      const visible = rows.filter((p) => p.status === 'active');
      if (visible.length > 0) setPlans(visible);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pt-28 sm:pt-36 max-w-[1320px] mx-auto px-5 sm:px-8">
      <Reveal className="max-w-2xl">
        <p className="text-xs font-medium text-[#C6FF3D] mb-4">Membership Plans</p>
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[0.94] text-balance">
          Choose the cycle that fits your block.
        </h1>
        <p className="text-base text-[#929A91] leading-relaxed mt-5">
          All tiers include full access to the strength arena, digital membership card, transparent fee receipts, and automated renewal reminders.
        </p>
      </Reveal>

      <StaggerGrid className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <StaggerItem
            key={plan.id}
            className={`rounded-2xl p-8 border flex flex-col justify-between ${
              plan.featured
                ? 'bg-[#151B16] border-[#C6FF3D]/45'
                : 'bg-[#111512] border-white/[0.09]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-4 text-xs text-[#929A91]">
                <span>{plan.durationLabel} · {plan.durationDays} days validity</span>
                {plan.featured && <span className="text-[#C6FF3D] font-medium">Recommended</span>}
              </div>
              <h2 className="font-display text-4xl font-bold tracking-tight mt-3">{plan.name}</h2>
              {plan.targetAudience && (
                <p className="text-sm text-[#929A91] mt-1">{plan.targetAudience}</p>
              )}

              <div className="mt-6 pb-6 border-b border-white/[0.08] flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold tabular-nums">
                  {formatCurrency(plan.price, settings.currency)}
                </span>
                <span className="text-xs text-[#929A91]">
                  {settings.taxRate ? `excl. ${settings.taxRate}% GST` : 'all-inclusive'}
                </span>
              </div>

              <p className="text-sm text-[#CFD6CE] leading-relaxed mt-6">{plan.description}</p>

              <ul className="mt-6 space-y-3">
                {plan.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-[#E4E9E3]">
                    <Check className="w-4 h-4 text-[#C6FF3D] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className={`px-6 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  plan.featured
                    ? 'bg-[#C6FF3D] text-[#090B0A] hover:bg-[#D4FF66]'
                    : 'bg-white text-[#090B0A] hover:bg-neutral-200'
                }`}
              >
                Join on {plan.durationLabel}
              </Link>
              <Link
                to="/contact"
                className="px-5 py-3 rounded-lg border border-white/[0.14] text-sm text-white hover:bg-white/[0.05] transition-colors"
              >
                Ask a Question
              </Link>
            </div>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </div>
  );
}
