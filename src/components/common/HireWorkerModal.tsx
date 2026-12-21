import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import type { WorkerProfile } from '@/types';

export function HireWorkerModal({
  worker,
  open,
  onOpenChange,
}: {
  worker: WorkerProfile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { sendHiringRequest } = useMarketplaceStore();
  const { selectedLocation, pushToast } = useAppStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [offeredWage, setOfferedWage] = useState(worker?.expectedDailyWage ?? 900);
  const [startDate, setStartDate] = useState(
    () => new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [durationText, setDurationText] = useState('2 days');
  const [workingHours, setWorkingHours] = useState('08:30 - 17:00');
  const [foodProvided, setFoodProvided] = useState(false);
  const [accommodationProvided, setAccommodationProvided] = useState(false);
  const [transportProvided, setTransportProvided] = useState(false);

  if (!worker) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenChange(false);
      navigate('/login');
      return;
    }

    sendHiringRequest({
      customerId: user.id,
      customerName: user.fullName,
      workerId: worker.id,
      workerUserId: worker.userId,
      workerName: worker.fullName,
      title: title.trim() || `${worker.headline} Work`,
      description:
        description.trim() ||
        `Hiring request for ${worker.headline} near ${selectedLocation.city}.`,
      approxLocation: `${selectedLocation.locality}, ${selectedLocation.city}`,
      offeredWage: Number(offeredWage) || worker.expectedDailyWage,
      wageUnit: 'daily',
      workingHours,
      startDate,
      durationText,
      workersCount: 1,
      foodProvided,
      accommodationProvided,
      transportProvided,
    });

    pushToast({
      title: 'Hiring request sent!',
      description: `${worker.fullName} has been notified.`,
      variant: 'success',
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0F172A]/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-lg max-h-[90vh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-[16px] bg-white p-6 shadow-elevated border border-[#E2E8F0]">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <Dialog.Title className="text-lg font-bold text-[#0F172A]">
                Send Hiring Request to {worker.fullName}
              </Dialog.Title>
              <Dialog.Description className="text-sm text-[#64748B]">
                {worker.headline} · Expected ₹{worker.expectedDailyWage}/day
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close" className="text-[#64748B]">
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">Work Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`e.g. ${worker.headline} for 2 days`}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                Work Details
              </label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what work needs to be done..."
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                  Offered Daily Wage (₹)
                </label>
                <Input
                  type="number"
                  min={100}
                  value={offeredWage}
                  onChange={(e) => setOfferedWage(Number(e.target.value))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">Duration</label>
                <Input
                  value={durationText}
                  onChange={(e) => setDurationText(e.target.value)}
                  placeholder="e.g. 3 days"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                  Working Hours
                </label>
                <Input
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={foodProvided}
                  onChange={(e) => setFoodProvided(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Food provided
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accommodationProvided}
                  onChange={(e) => setAccommodationProvided(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Stay provided
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={transportProvided}
                  onChange={(e) => setTransportProvided(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Transport
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Dialog.Close asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.Close>
              <Button type="submit" variant="primary">
                Send Request
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
