import { Bookmark, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrencyINR, formatRelativeDate } from '@/lib/utils';
import type { JobPosting } from '@/types';

interface JobCardProps {
  job: JobPosting;
  distanceKm?: number;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onApplyClick?: (job: JobPosting) => void;
}

export function JobCard({
  job,
  distanceKm,
  isSaved = false,
  onToggleSave,
  onApplyClick,
}: JobCardProps) {
  const { t } = useTranslation();
  const remainingSpots = Math.max(0, job.workersNeeded - job.workersHired);

  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between hover:shadow-elevated transition-shadow">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              {job.urgency === 'immediate' && <Badge variant="orange">Urgent Start</Badge>}
              <Badge variant="blue">{job.compensationType.toUpperCase()}</Badge>
              {job.isPromoted && <Badge variant="gray">Promoted</Badge>}
            </div>
            <Link
              to={`/jobs/${job.id}`}
              className="text-base sm:text-lg font-bold text-[#0F172A] hover:text-[#2563EB] line-clamp-2"
            >
              {job.title}
            </Link>
            <p className="text-xs font-medium text-[#64748B] mt-0.5">
              Posted by {job.employerName} · {formatRelativeDate(job.createdAt)}
            </p>
          </div>
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              aria-label={isSaved ? 'Remove saved job' : 'Save job'}
              className={`p-2 rounded-[10px] border min-h-[40px] min-w-[40px] flex items-center justify-center ${
                isSaved
                  ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                  : 'border-[#E2E8F0] text-[#64748B]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#2563EB]' : ''}`} />
            </button>
          )}
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs sm:text-sm text-[#475569]">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span className="truncate">
              {job.locality}, {job.city}
              {typeof distanceKm === 'number' ? ` (${distanceKm} km)` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span>
              {remainingSpots} of {job.workersNeeded} needed
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span>Starts {job.startDate}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span>{job.durationText}</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.foodProvided && <Badge variant="green">Food Provided</Badge>}
          {job.accommodationProvided && <Badge variant="green">Stay Provided</Badge>}
          {job.transportProvided && <Badge variant="green">Transport</Badge>}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
        <div>
          <span className="text-lg font-extrabold text-[#0F172A]">
            {formatCurrencyINR(job.wageAmount)}
          </span>
          <span className="text-xs font-medium text-[#64748B]">/{job.compensationType}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/jobs/${job.id}`}>
            <Button variant="outline" size="sm" className="min-h-[42px]">
              Details
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            className="min-h-[42px]"
            onClick={() => onApplyClick?.(job)}
          >
            {t('actions.applyNow')}
          </Button>
        </div>
      </div>
    </Card>
  );
}
