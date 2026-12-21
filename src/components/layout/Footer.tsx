import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from '@/components/common/BrandLogo';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { ENV } from '@/lib/env';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { t } = useTranslation();

  const socialLinks = [
    { label: 'WhatsApp Support', href: ENV.socialWhatsapp },
    { label: 'Facebook', href: ENV.socialFacebook },
    { label: 'Instagram', href: ENV.socialInstagram },
    { label: 'YouTube', href: ENV.socialYoutube },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="bg-[#0F172A] text-white mt-16 pb-24 md:pb-10">
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="bg-white inline-block rounded-[14px] px-3 py-1.5">
              <BrandLogo />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              WorkSetu connects skilled and unskilled workers—including interstate migrant workers in
              Kerala and across India—with local households, businesses, and contractors.
            </p>
            <LanguageSelector />
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li><Link to="/about" className="hover:text-white">{t('footer.about')}</Link></li>
              <li><Link to="/workers" className="hover:text-white">{t('footer.findWorkers')}</Link></li>
              <li><Link to="/jobs" className="hover:text-white">{t('footer.findJobs')}</Link></li>
              <li><Link to="/register" className="hover:text-white">{t('footer.register')}</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white">{t('nav.howItWorks')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
              Support & Safety
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li><Link to="/help" className="hover:text-white">{t('footer.help')}</Link></li>
              <li><Link to="/contact" className="hover:text-white">{t('footer.contact')}</Link></li>
              <li><Link to="/safety" className="hover:text-white">{t('footer.safety')}</Link></li>
              <li><Link to="/complaints" className="hover:text-white">{t('footer.report')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
              Legal & Community
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li><Link to="/privacy" className="hover:text-white">{t('footer.privacy')}</Link></li>
              <li><Link to="/terms" className="hover:text-white">{t('footer.terms')}</Link></li>
            </ul>
            {socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/20"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© {CURRENT_YEAR} WorkSetu — Connecting Skills with Opportunities.</p>
          <p>Built for accessibility across Kerala & India.</p>
        </div>
      </div>
    </footer>
  );
}
