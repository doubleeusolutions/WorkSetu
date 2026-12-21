import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, LocateFixed, ShieldCheck, Upload } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { CategoryCard } from '@/components/common/CategoryCard';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAppStore } from '@/stores/useAppStore';
import { coarsenCoordinates, detectBrowserLocation } from '@/lib/geo';
import type { EmploymentType, SkillLevel, WorkerProfile } from '@/types';

const STEPS = [
  'Personal Information',
  'Current Location',
  'Skills & Wages',
  'Work Preferences',
  'Verification',
  'Preview & Publish',
];

export function WorkerOnboardingPage() {
  const navigate = useNavigate();
  const { user, addApprovedRole, updateProfileName } = useAuthStore();
  const { categories, upsertWorkerProfile } = useMarketplaceStore();
  const { language, selectedLocation, pushToast } = useAppStore();

  const [step, setStep] = useState(0);

  // Step 1: Personal Info
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [spokenLanguages, setSpokenLanguages] = useState<string[]>(['Malayalam', 'Hindi']);
  const [nativeStatePrivate, setNativeStatePrivate] = useState('');
  const [bio, setBio] = useState('');

  // Step 2: Current Location
  const [state, setState] = useState(selectedLocation.state);
  const [district, setDistrict] = useState(selectedLocation.district);
  const [city, setCity] = useState(selectedLocation.city);
  const [locality, setLocality] = useState(selectedLocation.locality);
  const [pincode, setPincode] = useState(selectedLocation.pincode);
  const [approxLat, setApproxLat] = useState(selectedLocation.approxLat);
  const [approxLng, setApproxLng] = useState(selectedLocation.approxLng);
  const [willingDistance, setWillingDistance] = useState(20);
  const [willingToRelocate, setWillingToRelocate] = useState(false);

  // Step 3: Skills
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(['mason']);
  const [experienceYears, setExperienceYears] = useState(4);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('experienced');
  const [dailyWage, setDailyWage] = useState(900);
  const [hourlyWage, setHourlyWage] = useState(125);
  const [negotiable, setNegotiable] = useState(true);
  const [ownTools, setOwnTools] = useState(true);

  // Step 4: Employment Preferences
  const [employmentTypes, setEmploymentTypes] = useState<EmploymentType[]>(['daily', 'contract']);
  const [availableDays, setAvailableDays] = useState<string[]>([
    'mon',
    'tue',
    'wed',
    'thu',
    'fri',
    'sat',
  ]);
  const [preferredHours, setPreferredHours] = useState('08:00 - 17:00');
  const [accommodationReq, setAccommodationReq] = useState(false);
  const [foodReq, setFoodReq] = useState(false);
  const [transportReq, setTransportReq] = useState(false);
  const [isTeam, setIsTeam] = useState(false);
  const [teamSize, setTeamSize] = useState(1);

  // Step 5: Optional Verification (never mandatory Aadhaar!)
  const [docConsent, setDocConsent] = useState(false);
  const [idDocName, setIdDocName] = useState('');
  const [skillDocName, setSkillDocName] = useState('');

  // Step 6: Publish Consent
  const [termsAccepted, setTermsAccepted] = useState(false);

  const toggleLanguage = (lang: string) => {
    setSpokenLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const toggleSkillSlug = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? (prev.length > 1 ? prev.filter((s) => s !== slug) : prev) : [...prev, slug]
    );
  };

  const toggleEmpType = (emp: EmploymentType) => {
    setEmploymentTypes((prev) =>
      prev.includes(emp) ? (prev.length > 1 ? prev.filter((e) => e !== emp) : prev) : [...prev, emp]
    );
  };

  const handleDetectLocation = async () => {
    try {
      const pt = await detectBrowserLocation();
      const coarse = coarsenCoordinates(pt);
      setApproxLat(coarse.lat);
      setApproxLng(coarse.lng);
      pushToast({
        title: 'Approximate service area captured',
        description: 'Exact coordinates remain private.',
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Location permission declined',
        description: err instanceof Error ? err.message : 'Enter city and PIN manually.',
        variant: 'error',
      });
    }
  };

  const primaryCat = categories.find((c) => c.slug === selectedSlugs[0]) ?? categories[0];

  const handlePublish = () => {
    if (!ageConfirmed) {
      pushToast({ title: 'Adult age confirmation (18+) is required.', variant: 'error' });
      return;
    }
    if (!termsAccepted) {
      pushToast({ title: 'Please accept the Terms and Privacy Consent to publish.', variant: 'error' });
      return;
    }

    const userId = user?.id ?? `worker-user-${Date.now()}`;
    const displayName = fullName.trim() || 'WorkSetu Worker';
    updateProfileName(displayName);
    addApprovedRole('worker');

    const newProfile: WorkerProfile = {
      id: user?.id === 'demo-worker-user-1' ? 'worker-1' : `worker-${Date.now()}`,
      userId,
      fullName: displayName,
      avatarUrl: '/images/worker-mason.jpg',
      headline: `Professional ${primaryCat.name}`,
      bio:
        bio.trim() ||
        `${primaryCat.name} with ${experienceYears} years of experience in ${city}, ${district}.`,
      primaryCategorySlug: primaryCat.slug,
      skills: selectedSlugs.map((slug, idx) => {
        const cat = categories.find((c) => c.slug === slug);
        return {
          id: `ws-${Date.now()}-${idx}`,
          skillName: cat?.name || slug,
          categorySlug: slug,
          experienceYears,
          skillLevel,
          expectedHourlyWage: hourlyWage,
          expectedDailyWage: dailyWage,
          negotiable,
          ownTools,
          isPrimary: idx === 0,
        };
      }),
      experienceYears,
      expectedDailyWage: dailyWage,
      expectedHourlyWage: hourlyWage,
      negotiable,
      ownTools,
      languages: spokenLanguages.length ? spokenLanguages : ['Malayalam'],
      preferredLanguage: language,
      availabilityStatus: 'available',
      availableDays,
      preferredHours,
      employmentTypes,
      accommodationRequired: accommodationReq,
      foodRequired: foodReq,
      transportRequired: transportReq,
      isTeam,
      teamSize: isTeam ? Math.max(2, teamSize) : 1,
      currentState: state,
      currentDistrict: district,
      currentCity: city,
      currentLocality: locality,
      pincode,
      approxLat,
      approxLng,
      willingDistanceKm: willingDistance,
      willingToRelocate,
      serviceAreas: [city, district],
      mobileVerified: true,
      identityVerified: false,
      skillVerified: false,
      averageRating: 0,
      totalReviews: 0,
      completedJobsCount: 0,
      profileViewsCount: 0,
      portfolio: [],
      isPublished: true,
      lastActiveAt: new Date().toISOString(),
    };

    upsertWorkerProfile(newProfile);
    pushToast({
      title: 'Worker profile published!',
      description: 'You can now discover nearby jobs and receive hiring requests.',
      variant: 'success',
    });
    navigate('/worker/dashboard');
  };

  return (
    <AppShell hideFooter>
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Step {step + 1} of {STEPS.length} · {STEPS[step]}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
            Worker Profile Setup
          </h1>
          <div className="mt-3 h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className="h-full bg-[#2563EB] transition-all"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-5">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Full Name</label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">Languages Spoken</label>
                <div className="flex flex-wrap gap-2">
                  {['Malayalam', 'Hindi', 'English', 'Bengali', 'Odia', 'Tamil'].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`px-3.5 py-2 rounded-[12px] border text-sm font-semibold ${
                        spokenLanguages.includes(lang)
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white border-[#E2E8F0] text-[#0F172A]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Native State (Optional & Strictly Private)
                </label>
                <Input
                  value={nativeStatePrivate}
                  onChange={(e) => setNativeStatePrivate(e.target.value)}
                  placeholder="Never shown publicly or used in search ranking"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Short Introduction</label>
                <Textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell customers about your work experience..."
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  className="h-5 w-5 accent-[#2563EB]"
                />
                I confirm I am 18 years or older and legally eligible to work.
              </label>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Button variant="secondary" className="w-full" onClick={handleDetectLocation}>
                <LocateFixed className="h-4 w-4" /> Use Current GPS Location (Approximate)
              </Button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">State</label>
                  <Input value={state} onChange={(e) => setState(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">District</label>
                  <Input value={district} onChange={(e) => setDistrict(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">City / Town</label>
                  <Input value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Locality</label>
                  <Input value={locality} onChange={(e) => setLocality(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">PIN Code</label>
                  <Input value={pincode} onChange={(e) => setPincode(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Willing Travel Distance ({willingDistance} km)
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={willingDistance}
                    onChange={(e) => setWillingDistance(Number(e.target.value))}
                    className="w-full accent-[#2563EB] mt-3"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={willingToRelocate}
                  onChange={(e) => setWillingToRelocate(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Willing to relocate for longer projects
              </label>
              <p className="text-xs text-[#64748B]">
                Privacy guarantee: Only your approximate service locality is shown publicly.
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Tap Your Skills (Multiple allowed)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto p-1">
                  {categories.map((cat) => (
                    <CategoryCard
                      key={cat.id}
                      category={cat}
                      selected={selectedSlugs.includes(cat.slug)}
                      onClick={() => toggleSkillSlug(cat.slug)}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Experience (Years)</label>
                  <Input
                    type="number"
                    min={0}
                    max={50}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Skill Level</label>
                  <select
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                    className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="experienced">Experienced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Expected Daily Wage (₹)</label>
                  <Input
                    type="number"
                    min={200}
                    value={dailyWage}
                    onChange={(e) => setDailyWage(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Expected Hourly Wage (₹)</label>
                  <Input
                    type="number"
                    min={50}
                    value={hourlyWage}
                    onChange={(e) => setHourlyWage(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={negotiable}
                    onChange={(e) => setNegotiable(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Wage is negotiable
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ownTools}
                    onChange={(e) => setOwnTools(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Own tools available
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">Preferred Work Types</label>
                <div className="flex flex-wrap gap-2">
                  {(['daily', 'hourly', 'weekly', 'monthly', 'permanent', 'contract'] as EmploymentType[]).map(
                    (emp) => (
                      <button
                        key={emp}
                        type="button"
                        onClick={() => toggleEmpType(emp)}
                        className={`px-3.5 py-2 rounded-[12px] border text-sm font-semibold capitalize ${
                          employmentTypes.includes(emp)
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'bg-white border-[#E2E8F0]'
                        }`}
                      >
                        {emp}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">Available Days</label>
                <div className="flex flex-wrap gap-2">
                  {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setAvailableDays((prev) =>
                          prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                        )
                      }
                      className={`px-3 py-1.5 rounded-[10px] border text-xs font-bold uppercase ${
                        availableDays.includes(d)
                          ? 'bg-[#DCFCE7] border-[#16A34A] text-[#15803D]'
                          : 'bg-white border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Preferred Working Hours</label>
                <Input value={preferredHours} onChange={(e) => setPreferredHours(e.target.value)} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={accommodationReq} onChange={(e) => setAccommodationReq(e.target.checked)} className="h-4 w-4 accent-[#2563EB]" />
                  Accommodation needed
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={foodReq} onChange={(e) => setFoodReq(e.target.checked)} className="h-4 w-4 accent-[#2563EB]" />
                  Food needed
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={transportReq} onChange={(e) => setTransportReq(e.target.checked)} className="h-4 w-4 accent-[#2563EB]" />
                  Transport needed
                </label>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTeam}
                    onChange={(e) => setIsTeam(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  I work with a team / crew
                </label>
                {isTeam && (
                  <Input
                    type="number"
                    min={2}
                    max={50}
                    value={teamSize}
                    onChange={(e) => setTeamSize(Number(e.target.value))}
                    placeholder="Team size"
                  />
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="rounded-[12px] bg-[#DCFCE7] border border-[#BBF7D0] p-4 flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#16A34A]" />
                <div>
                  <p className="text-sm font-bold text-[#15803D]">Mobile Number Verified</p>
                  <p className="text-xs text-[#166534]">Verified via +91 OTP</p>
                </div>
              </div>

              <div className="rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                  Optional Identity & Skill Documents
                </div>
                <p className="text-xs text-[#64748B]">
                  Aadhaar is never mandatory. Uploaded documents are stored in a private bucket,
                  reviewed only by authorized admins, and never shown to customers.
                </p>
                <label className="flex items-start gap-2 text-xs font-medium text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={docConsent}
                    onChange={(e) => setDocConsent(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB] mt-0.5"
                  />
                  I explicitly consent to WorkSetu storing my optional verification files privately
                  for review.
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label className="flex items-center justify-center gap-2 rounded-[12px] border border-dashed border-[#CBD5E1] p-3 text-xs font-semibold cursor-pointer hover:bg-white">
                    <Upload className="h-4 w-4 text-[#2563EB]" />
                    <span>{idDocName || 'Optional ID Document'}</span>
                    <input
                      type="file"
                      className="hidden"
                      disabled={!docConsent}
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => setIdDocName(e.target.files?.[0]?.name || '')}
                    />
                  </label>
                  <label className="flex items-center justify-center gap-2 rounded-[12px] border border-dashed border-[#CBD5E1] p-3 text-xs font-semibold cursor-pointer hover:bg-white">
                    <Upload className="h-4 w-4 text-[#2563EB]" />
                    <span>{skillDocName || 'Optional Skill Certificate'}</span>
                    <input
                      type="file"
                      className="hidden"
                      disabled={!docConsent}
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => setSkillDocName(e.target.files?.[0]?.name || '')}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0F172A]">Public Profile Preview</h2>
              <div className="rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-sm">
                <p className="text-lg font-extrabold text-[#0F172A]">
                  {fullName || 'WorkSetu Worker'}
                </p>
                <p className="font-semibold text-[#2563EB]">Professional {primaryCat.name}</p>
                <p className="text-[#475569]">
                  {locality}, {city}, {district} · {experienceYears} yrs experience · ₹{dailyWage}
                  /day
                </p>
                <p className="text-xs text-[#64748B]">
                  Languages: {spokenLanguages.join(', ')} · Tools:{' '}
                  {ownTools ? 'Own tools available' : 'Site tools needed'}
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="h-5 w-5 accent-[#2563EB] mt-0.5"
                />
                <span>
                  I accept the WorkSetu Terms & Conditions and consent to publishing my public
                  worker profile (without private phone or exact coordinates).
                </span>
              </label>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
            <Button
              variant="outline"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              Back
            </Button>

            {step < STEPS.length - 1 ? (
              <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
                Save & Continue
              </Button>
            ) : (
              <Button variant="success" onClick={handlePublish}>
                Publish Profile
              </Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
