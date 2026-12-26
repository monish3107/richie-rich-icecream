import { ArrowLeft } from 'lucide-react';
import type { Customer } from '../types';
import { JoinSection } from '../components/JoinSection';
import { RichieRichCrest } from '../components/RichieRichCrest';
import { navigateTo } from '../lib/format';

function getSourceFromUrl(): Customer['registrationSource'] {
  const raw = new URLSearchParams(window.location.search).get('source')?.toLowerCase();
  if (raw === 'counter' || raw === 'packaging' || raw === 'poster' || raw === 'website') {
    return raw;
  }
  return 'counter';
}

export function JoinPage() {
  const source = getSourceFromUrl();

  return (
    <div className="min-h-screen bg-[#0B0907] text-[#FAF3E3] flex flex-col">
      <header className="px-5 sm:px-8 h-16 flex items-center justify-between border-b border-[#D4AA48]/20">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="inline-flex items-center gap-2.5"
        >
          <RichieRichCrest size={36} />
          <span className="font-script text-2xl gold-gradient-text pr-1">Richie Rich</span>
        </a>
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B6A893] hover:text-[#FAF3E3] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Menu
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-xl">
          <div className="mb-7 text-center">
            <p className="text-xs tracking-[0.16em] uppercase text-[#F2CF6E] font-bold">
              रिची रिच · Tagore Nagar
            </p>
            <h1 className="mt-2 font-script text-4xl sm:text-5xl gold-gradient-text pr-1">
              Exclusive Updates
            </h1>
            <p className="mt-3 text-sm text-[#B6A893] leading-relaxed max-w-md mx-auto">
              Optional updates on seasonal flavours, festive specials, and new launches at Richie Rich.
            </p>
          </div>

          <JoinSection source={source} compact />

          <p className="mt-6 text-center text-xs text-[#B6A893]/80">
            G47, Tagore Nagar, Opposite Tagore Nagar Vyayamshala · +91 97680 45159
          </p>
        </div>
      </main>
    </div>
  );
}
