import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';

const STEPS = [
  'Job Details',
  'Worksite Location',
  'Schedule',
  'Payment & Wage',
  'Facilities & Safety',
  'Preview & Publish',
];

export function PostJobPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { categories, createJob } = useMarketplaceStore();
  const { selectedLocation, pushToast } = useAppStore();

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState('mason');
  const [description, setDescription] = useState('');
  const [workersNeeded, setWorkersNeeded] = useState(2);
  const [minExp, setMinExp] = useState(1);

  const [state, setState] = useState(selectedLocation.state);
  const [district, setDistrict] = useState(selectedLocation.district);
  const [city, setCity] = useState(selectedLocation.city);
  const [locality, setLocality] = useState(selectedLocation.locality);
  const [pincode, setPincode] = useState(selectedLocation.pincode);

  const [startDate, setStartDate] = useState(
    () => new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState('');
  const [durationText, setDurationText] = useState('3 days');
  const [workingHours, setWorkingHours] = useState('08:30 - 17:00');
  const [breakDetails, setBreakDetails] = useState('1 hour lunch break');
  const [urgency, setUrgency] = useState<'immediate' | 'within_week' | 'normal' | 'flexible'>('normal');

  const [compensationType, setCompensationType] = useState<'hourly' | 'daily' | 'monthly' | 'fixed'>('daily');
  const [wageAmount, setWageAmount] = useState(950);
  const [negotiable, setNegotiable] = useState(true);
  const [paymentSchedule, setPaymentSchedule] = useState<'daily' | 'weekly' | 'milestone' | 'completion' | 'monthly'>('daily');

  const [foodProvided, setFoodProvided] = useState(false);
  const [accommodationProvided, setAccommodationProvided] = useState(false);
  const [transportProvided, setTransportProvided] = useState(false);
  const [toolsProvided, setToolsProvided] = useState(false);
  const [safetyProvided, setSafetyProvided] = useState(true);

  const handleCreate = (status: 'published' | 'draft') => {
    const jobTitle = title.trim() || `${categories.find((c) => c.slug === categorySlug)?.name} Needed`;
    createJob({
      employerId: user?.id ?? 'demo-customer-user-1',
      employerName: user?.fullName ?? 'WorkSetu Customer',
      employerType: user?.activeRole === 'contractor' ? 'contractor' : 'customer',
      title: jobTitle,
      categorySlug,
      requiredSkills: [categories.find((c) => c.slug === categorySlug)?.name || categorySlug],
      description: description.trim() || `Looking for ${workersNeeded} worker(s) in ${city}.`,
      workersNeeded,
      minExperienceYears: minExp,
      state,
      district,
      city,
      locality,
      pincode,
      approxLat: selectedLocation.approxLat,
      approxLng: selectedLocation.approxLng,
      startDate,
      endDate: endDate || undefined,
      durationText,
      workingHours,
      breakDetails,
      urgency,
      compensationType,
      wageAmount,
      negotiable,
      paymentSchedule,
      foodProvided,
      accommodationProvided,
      transportProvided,
      toolsProvided,
      safetyEquipmentProvided: safetyProvided,
      status,
    });

    pushToast({
      title: status === 'published' ? 'Job published!' : 'Draft saved!',
      variant: 'success',
    });
    navigate('/customer/my-jobs');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase text-[#2563EB]">
            Step {step + 1} of {STEPS.length} · {STEPS[step]}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">Post a Job</h1>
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
                <label className="block text-sm font-semibold mb-1">Job Title</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Brick Masonry for Compound Wall"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Workers Needed</label>
                  <Input
                    type="number"
                    min={1}
                    value={workersNeeded}
                    onChange={(e) => setWorkersNeeded(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Min Experience (yrs)</label>
                  <Input
                    type="number"
                    min={0}
                    value={minExp}
                    onChange={(e) => setMinExp(Number(e.target.value))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Job Description</label>
                <Textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the scope, site conditions & tools needed..."
                />
              </div>
            </div>
          )}

          {step === 1 && (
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
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1">Start Date</label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">End Date (Optional)</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Expected Duration</label>
                <Input value={durationText} onChange={(e) => setDurationText(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Working Hours</label>
                <Input value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Break Details</label>
                <Input value={breakDetails} onChange={(e) => setBreakDetails(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Urgency</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as typeof urgency)}
                  className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
                >
                  <option value="immediate">Immediate</option>
                  <option value="within_week">Within this week</option>
                  <option value="normal">Normal</option>
                  <option value="flexible">Flexible</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Pay Type</label>
                  <select
                    value={compensationType}
                    onChange={(e) => setCompensationType(e.target.value as typeof compensationType)}
                    className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
                  >
                    <option value="daily">Daily Wage</option>
                    <option value="hourly">Hourly Wage</option>
                    <option value="monthly">Monthly Salary</option>
                    <option value="fixed">Fixed Budget</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Amount (₹)</label>
                  <Input
                    type="number"
                    min={100}
                    value={wageAmount}
                    onChange={(e) => setWageAmount(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Payment Schedule</label>
                  <select
                    value={paymentSchedule}
                    onChange={(e) => setPaymentSchedule(e.target.value as typeof paymentSchedule)}
                    className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="milestone">Milestone</option>
                    <option value="completion">On Completion</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={negotiable}
                  onChange={(e) => setNegotiable(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Wage is negotiable
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Food provided', val: foodProvided, set: setFoodProvided },
                { label: 'Accommodation provided', val: accommodationProvided, set: setAccommodationProvided },
                { label: 'Transportation provided', val: transportProvided, set: setTransportProvided },
                { label: 'Tools provided', val: toolsProvided, set: setToolsProvided },
                { label: 'Safety equipment provided', val: safetyProvided, set: setSafetyProvided },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex items-center gap-2.5 p-3.5 rounded-[12px] border border-[#E2E8F0] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={item.val}
                    onChange={(e) => item.set(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  <span className="font-medium">{item.label}</span>
                </label>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0F172A]">Job Preview</h2>
              <div className="rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-[#0F172A]">
                    {title || `${categorySlug} Work`}
                  </h3>
                  <Badge variant="blue">
                    ₹{wageAmount}/{compensationType}
                  </Badge>
                </div>
                <p className="text-[#475569]">{description || 'Local work requirement'}</p>
                <p className="text-xs text-[#64748B]">
                  📍 {locality}, {city}, {district} · 👷 {workersNeeded} workers · 📅 Starts {startDate}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#E2E8F0]">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
            <div className="flex gap-2">
              {step === STEPS.length - 1 ? (
                <>
                  <Button variant="outline" onClick={() => handleCreate('draft')}>
                    Save Draft
                  </Button>
                  <Button variant="success" onClick={() => handleCreate('published')}>
                    Publish Job
                  </Button>
                </>
              ) : (
                <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
                  Next
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
