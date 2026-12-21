import { Calendar, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrencyINR } from '@/lib/utils';
import type { Booking, BookingStatus } from '@/types';

const STATUS_BADGE: Record<BookingStatus, { label: string; variant: 'blue' | 'green' | 'orange' | 'red' | 'gray' }> = {
  pending: { label: 'Pending', variant: 'orange' },
  negotiating: { label: 'Negotiating', variant: 'orange' },
  confirmed: { label: 'Confirmed', variant: 'blue' },
  in_progress: { label: 'In Progress', variant: 'blue' },
  completion_requested: { label: 'Completion Requested', variant: 'orange' },
  completed: { label: 'Completed', variant: 'green' },
  cancelled: { label: 'Cancelled', variant: 'red' },
  disputed: { label: 'Disputed', variant: 'red' },
};

interface BookingCardProps {
  booking: Booking;
  viewerRole: 'worker' | 'customer' | 'contractor';
  onStatusChange?: (bookingId: string, nextStatus: BookingStatus) => void;
  onReviewClick?: (booking: Booking) => void;
  onMessageClick?: (booking: Booking) => void;
}

export function BookingCard({
  booking,
  viewerRole,
  onStatusChange,
  onReviewClick,
  onMessageClick,
}: BookingCardProps) {
  const statusInfo = STATUS_BADGE[booking.status];
  const counterparty = viewerRole === 'worker' ? booking.customerName : booking.workerName;

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold text-[#64748B]">
              {booking.bookingCode}
            </span>
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">{booking.title}</h3>
          <p className="text-sm text-[#64748B]">
            {viewerRole === 'worker' ? 'Customer' : 'Worker'}:{' '}
            <span className="font-semibold text-[#0F172A]">{counterparty}</span>
          </p>
        </div>

        <div className="text-right">
          <div className="text-lg font-extrabold text-[#0F172A]">
            {formatCurrencyINR(booking.agreedWage)}
            <span className="text-xs font-normal text-[#64748B]">/{booking.wageUnit}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#16A34A] font-medium">
            <ShieldCheck className="h-3.5 w-3.5" /> Locked Terms Snapshot
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm text-[#475569] bg-[#F8FAFC] rounded-[12px] p-3 border border-[#E2E8F0]">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-[#2563EB]" />
          <span>{booking.approxLocation}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-[#2563EB]" />
          <span>
            {booking.startDate}
            {booking.endDate ? ` → ${booking.endDate}` : ''}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-[#2563EB]" />
          <span>{booking.workingHours}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {onMessageClick && (
          <Button variant="outline" size="sm" onClick={() => onMessageClick(booking)}>
            Message
          </Button>
        )}

        {booking.status === 'confirmed' && onStatusChange && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onStatusChange(booking.id, 'in_progress')}
          >
            Start Work
          </Button>
        )}

        {booking.status === 'in_progress' && viewerRole === 'worker' && onStatusChange && (
          <Button
            variant="success"
            size="sm"
            onClick={() => onStatusChange(booking.id, 'completion_requested')}
          >
            Mark Work Done
          </Button>
        )}

        {(booking.status === 'in_progress' || booking.status === 'completion_requested') &&
          viewerRole !== 'worker' &&
          onStatusChange && (
            <Button
              variant="success"
              size="sm"
              onClick={() => onStatusChange(booking.id, 'completed')}
            >
              Confirm Completion
            </Button>
          )}

        {booking.status === 'completed' && onReviewClick && (
          <Button variant="secondary" size="sm" onClick={() => onReviewClick(booking)}>
            Write Review
          </Button>
        )}
      </div>
    </Card>
  );
}
