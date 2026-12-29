import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { extractFriendlyError } from '../../lib/firebase';

export function ForgotPasswordPage() {
  const { sendResetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      await sendResetPassword(email);
      setSent(true);
    } catch (err) {
      setErrorMsg(extractFriendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md rounded-2xl bg-[#111512] border border-white/[0.09] p-8"
      >
        <Link to="/login" className="inline-flex items-center gap-2 text-xs text-[#929A91] hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>

        {sent ? (
          <div>
            <CheckCircle2 className="w-10 h-10 text-[#C6FF3D] mb-4" />
            <h1 className="font-display text-4xl font-bold tracking-tight">Check your inbox</h1>
            <p className="text-sm text-[#929A91] leading-relaxed mt-3">
              We requested a password reset link for <span className="text-white">{email}</span>. Follow the link in your email to choose a new password.
            </p>
            <Link
              to="/login"
              className="mt-7 block w-full py-3 rounded-xl bg-[#C6FF3D] text-[#090B0A] text-center text-sm font-semibold hover:bg-[#D4FF66] transition-colors"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight">Reset password</h1>
            <p className="text-sm text-[#929A91] leading-relaxed mt-2">
              Enter the email linked to your Ironhouse account and we will send reset instructions.
            </p>

            {errorMsg && (
              <div className="mt-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200 leading-relaxed">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-medium text-[#929A91] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white placeholder:text-[#929A91]/60 focus:border-[#C6FF3D] outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-xl bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors disabled:opacity-60"
              >
                {busy ? 'Sending link...' : 'Send Reset Link'}
              </button>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
}
