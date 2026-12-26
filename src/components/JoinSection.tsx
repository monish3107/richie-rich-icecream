import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { Customer, SiteConfig } from '../types';

interface JoinSectionProps {
  source?: Customer['registrationSource'];
  compact?: boolean;
  config?: SiteConfig;
}

export function JoinSection({ source = 'website', compact = false, config }: JoinSectionProps) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [birthday, setBirthday] = useState('');
  // Explicitly unchecked by default per privacy & PRD requirements
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [emailConsent, setEmailConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Withdraw consent state
  const [showManageConsent, setShowManageConsent] = useState(false);
  const [manageMobile, setManageMobile] = useState('');
  const [manageMsg, setManageMsg] = useState<string | null>(null);
  const [manageErr, setManageErr] = useState<string | null>(null);
  const [managing, setManaging] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/customers/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          mobile,
          email,
          birthday,
          whatsappMarketingConsent: whatsappConsent,
          emailMarketingConsent: emailConsent,
          registrationSource: source,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not save your registration. Please check your details.');
      } else {
        setSuccess(data.message ?? 'Thank you for joining Richie Rich offers.');
        setName('');
        setMobile('');
        setEmail('');
        setBirthday('');
        setWhatsappConsent(false);
        setEmailConsent(false);
      }
    } catch {
      setError('Unable to connect right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (e: FormEvent) => {
    e.preventDefault();
    setManageErr(null);
    setManageMsg(null);
    setManaging(true);
    try {
      const res = await fetch('/api/customers/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: manageMobile,
          whatsappMarketingConsent: false,
          emailMarketingConsent: false,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setManageErr(data.error ?? 'Could not update consent preferences.');
      } else {
        setManageMsg('You have been opted out of promotional updates.');
        setManageMobile('');
      }
    } catch {
      setManageErr('Unable to connect right now. Please try again shortly.');
    } finally {
      setManaging(false);
    }
  };

  const formCard = (
    <div className="bg-[#14100C] border border-[#D4AA48]/24 rounded-sm p-6 sm:p-8">
      {success ? (
        <div className="py-6">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-[#D4AA48]/15 text-[#F2CF6E] border border-[#D4AA48]/35">
            <Check className="w-5 h-5" />
          </div>
          <h3 className="mt-4 font-script text-3xl gold-gradient-text pr-1">
            You&apos;re on the list
          </h3>
          <p className="mt-2 text-sm text-[#B6A893] leading-relaxed">{success}</p>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="mt-6 text-xs font-semibold text-[#F2CF6E] hover:text-[#FAF3E3] border-b border-[#D4AA48]/50 pb-0.5 cursor-pointer"
          >
            Register another family member
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`join-name-${source}`} className="block text-xs font-medium text-[#B6A893] mb-1.5">
                Full Name <span className="text-[#F2CF6E]">*</span>
              </label>
              <input
                id={`join-name-${source}`}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full h-11 px-3.5 bg-[#0B0907] border border-[#FAF3E3]/15 focus:border-[#D4AA48] rounded-sm text-sm text-[#FAF3E3] placeholder:text-[#B6A893]/60 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor={`join-mobile-${source}`} className="block text-xs font-medium text-[#B6A893] mb-1.5">
                Mobile Number <span className="text-[#F2CF6E]">*</span>
              </label>
              <input
                id={`join-mobile-${source}`}
                type="tel"
                inputMode="numeric"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full h-11 px-3.5 bg-[#0B0907] border border-[#FAF3E3]/15 focus:border-[#D4AA48] rounded-sm text-sm text-[#FAF3E3] placeholder:text-[#B6A893]/60 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor={`join-email-${source}`} className="block text-xs font-medium text-[#B6A893] mb-1.5">
                Email Address <span className="text-[#B6A893]/60">(optional)</span>
              </label>
              <input
                id={`join-email-${source}`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 bg-[#0B0907] border border-[#FAF3E3]/15 focus:border-[#D4AA48] rounded-sm text-sm text-[#FAF3E3] placeholder:text-[#B6A893]/60 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor={`join-bday-${source}`} className="block text-xs font-medium text-[#B6A893] mb-1.5">
                Birthday (DD/MM) <span className="text-[#B6A893]/60">(optional)</span>
              </label>
              <input
                id={`join-bday-${source}`}
                type="text"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                placeholder="e.g. 14/08"
                maxLength={5}
                className="w-full h-11 px-3.5 bg-[#0B0907] border border-[#FAF3E3]/15 focus:border-[#D4AA48] rounded-sm text-sm text-[#FAF3E3] placeholder:text-[#B6A893]/60 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappConsent}
                onChange={(e) => setWhatsappConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#D4AA48] shrink-0 cursor-pointer"
              />
              <span className="text-xs sm:text-[13px] text-[#FAF3E3]/90 leading-snug">
                I agree to receive promotional updates and offers on WhatsApp.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={emailConsent}
                onChange={(e) => setEmailConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#D4AA48] shrink-0 cursor-pointer"
              />
              <span className="text-xs sm:text-[13px] text-[#B6A893] leading-snug">
                I agree to receive promotional updates and offers by email.
              </span>
            </label>
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#F2A6A6] bg-[#3A1B1B]/60 border border-[#F2A6A6]/25 px-3.5 py-2.5 rounded-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 text-sm font-bold text-[#0B0907] gold-ribbon-bg hover:brightness-110 disabled:opacity-60 rounded-sm transition-all cursor-pointer"
          >
            {submitting ? 'Saving your details...' : config?.joinButtonLabel || 'Subscribe to Offer Updates'}
          </button>

          <p className="text-[11px] text-[#B6A893] leading-relaxed">
            Promotional consent is completely optional and never pre-selected. You may withdraw consent at any time.
          </p>
        </form>
      )}

      {/* Opt-out / consent withdrawal */}
      <div className="mt-6 pt-5 border-t border-[#FAF3E3]/8">
        <button
          type="button"
          onClick={() => {
            setShowManageConsent((p) => !p);
            setManageMsg(null);
            setManageErr(null);
          }}
          className="text-xs text-[#B6A893] hover:text-[#F2CF6E] transition-colors cursor-pointer"
        >
          {showManageConsent ? 'Hide opt-out options' : 'Want to opt out of promotional messages?'}
        </button>

        {showManageConsent && (
          <form onSubmit={handleWithdraw} className="mt-4 flex flex-col sm:flex-row gap-2.5">
            <input
              type="tel"
              required
              value={manageMobile}
              onChange={(e) => setManageMobile(e.target.value)}
              placeholder="Registered 10-digit mobile"
              className="flex-1 h-10 px-3 bg-[#0B0907] border border-[#FAF3E3]/15 rounded-sm text-xs text-[#FAF3E3] focus:border-[#D4AA48] focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              disabled={managing}
              className="h-10 px-4 text-xs font-medium text-[#FAF3E3] border border-[#FAF3E3]/20 hover:border-[#D4AA48] rounded-sm cursor-pointer whitespace-nowrap"
            >
              {managing ? 'Updating...' : 'Withdraw Consent'}
            </button>
          </form>
        )}
        {manageMsg && <p className="mt-2 text-xs text-[#F2CF6E]">{manageMsg}</p>}
        {manageErr && <p className="mt-2 text-xs text-[#F2A6A6]">{manageErr}</p>}
      </div>
    </div>
  );

  if (compact) return formCard;

  return (
    <section id="join" className="py-16 sm:py-24 bg-[#0B0907] border-t border-[#D4AA48]/18">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:pt-4">
            <p className="text-xs tracking-[0.16em] uppercase text-[#F2CF6E] font-bold">
              {config?.joinEyebrow || 'Stay Updated'}
            </p>
            <h2
              className="mt-3 font-script text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] gold-gradient-text pr-2"
              style={{ textWrap: 'balance' }}
            >
              {config?.joinHeading || 'Weekly Offers & New Flavours'}
            </h2>
            <p className="mt-4 text-[15px] text-[#B6A893] leading-relaxed max-w-[44ch]">
              {config?.joinDescription ||
                'Sign up below if you would like to hear about upcoming weekly specials, seasonal launches, and festive dessert updates from Richie Rich.'}
            </p>
            <p className="mt-6 text-xs text-[#B6A893]">
              {config?.joinFootnote || 'No spam · Explicit opt-in only · Withdraw anytime'}
            </p>
          </div>

          <div className="lg:col-span-7">{formCard}</div>
        </div>
      </div>
    </section>
  );
}
