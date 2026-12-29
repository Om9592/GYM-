import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { submitContactInquiry } from '../../lib/db';
import { DEFAULT_GYM_SETTINGS } from '../../lib/defaults';
import { extractFriendlyError } from '../../lib/firebase';
import type { GymSettings } from '../../lib/types';
import { isValidEmail } from '../../lib/validation';
import { Reveal } from '../../components/ui/MotionPrimitives';

export function ContactPage() {
  const ctx = useOutletContext<{ settings?: GymSettings } | null>();
  const settings = ctx?.settings || DEFAULT_GYM_SETTINGS;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState('Private Floor Tour');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg('Please add a brief message.');
      return;
    }

    setBusy(true);
    try {
      await submitContactInquiry({ fullName, email, phone, interest, message });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(extractFriendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-28 sm:pt-36 max-w-[1320px] mx-auto px-5 sm:px-8">
      <Reveal className="max-w-2xl">
        <p className="text-xs font-medium text-[#C6FF3D] mb-4">Contact Us</p>
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight leading-[0.94]">
          Visit the club or message our concierge.
        </h1>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <Reveal className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-7 space-y-6">
            <div className="flex items-start gap-4">
              <MapPin className="w-5 h-5 text-[#C6FF3D] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#929A91]">Location</p>
                <p className="text-sm text-white mt-1 leading-relaxed">
                  {settings.address}<br />{settings.city}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 pt-5 border-t border-white/[0.08]">
              <Clock className="w-5 h-5 text-[#C6FF3D] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#929A91]">Opening Hours</p>
                <p className="text-sm text-white mt-1 tabular-nums">{settings.openingHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 pt-5 border-t border-white/[0.08]">
              <Phone className="w-5 h-5 text-[#C6FF3D] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#929A91]">Phone</p>
                <p className="text-sm text-white mt-1 tabular-nums">{settings.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 pt-5 border-t border-white/[0.08]">
              <Mail className="w-5 h-5 text-[#C6FF3D] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#929A91]">Email</p>
                <a href={`mailto:${settings.email}`} className="text-sm text-white hover:text-[#C6FF3D] mt-1 block">
                  {settings.email}
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-7 rounded-2xl bg-[#111512] border border-white/[0.09] p-8 sm:p-10">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#C6FF3D] mx-auto mb-4" />
              <h2 className="font-display text-4xl font-bold">Inquiry received</h2>
              <p className="text-sm text-[#929A91] max-w-md mx-auto mt-3 leading-relaxed">
                Thank you, {fullName}. Your message has been logged with our club team and we will follow up at {email}.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFullName('');
                  setEmail('');
                  setPhone('');
                  setMessage('');
                }}
                className="mt-7 px-6 py-2.5 rounded-lg border border-white/[0.14] text-sm text-white hover:bg-white/[0.06] transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-display text-3xl font-bold">Send an inquiry</h2>
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs text-[#929A91] mb-1.5">Full name</label>
                  <input
                    id="c-name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-xs text-[#929A91] mb-1.5">Phone number</label>
                  <input
                    id="c-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-email" className="block text-xs text-[#929A91] mb-1.5">Email address</label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-interest" className="block text-xs text-[#929A91] mb-1.5">Interest</label>
                  <select
                    id="c-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
                  >
                    <option value="Private Floor Tour">Private Floor Tour</option>
                    <option value="Membership Plans">Membership Plans</option>
                    <option value="Personal Training">Personal Training</option>
                    <option value="Recovery Sanctuary">Recovery Sanctuary</option>
                    <option value="Billing & Support">Billing & Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-xs text-[#929A91] mb-1.5">Message</label>
                <textarea
                  id="c-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your training goals or preferred tour time."
                  className="w-full px-4 py-3 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="px-7 py-3 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors disabled:opacity-60"
              >
                {busy ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </div>
  );
}
