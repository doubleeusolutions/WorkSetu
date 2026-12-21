import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, Briefcase, ClipboardList, PlusCircle, Search, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LocationPicker } from '@/components/common/LocationPicker';
import { SearchBar } from '@/components/common/SearchBar';
import { CategoryCard } from '@/components/common/CategoryCard';
import { WorkerCard } from '@/components/common/WorkerCard';
import { BookingCard } from '@/components/common/BookingCard';
import { HireWorkerModal } from '@/components/common/HireWorkerModal';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { calculateDistanceKm } from '@/lib/geo';
import type { WorkerProfile } from '@/types';

export function CustomerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { selectedLocation, pushToast } = useAppStore();
  const {
    categories,
    workers,
    bookings,
    favouriteWorkerIds,
    toggleFavouriteWorker,
    updateBookingStatus,
  } = useMarketplaceStore();

  const [query, setQuery] = useState('');
  const [hireTarget, setHireTarget] = useState<WorkerProfile | null>(null);

  const nearbyAvailable = workers
    .filter((w) => w.isPublished && w.availabilityStatus === 'available')
    .map((w) => ({
      worker: w,
      dist: calculateDistanceKm(
        { lat: selectedLocation.approxLat, lng: selectedLocation.approxLng },
        { lat: w.approxLat, lng: w.approxLng }
      ),
    }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 6);

  const recentBookings = bookings
    .filter((b) => !user || b.customerId === user.id || b.customerId === 'demo-customer-user-1')
    .slice(0, 3);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8 space-y-7">
        {/* Header Search Card */}
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] uppercase">Customer Dashboard</p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Welcome, {user?.fullName || 'Customer'}
              </h1>
            </div>
            <LocationPicker />
          </div>

          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="What kind of worker do you need?"
            onSubmit={() => navigate(`/workers?q=${encodeURIComponent(query)}`)}
          />

          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <Link to="/workers">
              <Button variant="outline" size="sm" className="w-full">
                <Search className="h-4 w-4" /> Find Workers
              </Button>
            </Link>
            <Link to="/customer/post-job">
              <Button variant="primary" size="sm" className="w-full">
                <PlusCircle className="h-4 w-4" /> Post a Job
              </Button>
            </Link>
            <Link to="/workers">
              <Button variant="outline" size="sm" className="w-full">
                <Users className="h-4 w-4" /> Hire a Team
              </Button>
            </Link>
            <Link to="/customer/bookings">
              <Button variant="outline" size="sm" className="w-full">
                <ClipboardList className="h-4 w-4" /> My Bookings
              </Button>
            </Link>
            <Link to="/customer/favourites">
              <Button variant="outline" size="sm" className="w-full">
                <Bookmark className="h-4 w-4" /> Saved Workers
              </Button>
            </Link>
          </div>
        </Card>

        {/* Categories */}
        <section>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mb-3">
            Browse by Skill Category
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3">
            {categories.slice(0, 8).map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        </section>

        {/* Workers Near You */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
              Workers Near {selectedLocation.city}
            </h2>
            <Link to="/workers" className="text-sm font-semibold text-[#2563EB]">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyAvailable.map(({ worker, dist }) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                distanceKm={dist}
                isSaved={favouriteWorkerIds.includes(worker.id)}
                onToggleSave={toggleFavouriteWorker}
                onHireClick={setHireTarget}
              />
            ))}
          </div>
        </section>

        {/* Recent Bookings */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-[#2563EB]" /> Recent Bookings
            </h2>
            <Link to="/customer/bookings" className="text-sm font-semibold text-[#2563EB]">
              Manage all →
            </Link>
          </div>
          <div className="space-y-3">
            {recentBookings.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                viewerRole="customer"
                onStatusChange={(id, next) => {
                  updateBookingStatus(id, next);
                  pushToast({ title: `Booking updated to ${next}`, variant: 'success' });
                }}
              />
            ))}
          </div>
        </section>
      </div>

      <HireWorkerModal
        worker={hireTarget}
        open={Boolean(hireTarget)}
        onOpenChange={(o) => {
          if (!o) setHireTarget(null);
        }}
      />
    </AppShell>
  );
}
