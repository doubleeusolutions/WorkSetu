import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MapPin, ShieldCheck, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SearchBar } from '@/components/common/SearchBar';
import { LocationPicker } from '@/components/common/LocationPicker';
import { JobCard } from '@/components/common/JobCard';
import { MapView } from '@/components/common/MapView';
import { EmptyState } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAppStore } from '@/stores/useAppStore';
import { calculateDistanceKm } from '@/lib/geo';
import { formatCurrencyINR } from '@/lib/utils';

export function JobsDiscoveryPage() {
  const navigate = useNavigate();
  const { selectedLocation } = useAppStore();
  const { categories, jobs, savedJobIds, toggleSavedJob } = useMarketplaceStore();
  const [query, setQuery] = useState('');
  const [categorySlug, setCategorySlug] = useState('all');
  const [showMap, setShowMap] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((j) => j.status === 'published')
      .filter((j) => {
        if (categorySlug !== 'all' && j.categorySlug !== categorySlug) return false;
        if (q) {
          const hay = `${j.title} ${j.city} ${j.locality} ${j.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [jobs, query, categorySlug]);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Find Nearby Jobs</h1>
            <p className="text-sm text-[#64748B]">
              {filtered.length} open jobs near {selectedLocation.city}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LocationPicker />
            <Button variant="outline" size="sm" onClick={() => setShowMap((v) => !v)}>
              {showMap ? 'Show List' : 'Show Map'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search masonry, wiring, helper, Pattambi..."
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full min-h-[50px] rounded-[14px] border border-[#E2E8F0] bg-white px-4 text-sm font-semibold"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {showMap ? (
          <MapView
            center={{ lat: selectedLocation.approxLat, lng: selectedLocation.approxLng }}
            heightClass="h-[500px]"
            items={filtered.map((j) => ({
              id: j.id,
              title: j.title,
              subtitle: `${j.locality}, ${j.city}`,
              lat: j.approxLat,
              lng: j.approxLng,
              wageText: `${formatCurrencyINR(j.wageAmount)}/${j.compensationType}`,
              onSelect: () => navigate(`/jobs/${j.id}`),
            }))}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No matching jobs found"
            description="Try selecting another category or clearing your search keyword."
            actionLabel="Show All Jobs"
            onAction={() => {
              setQuery('');
              setCategorySlug('all');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((job) => (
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
        )}
      </div>
    </AppShell>
  );
}

export function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { pushToast } = useAppStore();
  const { jobs, workers, applications, applyToJob, updateApplicationStatus } = useMarketplaceStore();

  const job = jobs.find((j) => j.id === id);
  const [expectedWage, setExpectedWage] = useState(job?.wageAmount ?? 900);
  const [intro, setIntro] = useState('');

  if (!job) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[1280px] px-4 py-12">
          <EmptyState
            title="Job not found"
            description="This job posting may have been filled or closed."
            actionLabel="Browse Jobs"
            onAction={() => navigate('/jobs')}
          />
        </div>
      </AppShell>
    );
  }

  const existingApp = user
    ? applications.find(
        (a) => a.jobId === job.id && a.workerUserId === user.id && a.status !== 'withdrawn'
      )
    : undefined;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    const workerProfile = workers.find((w) => w.userId === user.id);
    const res = applyToJob({
      jobId: job.id,
      workerId: workerProfile?.id ?? 'worker-custom',
      workerUserId: user.id,
      workerName: user.fullName,
      workerHeadline: workerProfile?.headline ?? 'Skilled Worker',
      workerAvatar: workerProfile?.avatarUrl ?? '/images/worker-mason.jpg',
      workerRating: workerProfile?.averageRating ?? 0,
      expectedWage: Number(expectedWage) || job.wageAmount,
      introduction: intro.trim() || 'Available on the requested start date.',
    });

    if (!res.ok) {
      pushToast({ title: res.error || 'Could not apply', variant: 'error' });
      return;
    }
    pushToast({ title: 'Application submitted!', variant: 'success' });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <Card className="p-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                {job.urgency === 'immediate' && <Badge variant="orange">Urgent Start</Badge>}
                <Badge variant="blue">{job.compensationType}</Badge>
                <Badge variant="green">
                  {job.workersNeeded - job.workersHired} spots remaining
                </Badge>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">{job.title}</h1>
              <p className="text-sm text-[#64748B]">
                Posted by <span className="font-semibold text-[#0F172A]">{job.employerName}</span> (
                {job.employerType})
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8FAFC] p-4 rounded-[12px] border border-[#E2E8F0] text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#2563EB]" />
                  <span>
                    {job.locality}, {job.city}, {job.district}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#2563EB]" />
                  <span>Starts {job.startDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#2563EB]" />
                  <span>
                    {job.workingHours} ({job.durationText})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#2563EB]" />
                  <span>{job.workersNeeded} workers needed</span>
                </div>
              </div>

              <div>
                <h2 className="font-bold text-[#0F172A] mb-1.5">Job Description</h2>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {job.description}
                </p>
              </div>

              <div>
                <h2 className="font-bold text-[#0F172A] mb-2">Provided Facilities & Safety</h2>
                <div className="flex flex-wrap gap-2">
                  {job.foodProvided && <Badge variant="green">Food Provided</Badge>}
                  {job.accommodationProvided && <Badge variant="green">Accommodation Provided</Badge>}
                  {job.transportProvided && <Badge variant="green">Transport Provided</Badge>}
                  {job.toolsProvided && <Badge variant="blue">Tools Provided</Badge>}
                  {job.safetyEquipmentProvided && <Badge variant="blue">Safety Gear Provided</Badge>}
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <Card className="p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase text-[#64748B]">Compensation</p>
                <p className="text-3xl font-extrabold text-[#0F172A]">
                  {formatCurrencyINR(job.wageAmount)}
                  <span className="text-sm font-normal text-[#64748B]">/{job.compensationType}</span>
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  Payment schedule: {job.paymentSchedule} {job.negotiable ? '· Negotiable' : ''}
                </p>
              </div>

              {existingApp ? (
                <div className="p-4 rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] space-y-2">
                  <p className="text-sm font-bold text-[#15803D] flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> Applied ({existingApp.status})
                  </p>
                  <p className="text-xs text-[#166534]">
                    Proposed wage: {formatCurrencyINR(existingApp.expectedWage)}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      updateApplicationStatus(existingApp.id, 'withdrawn');
                      pushToast({ title: 'Application withdrawn' });
                    }}
                  >
                    Withdraw Application
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-3">
                  <div>
                    <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                      Expected Wage (₹)
                    </label>
                    <Input
                      type="number"
                      min={100}
                      value={expectedWage}
                      onChange={(e) => setExpectedWage(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                      Short Introduction
                    </label>
                    <Textarea
                      rows={3}
                      value={intro}
                      onChange={(e) => setIntro(e.target.value)}
                      placeholder="Mention your years of experience & tools..."
                    />
                  </div>
                  <Button type="submit" variant="primary" className="w-full">
                    Apply Directly
                  </Button>
                </form>
              )}

              <p className="text-xs text-[#64748B] flex items-center gap-1.5 pt-2 border-t border-[#E2E8F0]">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                Exact worksite address is shared after booking confirmation.
              </p>
              <Link to="/jobs" className="block text-center text-xs font-semibold text-[#2563EB]">
                ← Back to all jobs
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
