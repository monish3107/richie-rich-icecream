import { useState } from 'react';

interface RichieRichCrestProps {
  size?: number;
  className?: string;
}

const LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_235b1a194318de1d_c4807de9.png';

/**
 * Renders the official supplied Richie Rich circular crest logo PNG cleanly framed
 * so no outer corner background shows on dark surfaces.
 */
export function RichieRichCrest({ size = 48, className = '' }: RichieRichCrestProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-full bg-[#14100C] border border-[#D4AA48] flex items-center justify-center text-[#F2CF6E] font-bold text-xs shrink-0 ${className}`}
        aria-label="Richie Rich logo"
      >
        RR
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full overflow-hidden shrink-0 bg-[#0B0907] ring-1 ring-[#D4AA48]/50 ${className}`}
    >
      <img
        src={LOGO_URL}
        alt="Richie Rich — Artisanal Desserts logo"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center scale-[1.12]"
      />
    </div>
  );
}
