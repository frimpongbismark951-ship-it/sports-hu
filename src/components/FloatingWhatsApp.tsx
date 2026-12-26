import { buildWhatsAppDirectUrl } from '../lib/format';

interface FloatingWhatsAppProps {
  phone: string;
  businessName: string;
}

export function FloatingWhatsApp({ phone, businessName }: FloatingWhatsAppProps) {
  const url = buildWhatsAppDirectUrl(
    phone,
    `Hello ${businessName}, I would like to inquire about your jerseys and sports equipment.`,
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-30 inline-flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-lg shadow-slate-900/25 hover:bg-[#1fb858] hover:scale-105 active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <span className="pointer-events-none hidden sm:block absolute right-16 whitespace-nowrap rounded-lg bg-nq-navy text-white text-xs font-semibold px-3 py-1.5 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shadow-md">
        Chat with us on WhatsApp
      </span>
      {/* Official WhatsApp Glyph */}
      <svg
        viewBox="0 0 32 32"
        className="w-7 h-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.01 3C8.83 3 3 8.82 3 16c0 2.52.72 4.87 1.97 6.86L3.69 28.5l5.8-1.52A12.95 12.95 0 0 0 16.01 29C23.18 29 29 23.18 29 16S23.18 3 16.01 3zm0 23.63c-2.16 0-4.17-.64-5.86-1.74l-.42-.27-3.44.9.92-3.35-.28-.44A10.59 10.59 0 0 1 5.38 16c0-5.86 4.77-10.63 10.63-10.63 5.85 0 10.62 4.77 10.62 10.63 0 5.86-4.77 10.63-10.62 10.63zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.44 5.46 4.82.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.74.27-1.38.19-1.52-.08-.13-.29-.21-.61-.37z" />
      </svg>
    </a>
  );
}
