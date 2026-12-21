import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAppStore } from '@/stores/useAppStore';

export function CustomerOnboardingPage() {
  const navigate = useNavigate();
  const { user, addApprovedRole, updateProfileName } = useAuthStore();
  const { selectedLocation, pushToast } = useAppStore();

  const [name, setName] = useState(user?.fullName || '');
  const [customerType, setCustomerType] = useState<'homeowner' | 'business' | 'household'>('homeowner');
  const [city, setCity] = useState(selectedLocation.city);
  const [district, setDistrict] = useState(selectedLocation.district);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileName(name.trim() || 'WorkSetu Customer');
    addApprovedRole('customer');
    pushToast({ title: 'Customer profile saved!', variant: 'success' });
    navigate('/customer/dashboard');
  };

  return (
    <AppShell hideFooter>
      <div className="mx-auto max-w-xl px-4 py-10">
        <Card className="p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">Customer Profile Setup</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Discover trusted local workers and post your job requirements.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Display Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Account Type</label>
              <select
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value as typeof customerType)}
                className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
              >
                <option value="homeowner">Homeowner / Individual</option>
                <option value="household">Household</option>
                <option value="business">Local Shop / Business</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1">City / Town</label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">District</label>
                <Input value={district} onChange={(e) => setDistrict(e.target.value)} required />
              </div>
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Continue to Customer Dashboard
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}

export function ContractorOnboardingPage() {
  const navigate = useNavigate();
  const { user, addApprovedRole, updateProfileName } = useAuthStore();
  const { selectedLocation, pushToast } = useAppStore();

  const [companyName, setCompanyName] = useState(user?.fullName || '');
  const [businessType, setBusinessType] = useState('construction');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState(selectedLocation.city);
  const [district, setDistrict] = useState(selectedLocation.district);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileName(companyName.trim() || 'WorkSetu Contractor');
    addApprovedRole('contractor');
    pushToast({ title: 'Contractor account ready!', variant: 'success' });
    navigate('/contractor/dashboard');
  };

  return (
    <AppShell hideFooter>
      <div className="mx-auto max-w-xl px-4 py-10">
        <Card className="p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">Contractor / Business Setup</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Manage construction projects, bulk hiring, attendance, and payments.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Company / Contractor Name</label>
              <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Business Type</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
              >
                <option value="construction">Building Construction</option>
                <option value="interior">Interior & Fit-out</option>
                <option value="electrical">Electrical & Plumbing Contracting</option>
                <option value="infrastructure">Civil & Infrastructure</option>
                <option value="facility">Facility & Maintenance</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1">City</label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">District</label>
                <Input value={district} onChange={(e) => setDistrict(e.target.value)} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Business Overview</label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe typical project scale & workforce needs..."
              />
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Continue to Contractor Dashboard
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
