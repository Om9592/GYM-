import React, { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { fetchPublicPlans, fetchPublicTrainers } from '../../lib/db';
import {
  DEFAULT_GYM_SETTINGS,
  FACILITIES_SHOWCASE,
  GALLERY_ITEMS,
  STARTER_PLANS,
  STARTER_TRAINERS,
  TESTIMONIALS,
} from '../../lib/defaults';
import type { GymSettings, MembershipPlan, TrainerRecord } from '../../lib/types';
import { formatCurrency, GYM_IMAGES } from '../../lib/utils';
import {
  AnimatedCounter,
  EASE_PREMIUM,
  ImageWithFallback,
  MagneticButton,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';

export function HomePage() {
  const ctx = useOutletContext<{ settings?: GymSettings } | null>();
  const settings = ctx?.settings || DEFAULT_GYM_SETTINGS;

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  const [plans, setPlans] = useState<MembershipPlan[]>(
    STARTER_PLANS.map((p, idx) => ({ ...p, id: `preview_${idx + 1}` }))
  );
  const [trainers, setTrainers] = useState<TrainerRecord[]>(
    STARTER_TRAINERS.map((t, idx) => ({ ...t, id: `preview_t${idx + 1}` }))
  );

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicPlans(), fetchPublicTrainers()]).then(([p, t]) => {
      if (!active) return;
      const activePlans = p.filter((item) => item.status === 'active');
      const activeTrainers = t.filter((item) => item.status === 'active');
      if (activePlans.length > 0) setPlans(activePlans);
      if (activeTrainers.length > 0) setTrainers(activeTrainers);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#090B0A] text-white">
      {/* FULL-SCREEN PARALLAX HERO */}
      <section ref={heroRef} className="relative min-h-[100svh] flex items-end overflow-hidden pt-24 pb-16 sm:pb-24">
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 will-change-transform"
        >
          <ImageWithFallback
            src={GYM_IMAGES.hero}
            alt="Ironhouse private strength and conditioning club interior"
            className="w-full h-full object-cover object-center"
            fallbackTitle="Ironhouse Performance Club"
          />
        </motion.div>

        {/* Measured contrast scrim + soft ambient radial accent */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B0A] via-[#090B0A]/55 to-[#090B0A]/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B0A]/85 via-[#090B0A]/30 to-transparent" />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.14, 0.24, 0.14], scale: [1, 1.06, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#C6FF3D]/15 blur-[130px]"
        />

        <motion.div
          style={{ y: copyY }}
          className="relative z-10 max-w-[1320px] mx-auto w-full px-5 sm:px-8"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_PREMIUM }}
            className="text-xs sm:text-sm font-medium tracking-wide text-[#C6FF3D] mb-5"
          >
            Indiranagar, Bengaluru · Strength & Conditioning Club
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_PREMIUM }}
            className="font-display font-bold uppercase tracking-[-0.015em] leading-[0.9] text-white text-balance max-w-4xl"
            style={{ fontSize: 'clamp(3.25rem, 8.2vw, 7.25rem)' }}
          >
            BUILD YOUR STRONGER SELF.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: EASE_PREMIUM }}
            className="text-base sm:text-lg text-[#D5DCD4] max-w-xl leading-relaxed mt-6"
          >
            Architectural training spaces, evidence-based strength coaching, contrast recovery, and a unified portal tracking every renewal, receipt, and session.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28, ease: EASE_PREMIUM }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link to="/register">
              <MagneticButton className="px-7 py-3.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#D4FF66] transition-colors whitespace-nowrap">
                Join Now
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </Link>
            <Link
              to="/plans"
              className="px-7 py-3.5 rounded-lg border border-white/[0.2] bg-white/[0.04] backdrop-blur-md text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-white/[0.1] transition-colors whitespace-nowrap"
            >
              Explore Memberships
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* PROOF STRIP BELOW HERO */}
      <section className="border-y border-white/[0.09] bg-[#0C0F0D]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-white">
              <AnimatedCounter value={6400} suffix=" sq ft" />
            </p>
            <p className="text-xs sm:text-sm text-[#929A91] mt-1">Purpose-built training floor</p>
          </div>
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-white">
              <AnimatedCounter value={8} />
            </p>
            <p className="text-xs sm:text-sm text-[#929A91] mt-1">Oak Olympic lifting platforms</p>
          </div>
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-white">
              <AnimatedCounter value={350} suffix=" max" />
            </p>
            <p className="text-xs sm:text-sm text-[#929A91] mt-1">Capped active club roster</p>
          </div>
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#C6FF3D]">
              <AnimatedCounter value={94} suffix="%" />
            </p>
            <p className="text-xs sm:text-sm text-[#929A91] mt-1">Annual member retention rate</p>
          </div>
        </div>
      </section>

      {/* ABOUT / PHILOSOPHY */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-24 sm:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#C6FF3D] mb-4">About the Club</p>
            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[0.96] text-balance">
              Built for people who treat training as a craft.
            </h2>
            <p className="text-base text-[#929A91] leading-relaxed mt-6 max-w-xl">
              We eliminated overcrowded cable stacks, harsh glare, and guesswork spreadsheets. Every platform, lighting angle, and coaching block at Ironhouse is organized around measurable strength, durable conditioning, and structured recovery.
            </p>
            <div className="mt-10 pt-8 border-t border-white/[0.09] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-white">01. Capped Capacity</h3>
                <p className="text-sm text-[#929A91] mt-1.5 leading-relaxed">
                  Memberships are strictly capped so racks and platforms stay open during peak morning and evening hours.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">02. Managed Progress</h3>
                <p className="text-sm text-[#929A91] mt-1.5 leading-relaxed">
                  Track membership validity, check-ins, payment receipts, and upcoming fee reminders from a single clean dashboard.
                </p>
              </div>
            </div>
            <div className="mt-8">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#C6FF3D] transition-colors"
              >
                Read our story
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-white/[0.09] h-full min-h-[380px]">
              <ImageWithFallback
                src={GYM_IMAGES.strengthFloor}
                alt="Ironhouse matte steel free weights and calibrated plates"
                className="w-full h-full object-cover"
                fallbackTitle="Strength Floor"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY CHOOSE US — ASYMMETRIC BENTO */}
      <section className="border-t border-white/[0.08] bg-[#0B0E0C]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-24">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-xs font-medium text-[#C6FF3D] mb-3">Why Ironhouse</p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-balance">
                Every detail tuned for consistency.
              </h2>
            </div>
            <p className="text-sm text-[#929A91] max-w-md leading-relaxed">
              From calibrated competition iron to automated billing notices and instant receipt access, nothing interrupts your training cycle.
            </p>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <StaggerItem className="md:col-span-7 rounded-2xl bg-[#111512] border border-white/[0.09] p-8 flex flex-col justify-between min-h-[260px]">
              <span className="font-mono-data text-xs text-[#929A91]">01</span>
              <div className="mt-10">
                <h3 className="font-display text-3xl font-bold tracking-tight">Calibrated Strength Engineering</h3>
                <p className="text-sm text-[#929A91] leading-relaxed mt-2.5 max-w-lg">
                  Competition racks, knurled steel dumbbells up to 60 kg, oak deadlift platforms, and specialized hypertrophy machines selected for natural biomechanics.
                </p>
              </div>
            </StaggerItem>
            <StaggerItem className="md:col-span-5 rounded-2xl bg-[#111512] border border-white/[0.09] p-8 flex flex-col justify-between min-h-[260px]">
              <span className="font-mono-data text-xs text-[#929A91]">02</span>
              <div className="mt-10">
                <h3 className="font-display text-3xl font-bold tracking-tight">Contrast Recovery Suite</h3>
                <p className="text-sm text-[#929A91] leading-relaxed mt-2.5">
                  Basalt 8°C cold plunges and kiln-dried cedar saunas sit steps off the lifting floor for systematic nervous-system recovery.
                </p>
              </div>
            </StaggerItem>
            <StaggerItem className="md:col-span-5 rounded-2xl bg-[#111512] border border-white/[0.09] p-8 flex flex-col justify-between min-h-[240px]">
              <span className="font-mono-data text-xs text-[#929A91]">03</span>
              <div className="mt-10">
                <h3 className="font-display text-3xl font-bold tracking-tight">Accredited Coaching</h3>
                <p className="text-sm text-[#929A91] leading-relaxed mt-2.5">
                  Every coach holds CSCS, USAW, or clinical physiotherapy credentials with real competitive and return-to-load experience.
                </p>
              </div>
            </StaggerItem>
            <StaggerItem className="md:col-span-7 rounded-2xl bg-[#111512] border border-white/[0.09] p-8 flex flex-col justify-between min-h-[240px]">
              <span className="font-mono-data text-xs text-[#929A91]">04</span>
              <div className="mt-10">
                <h3 className="font-display text-3xl font-bold tracking-tight">Transparent Digital Club Operations</h3>
                <p className="text-sm text-[#929A91] leading-relaxed mt-2.5 max-w-lg">
                  Members inspect exact expiry dates, days remaining, downloadable fee receipts, and attendance logs anytime inside the Member Portal.
                </p>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* MEMBERSHIP PLANS PREVIEW */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-24 sm:py-28">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-medium text-[#C6FF3D] mb-3">Memberships</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-balance">
              Straightforward tiers. Zero hidden fees.
            </h2>
          </div>
          <Link
            to="/plans"
            className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#C6FF3D] transition-colors whitespace-nowrap"
          >
            Compare all plans
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.slice(0, 4).map((plan) => (
            <StaggerItem
              key={plan.id}
              className={`rounded-2xl p-6 flex flex-col justify-between border transition-colors duration-200 ${
                plan.featured
                  ? 'bg-[#151B16] border-[#C6FF3D]/45'
                  : 'bg-[#111512] border-white/[0.09] hover:border-white/[0.18]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#929A91] mb-4">
                  <span>{plan.durationLabel}</span>
                  {plan.featured && <span className="text-[#C6FF3D] font-medium">Most chosen</span>}
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-white">{plan.name}</h3>
                {plan.targetAudience && (
                  <p className="text-xs text-[#929A91] mt-1">{plan.targetAudience}</p>
                )}

                <div className="mt-6 pb-6 border-b border-white/[0.08]">
                  <span className="font-display text-4xl font-bold tabular-nums text-white">
                    {formatCurrency(plan.price, settings.currency)}
                  </span>
                  <span className="text-xs text-[#929A91] ml-1.5">/ {plan.durationDays} days</span>
                </div>

                <ul className="mt-6 space-y-2.5">
                  {plan.benefits.slice(0, 4).map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#CFD6CE]">
                      <Check className="w-4 h-4 text-[#C6FF3D] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/register"
                className={`mt-8 w-full py-2.5 rounded-lg text-center text-sm font-semibold transition-colors ${
                  plan.featured
                    ? 'bg-[#C6FF3D] text-[#090B0A] hover:bg-[#D4FF66]'
                    : 'bg-white/[0.06] text-white hover:bg-white/[0.12]'
                }`}
              >
                Select Plan
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* TRAINERS PREVIEW */}
      <section className="border-t border-white/[0.08] bg-[#0B0E0C]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-24">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-xs font-medium text-[#C6FF3D] mb-3">Coaching Team</p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
                Guided by specialists, not scripts.
              </h2>
            </div>
            <Link
              to="/trainers"
              className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#C6FF3D] transition-colors whitespace-nowrap"
            >
              Meet all coaches
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trainers.slice(0, 3).map((trainer) => (
              <StaggerItem key={trainer.id} className="group">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#111512] border border-white/[0.09] mb-4">
                  <ImageWithFallback
                    src={trainer.photoUrl}
                    alt={`${trainer.name} — ${trainer.role}`}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={trainer.name}
                  />
                </div>
                <p className="text-xs text-[#929A91]">
                  {trainer.role}
                  <span aria-hidden="true" className="mx-2 text-white/25">·</span>
                  {trainer.experience}
                </p>
                <h3 className="font-display text-2xl font-bold tracking-tight mt-1">{trainer.name}</h3>
                <p className="text-sm text-[#929A91] mt-1.5 leading-relaxed line-clamp-2">{trainer.bio}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* FACILITIES SPOTLIGHT */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-24 sm:py-28">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-medium text-[#C6FF3D] mb-3">Facilities</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
              Three spaces, one training rhythm.
            </h2>
          </div>
          <Link
            to="/facilities"
            className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#C6FF3D] transition-colors whitespace-nowrap"
          >
            Explore facilities
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>

        <div className="space-y-10">
          {FACILITIES_SHOWCASE.slice(0, 2).map((fac, idx) => (
            <Reveal
              key={fac.number}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden"
            >
              <div className={`lg:col-span-7 min-h-[300px] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <ImageWithFallback
                  src={fac.image}
                  alt={fac.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={fac.title}
                />
              </div>
              <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center">
                <p className="font-mono-data text-xs text-[#C6FF3D] mb-3">{fac.number}. {fac.title}</p>
                <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{fac.title}</h3>
                <p className="text-xs text-[#929A91] mt-2">{fac.specs}</p>
                <p className="text-sm text-[#CFD6CE] leading-relaxed mt-5">{fac.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="border-t border-white/[0.08] bg-[#0B0E0C]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-24">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-medium text-[#C6FF3D] mb-3">Inside Ironhouse</p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">Atmosphere & discipline.</h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#C6FF3D] transition-colors whitespace-nowrap"
            >
              View full gallery
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GALLERY_ITEMS.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                to="/gallery"
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/[0.09] block"
              >
                <ImageWithFallback
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallbackTitle={item.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <p className="text-xs text-[#C6FF3D]">{item.category}</p>
                  <p className="font-display text-xl font-bold mt-0.5">{item.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-24 sm:py-28">
        <Reveal className="mb-12">
          <p className="text-xs font-medium text-[#C6FF3D] mb-3">Member Outcomes</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">Measured results, not slogans.</h2>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <StaggerItem
              key={t.name}
              className="rounded-2xl bg-[#111512] border border-white/[0.09] p-7 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono-data text-xs text-[#C6FF3D] mb-4">{t.result}</p>
                <p className="text-sm sm:text-base text-[#E4E9E3] leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="mt-8 pt-5 border-t border-white/[0.08]">
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="text-xs text-[#929A91] mt-0.5">{t.role}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pb-8">
        <Reveal className="rounded-3xl bg-[#111512] border border-white/[0.09] px-8 py-14 sm:px-14 sm:py-20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
          <div>
            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[0.95] text-balance max-w-2xl">
              Book a private floor tour or start your membership today.
            </h2>
            <p className="text-sm sm:text-base text-[#929A91] mt-4 max-w-xl">
              {settings.address}, {settings.city} · {settings.openingHours}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link to="/register">
              <MagneticButton className="px-7 py-3.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors whitespace-nowrap">
                Join Now
              </MagneticButton>
            </Link>
            <Link
              to="/contact"
              className="px-7 py-3.5 rounded-lg border border-white/[0.15] text-white text-sm font-medium hover:bg-white/[0.06] transition-colors whitespace-nowrap"
            >
              Contact Us
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
