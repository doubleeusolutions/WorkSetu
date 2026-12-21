import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  EyeOff,
  FileWarning,
  IndianRupee,
  LayoutGrid,
  PhoneCall,
  ShieldCheck,
  Star,
  Volume2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { CategoryCard } from '@/components/common/CategoryCard';
import { WorkerCard } from '@/components/common/WorkerCard';
import { JobCard } from '@/components/common/JobCard';
import { LocationPicker } from '@/components/common/LocationPicker';
import { SearchBar } from '@/components/common/SearchBar';
import { HireWorkerModal } from '@/components/common/HireWorkerModal';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { calculateDistanceKm } from '@/lib/geo';
import { speakText } from '@/lib/pwa';
import type { WorkerProfile } from '@/types';

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { selectedLocation, language, pushToast } = useAppStore();
  const {
    categories,
    workers,
    jobs,
    favouriteWorkerIds,
    savedJobIds,
    toggleFavouriteWorker,
    toggleSavedJob,
  } = useMarketplaceStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [howTab, setHowTab] = useState<'customers' | 'workers'>('customers');
  const [hireTarget, setHireTarget] = useState<WorkerProfile | null>(null);

  const nearbyWorkers = workers
    .filter((w) => w.isPublished)
    .map((w) => ({
      worker: w,
      distanceKm: calculateDistanceKm(
        { lat: selectedLocation.approxLat, lng: selectedLocation.approxLng },
        { lat: w.approxLat, lng: w.approxLng }
      ),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 6);

  const latestJobs = jobs.filter((j) => j.status === 'published').slice(0, 4);

  const customerSteps = t('howItWorks.customerSteps', { returnObjects: true }) as Array<{
    title: string;
    desc: string;
  }>;
  const workerSteps = t('howItWorks.workerSteps', { returnObjects: true }) as Array<{
    title: string;
    desc: string;
  }>;

  const handleHeroSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    navigate(`/workers?${params.toString()}`);
  };

  return (
    <AppShell>
      {/* HERO SECTION */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-1 text-xs sm:text-sm font-semibold text-[#1D4ED8]">
                  <ShieldCheck className="h-4 w-4" />
                  {t('brand.trustLabel')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const spoken = speakText(
                      `${t('brand.trustLabel')} ${t('hero.subtitle')}`,
                      language
                    );
                    if (!spoken) {
                      pushToast({ title: 'Audio reading is not supported on this browser.' });
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] px-3 py-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#2563EB]" />
                  {t('actions.listen')}
                </button>
              </div>

              <h1 className="text-[34px] sm:text-[46px] lg:text-[58px] font-extrabold leading-[1.1] tracking-tight text-[#0F172A]">
                {t('hero.titlePrefix')}{' '}
                <span className="text-[#2563EB]">{t('hero.titleWorker')}.</span>
                <br />
                {t('hero.titleMiddle')}{' '}
                <span className="text-[#2563EB]">{t('hero.titleJob')}.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] max-w-xl leading-relaxed">
                {t('hero.subtitle')}
              </p>

              {/* Search Box */}
              <div className="rounded-[16px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2.5 shadow-card">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSubmit={handleHeroSearch}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <LocationPicker />
                  <span className="text-xs text-[#64748B]">
                    Serving Pattambi, Palakkad, Malappuram, Kochi & across India
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link to="/workers" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    {t('hero.ctaFindWorkers')}
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/jobs" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    {t('hero.ctaLookingForWork')}
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Right Photographic Composition */}
            <div className="lg:col-span-6">
              <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-3 sm:space-y-4">
                  <div className="relative rounded-[16px] overflow-hidden border border-[#E2E8F0] shadow-card">
                    <img
                      src="/images/worker-mason.jpg"
                      alt="Indian Mason inspecting brickwork"
                      className="h-48 sm:h-56 w-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-[12px] bg-white/95 backdrop-blur p-2.5 border border-[#E2E8F0] shadow-sm">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-xs font-bold text-[#0F172A] truncate">Rajesh Kumar · Mason</p>
                        <span className="text-[10px] font-bold text-[#16A34A] bg-[#DCFCE7] px-1.5 py-0.5 rounded-full">
                          Available
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B] mt-0.5">₹900/day · Pattambi (Sample)</p>
                    </div>
                  </div>

                  <div className="relative rounded-[16px] overflow-hidden border border-[#E2E8F0] shadow-card">
                    <img
                      src="/images/worker-carpenter.jpg"
                      alt="Indian Carpenter crafting woodwork"
                      className="h-40 sm:h-48 w-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-[12px] bg-white/95 backdrop-blur p-2.5 border border-[#E2E8F0] shadow-sm">
                      <p className="text-xs font-bold text-[#0F172A] truncate">Bikash Das · Carpenter</p>
                      <p className="text-[11px] text-[#64748B]">₹880/day · Koppam (Sample)</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4 pt-6">
                  <div className="relative rounded-[16px] overflow-hidden border border-[#E2E8F0] shadow-card">
                    <img
                      src="/images/worker-electrician.jpg"
                      alt="Indian Electrician testing distribution panel"
                      className="h-40 sm:h-48 w-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-[12px] bg-white/95 backdrop-blur p-2.5 border border-[#E2E8F0] shadow-sm">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#0F172A] truncate">Suresh Nair · Electrician</p>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#0F172A]">
                          <Star className="h-3 w-3 fill-[#F97316] text-[#F97316]" /> 4.9
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B]">₹950/day · Verified (Sample)</p>
                    </div>
                  </div>

                  <div className="relative rounded-[16px] overflow-hidden border border-[#E2E8F0] shadow-card">
                    <img
                      src="/images/worker-painter.jpg"
                      alt="Indian Painter with paint roller"
                      className="h-48 sm:h-56 w-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-[12px] bg-white/95 backdrop-blur p-2.5 border border-[#E2E8F0] shadow-sm">
                      <p className="text-xs font-bold text-[#0F172A] truncate">Arun Krishnan · Painter</p>
                      <p className="text-[11px] text-[#64748B]">₹850/day · Shoranur (Sample)</p>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-2 text-right text-[11px] text-[#64748B]">
                * {t('hero.demoBadge')} shown for preview
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-[24px] sm:text-[34px] font-extrabold text-[#0F172A]">
              {t('categories.title')}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] mt-1">{t('categories.subtitle')}</p>
          </div>
          <Link to="/categories" className="text-sm font-semibold text-[#2563EB] hover:underline">
            {t('categories.viewAll')} →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.slice(0, 15).map((cat) => {
            const count = workers.filter(
              (w) => w.isPublished && w.primaryCategorySlug === cat.slug
            ).length;
            return <CategoryCard key={cat.id} category={cat} workerCount={count} />;
          })}
          <Link
            to="/categories"
            className="flex flex-col items-center justify-center p-4 rounded-[16px] border border-dashed border-[#2563EB] bg-[#EFF6FF] text-center min-h-[120px] hover:bg-[#DBEAFE] transition-colors"
          >
            <LayoutGrid className="h-6 w-6 text-[#2563EB] mb-2" />
            <span className="text-sm font-bold text-[#1D4ED8]">{t('categories.viewAll')}</span>
          </Link>
        </div>
      </section>

      {/* NEARBY WORKERS */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[24px] sm:text-[34px] font-extrabold text-[#0F172A]">
                {t('sections.nearbyWorkers')}
              </h2>
              <Badge variant="gray">{selectedLocation.city}</Badge>
            </div>
            <p className="text-sm text-[#64748B] mt-1">
              Approximate service locations shown · Direct hiring without middlemen
            </p>
          </div>
          <Link to="/workers">
            <Button variant="outline" size="sm">
              {t('sections.viewAllWorkers')}
            </Button>
          </Link>
        </div>

        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-x-auto pb-2 no-scrollbar snap-x">
          {nearbyWorkers.map(({ worker, distanceKm }) => (
            <div key={worker.id} className="min-w-[295px] sm:min-w-[320px] md:min-w-0 snap-start">
              <WorkerCard
                worker={worker}
                distanceKm={distanceKm}
                isSaved={favouriteWorkerIds.includes(worker.id)}
                onToggleSave={toggleFavouriteWorker}
                onHireClick={setHireTarget}
              />
            </div>
          ))}
        </div>
      </section>

      {/* LATEST JOBS */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-[24px] sm:text-[34px] font-extrabold text-[#0F172A]">
              {t('sections.latestJobs')}
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Verified daily, weekly & project opportunities from households and contractors
            </p>
          </div>
          <Link to="/jobs">
            <Button variant="outline" size="sm">
              {t('sections.viewAllJobs')}
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {latestJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              distanceKm={calculateDistanceKm(
                { lat: selectedLocation.approxLat, lng: selectedLocation.approxLng },
                { lat: job.approxLat, lng: job.approxLng }
              )}
              isSaved={savedJobIds.includes(job.id)}
              onToggleSave={toggleSavedJob}
              onApplyClick={(j) => navigate(`/jobs/${j.id}`)}
            />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white border-y border-[#E2E8F0] py-12">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h2 className="text-[24px] sm:text-[34px] font-extrabold text-[#0F172A]">
              {t('sections.howItWorksTitle')}
            </h2>
            <div className="inline-flex rounded-[12px] bg-[#F1F5F9] p-1 self-start">
              <button
                type="button"
                onClick={() => setHowTab('customers')}
                className={`px-4 py-2.5 rounded-[10px] text-sm font-semibold transition-colors ${
                  howTab === 'customers' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                {t('sections.forCustomers')}
              </button>
              <button
                type="button"
                onClick={() => setHowTab('workers')}
                className={`px-4 py-2.5 rounded-[10px] text-sm font-semibold transition-colors ${
                  howTab === 'workers' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                {t('sections.forWorkers')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(howTab === 'customers' ? customerSteps : workerSteps).map((step, i) => (
              <Card key={step.title} className="p-5">
                <div className="h-10 w-10 rounded-[12px] bg-[#EFF6FF] text-[#2563EB] font-extrabold flex items-center justify-center mb-3">
                  {i + 1}
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">{step.title}</h3>
                <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{step.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST AND SAFETY SECTION */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-12">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-[24px] sm:text-[34px] font-extrabold text-[#0F172A]">
            {t('sections.trustTitle')}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#64748B]">
            Designed for fair wages, privacy protection, and mutual respect.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: PhoneCall, text: t('trust.mobileVerified') },
            { icon: BadgeCheck, text: t('trust.idOptional') },
            { icon: CheckCircle2, text: t('trust.genuineReviews') },
            { icon: EyeOff, text: t('trust.privacyControl') },
            { icon: FileWarning, text: t('trust.complaints') },
            { icon: IndianRupee, text: t('trust.transparentWage') },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.text} className="p-5 flex items-start gap-3.5">
                <div className="h-11 w-11 rounded-[12px] bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-sm sm:text-base font-semibold text-[#0F172A] leading-snug pt-1">
                  {item.text}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* WORKER REGISTRATION CTA */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 pb-6">
        <div className="rounded-[20px] bg-[#2563EB] text-white overflow-hidden shadow-elevated grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-7 sm:p-10 space-y-4">
            <h2 className="text-[26px] sm:text-[38px] font-extrabold leading-tight">
              {t('sections.workerCtaTitle')}
            </h2>
            <p className="text-blue-100 text-base sm:text-lg max-w-xl">
              {t('sections.workerCtaSubtitle')}
            </p>
            <div className="pt-2">
              <Link to="/register?role=worker">
                <Button
                  size="lg"
                  className="bg-white text-[#2563EB] hover:bg-blue-50 font-bold"
                >
                  {t('sections.workerCtaBtn')}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 h-56 lg:h-full">
            <img
              src="/images/worker-electrician.jpg"
              alt="Skilled Indian worker ready for new opportunities"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <HireWorkerModal
        worker={hireTarget}
        open={Boolean(hireTarget)}
        onOpenChange={(open) => {
          if (!open) setHireTarget(null);
        }}
      />
    </AppShell>
  );
}
