interface KulturmapLogoProps {
  inverted?: boolean;
  className?: string;
}

const OFFICIAL_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-03_at_18.23.53_ebf281b8.jpeg';

export function KulturmapLogo({
  inverted = false,
  className = '',
}: KulturmapLogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center overflow-hidden rounded-lg ${
        inverted ? 'bg-[#FFFCF6] px-2.5 py-1' : ''
      } ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_URL}
        alt="KulturMap"
        referrerPolicy="no-referrer"
        className="h-8 w-[142px] object-cover object-center mix-blend-multiply sm:h-9 sm:w-[160px]"
        style={{ transform: 'scale(1.36)' }}
      />
    </span>
  );
}
