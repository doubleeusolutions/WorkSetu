import { Link } from 'react-router-dom';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 min-h-[48px]" aria-label="WorkSetu Home">
      <svg className="h-9 w-9 shrink-0" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        <path d="M14 42C14 31.5 22 24 32 24C42 24 50 31.5 50 42" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <path d="M22 42C22 36 26.5 32 32 32C37.5 32 42 36 42 42" stroke="#F97316" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="32" cy="17" r="4.5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
        <line x1="12" y1="45" x2="52" y2="45" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <span className="block text-lg font-extrabold tracking-tight text-[#0F172A]">
            Work<span className="text-[#2563EB]">Setu</span>
          </span>
          <span className="hidden sm:block text-[11px] font-medium text-[#64748B]">
            Connecting Skills with Opportunities
          </span>
        </div>
      )}
    </Link>
  );
}
