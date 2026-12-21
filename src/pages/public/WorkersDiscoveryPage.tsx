import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { List, Map as MapIcon, SlidersHorizontal } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SearchBar } from '@/components/common/SearchBar';
import { LocationPicker } from '@/components/common/LocationPicker';
import { WorkerCard } from '@/components/common/WorkerCard';
import { FilterDrawer } from '@/components/common/FilterDrawer';
import { MapView } from '@/components/common/MapView';
import { EmptyState } from '@/components/common/EmptyState';
import { HireWorkerModal } from '@/components/common/HireWorkerModal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { calculateDistanceKm } from '@/lib/geo';
import type { AvailabilityStatus, EmploymentType, WorkerProfile } from '@/types';

const DISTANCE_OPTIONS = [2, 5, 10, 25, 50, 100];

export function WorkersDiscoveryPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { selectedLocation } = useAppStore();
  const { categories, workers, favouriteWorkerIds, toggleFavouriteWorker } = useMarketplaceStore();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') ?? 'all');
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const [customRadius, setCustomRadius] = useState<string>('');
  const [maxWage, setMaxWage] = useState<number>(2000);
  const [minExp, setMinExp] = useState<number>(0);
  const [availability, setAvailability] = useState<AvailabilityStatus | 'all'>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [teamFilter, setTeamFilter] = useState<'all' | 'individual' | 'team'>('all');
  const [ownToolsOnly, setOwnToolsOnly] = useState(false);
  const [employmentType, setEmploymentType] = useState<EmploymentType | 'all'>('all');
  const [sortBy, setSortBy] = useState<
    'best' | 'nearest' | 'rating' | 'wage_low' | 'experience' | 'recent'
  >('best');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hireTarget, setHireTarget] = useState<WorkerProfile | null>(null);

  const effectiveRadius = customRadius ? Math.max(1, Number(customRadius)) : radiusKm;

  const resetFilters = () => {
    setQuery('');
    setCategorySlug('all');
    setRadiusKm(25);
    setCustomRadius('');
    setMaxWage(2000);
    setMinExp(0);
    setAvailability('all');
    setLanguageFilter('all');
    setVerifiedOnly(false);
    setMinRating(0);
    setTeamFilter('all');
    setOwnToolsOnly(false);
    setEmploymentType('all');
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const mapped = workers
      .filter((w) => w.isPublished)
      .map((w) => ({
        worker: w,
        distanceKm: calculateDistanceKm(
          { lat: selectedLocation.approxLat, lng: selectedLocation.approxLng },
          { lat: w.approxLat, lng: w.approxLng }
        ),
      }))
      .filter(({ worker, distanceKm }) => {
        if (q) {
          const hay = `${worker.fullName} ${worker.headline} ${worker.currentCity} ${worker.skills
            .map((s) => s.skillName)
            .join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (categorySlug !== 'all' && worker.primaryCategorySlug !== categorySlug) return false;
        if (distanceKm > effectiveRadius) return false;
        if (worker.expectedDailyWage > maxWage) return false;
        if (worker.experienceYears < minExp) return false;
        if (availability !== 'all' && worker.availabilityStatus !== availability) return false;
        if (
          languageFilter !== 'all' &&
          !worker.languages.some((l) => l.toLowerCase() === languageFilter.toLowerCase())
        ) {
          return false;
        }
        if (verifiedOnly && !worker.identityVerified && !worker.skillVerified) return false;
        if (worker.averageRating < minRating) return false;
        if (teamFilter === 'individual' && worker.isTeam) return false;
        if (teamFilter === 'team' && !worker.isTeam) return false;
        if (ownToolsOnly && !worker.ownTools) return false;
        if (employmentType !== 'all' && !worker.employmentTypes.includes(employmentType)) return false;
        return true;
      });

    mapped.sort((a, b) => {
      switch (sortBy) {
        case 'nearest':
          return a.distanceKm - b.distanceKm;
        case 'rating':
          return b.worker.averageRating - a.worker.averageRating;
        case 'wage_low':
          return a.worker.expectedDailyWage - b.worker.expectedDailyWage;
        case 'experience':
          return b.worker.experienceYears - a.worker.experienceYears;
        case 'recent':
          return (
            new Date(b.worker.lastActiveAt).getTime() - new Date(a.worker.lastActiveAt).getTime()
          );
        default:
          return (
            b.worker.averageRating * 10 -
            a.distanceKm -
            (a.worker.averageRating * 10 - b.distanceKm)
          );
      }
    });

    return mapped;
  }, [
    workers,
    query,
    categorySlug,
    effectiveRadius,
    maxWage,
    minExp,
    availability,
    languageFilter,
    verifiedOnly,
    minRating,
    teamFilter,
    ownToolsOnly,
    employmentType,
    sortBy,
    selectedLocation,
  ]);

  const filterFormContent = (
    <div className="space-y-4 text-sm">
      <div>
        <label className="block font-semibold text-[#0F172A] mb-1.5">Profession / Category</label>
        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="w-full min-h-[44px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block font-semibold text-[#0F172A] mb-1.5">
          Distance Radius ({effectiveRadius} km)
        </label>
        <div className="flex flex-wrap gap-1.5">
          {DISTANCE_OPTIONS.map((km) => (
            <button
              key={km}
              type="button"
              onClick={() => {
                setRadiusKm(km);
                setCustomRadius('');
              }}
              className={`px-2.5 py-1.5 rounded-[10px] border text-xs font-semibold ${
                !customRadius && radiusKm === km
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-[#0F172A] border-[#E2E8F0]'
              }`}
            >
              {km} km
            </button>
          ))}
        </div>
        <input
          type="number"
          min={1}
          max={250}
          value={customRadius}
          onChange={(e) => setCustomRadius(e.target.value)}
          placeholder="Custom radius (km)"
          className="mt-2 w-full min-h-[40px] rounded-[10px] border border-[#E2E8F0] px-3 text-xs"
        />
      </div>

      <div>
        <label className="block font-semibold text-[#0F172A] mb-1.5">
          Max Expected Daily Wage: ₹{maxWage}
        </label>
        <input
          type="range"
          min={500}
          max={2500}
          step={50}
          value={maxWage}
          onChange={(e) => setMaxWage(Number(e.target.value))}
          className="w-full accent-[#2563EB]"
        />
      </div>

      <div>
        <label className="block font-semibold text-[#0F172A] mb-1.5">Availability</label>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value as AvailabilityStatus | 'all')}
          className="w-full min-h-[44px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
        >
          <option value="all">Any Status</option>
          <option value="available">Available Today</option>
          <option value="busy">Currently Busy</option>
        </select>
      </div>

      <div>
        <label className="block font-semibold text-[#0F172A] mb-1.5">
          Language Spoken (for work communication)
        </label>
        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="w-full min-h-[44px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
        >
          <option value="all">Any Language</option>
          <option value="Malayalam">Malayalam</option>
          <option value="Hindi">Hindi</option>
          <option value="Tamil">Tamil</option>
          <option value="Bengali">Bengali</option>
          <option value="Odia">Odia</option>
          <option value="English">English</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block font-semibold text-[#0F172A] mb-1">Min Exp (yrs)</label>
          <select
            value={minExp}
            onChange={(e) => setMinExp(Number(e.target.value))}
            className="w-full min-h-[42px] rounded-[12px] border border-[#E2E8F0] px-2.5 bg-white"
          >
            <option value={0}>Any</option>
            <option value={2}>2+ yrs</option>
            <option value={5}>5+ yrs</option>
            <option value={8}>8+ yrs</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-[#0F172A] mb-1">Min Rating</label>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="w-full min-h-[42px] rounded-[12px] border border-[#E2E8F0] px-2.5 bg-white"
          >
            <option value={0}>Any</option>
            <option value={4}>4.0+ ★</option>
            <option value={4.5}>4.5+ ★</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block font-semibold text-[#0F172A] mb-1">Worker Type</label>
        <select
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value as 'all' | 'individual' | 'team')}
          className="w-full min-h-[42px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
        >
          <option value="all">Individual or Team</option>
          <option value="individual">Individual Only</option>
          <option value="team">Team / Crew</option>
        </select>
      </div>

      <div>
        <label className="block font-semibold text-[#0F172A] mb-1">Employment Type</label>
        <select
          value={employmentType}
          onChange={(e) => setEmploymentType(e.target.value as EmploymentType | 'all')}
          className="w-full min-h-[42px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
        >
          <option value="all">Any Type</option>
          <option value="daily">Daily</option>
          <option value="hourly">Hourly</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="contract">Contract</option>
        </select>
      </div>

      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 accent-[#2563EB]"
          />
          <span>Verified ID / Skill Profiles Only</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={ownToolsOnly}
            onChange={(e) => setOwnToolsOnly(e.target.checked)}
            className="h-4 w-4 accent-[#2563EB]"
          />
          <span>Brings Own Tools</span>
        </label>
      </div>
    </div>
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8">
        {/* Sticky Mobile Search & Quick Chips */}
        <div className="sticky top-16 sm:top-[72px] z-30 bg-[#F8FAFC]/95 backdrop-blur py-3 -mx-4 px-4 md:mx-0 md:px-0 border-b border-[#E2E8F0] md:border-none">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="flex-1 flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1">
                <SearchBar value={query} onChange={setQuery} />
              </div>
              <LocationPicker />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden shrink-0"
                onClick={() => setDrawerOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </Button>

              <select
                aria-label="Sort workers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="min-h-[40px] rounded-[12px] border border-[#E2E8F0] bg-white px-3 text-sm font-semibold"
              >
                <option value="best">Best Match</option>
                <option value="nearest">Nearest</option>
                <option value="rating">Highest Rated</option>
                <option value="wage_low">Lowest Wage</option>
                <option value="experience">Most Experienced</option>
                <option value="recent">Recently Active</option>
              </select>

              <div className="inline-flex rounded-[12px] border border-[#E2E8F0] bg-white p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] text-xs font-semibold ${
                    viewMode === 'list' ? 'bg-[#2563EB] text-white' : 'text-[#64748B]'
                  }`}
                >
                  <List className="h-4 w-4" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] text-xs font-semibold ${
                    viewMode === 'map' ? 'bg-[#2563EB] text-white' : 'text-[#64748B]'
                  }`}
                >
                  <MapIcon className="h-4 w-4" /> Map
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <Card className="p-5 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#0F172A]">Filters</h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Reset all
                </button>
              </div>
              {filterFormContent}
            </Card>
          </aside>

          {/* Main Listing / Map */}
          <div className="lg:col-span-9 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#64748B]">
                Showing <span className="font-bold text-[#0F172A]">{results.length}</span> workers
                within {effectiveRadius} km of {selectedLocation.city}
              </p>
            </div>

            {results.length === 0 ? (
              <EmptyState
                title="No workers matched your filters"
                description="Try increasing the distance radius or clearing some filters."
                actionLabel="Reset Filters"
                onAction={resetFilters}
              />
            ) : viewMode === 'map' ? (
              <MapView
                center={{ lat: selectedLocation.approxLat, lng: selectedLocation.approxLng }}
                radiusKm={effectiveRadius}
                heightClass="h-[540px]"
                items={results.map(({ worker }) => ({
                  id: worker.id,
                  title: worker.fullName,
                  subtitle: `${worker.headline} · ${worker.currentCity}`,
                  lat: worker.approxLat,
                  lng: worker.approxLng,
                  wageText: `₹${worker.expectedDailyWage}/day`,
                  onSelect: () => navigate(`/workers/${worker.id}`),
                }))}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map(({ worker, distanceKm }) => (
                  <WorkerCard
                    key={worker.id}
                    worker={worker}
                    distanceKm={distanceKm}
                    isSaved={favouriteWorkerIds.includes(worker.id)}
                    onToggleSave={toggleFavouriteWorker}
                    onHireClick={setHireTarget}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <FilterDrawer open={drawerOpen} onOpenChange={setDrawerOpen} onReset={resetFilters}>
        {filterFormContent}
      </FilterDrawer>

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
