import { Bookmark, MapPin, Users, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AvailabilityBadge } from './AvailabilityBadge';
import { VerificationBadge } from './VerificationBadge';
import { RatingDisplay } from './RatingDisplay';
import { formatCurrencyINR } from '@/lib/utils';
import type { WorkerProfile } from '@/types';

interface WorkerCardProps {
  worker: WorkerProfile;
  distanceKm?: number;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onHireClick?: (worker: WorkerProfile) => void;
}

export function WorkerCard({
  worker,
  distanceKm,
  isSaved = false,
  onToggleSave,
  onHireClick,
}: WorkerCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between hover:shadow-elevated transition-shadow">
      <div>
        <div className="flex items-start gap-3.5">
          <Link to={`/workers/${worker.id}`} className="shrink-0">
            <img
              src={worker.avatarUrl}
              alt={worker.fullName}
              loading="lazy"
              className="h-16 w-16 rounded-[14px] object-cover border border-[#E2E8F0]"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link
                  to={`/workers/${worker.id}`}
                  className="text-base sm:text-lg font-bold text-[#0F172A] hover:text-[#2563EB] truncate block"
                >
                  {worker.fullName}
                </Link>
                <p className="text-sm font-medium text-[#64748B] truncate">{worker.headline}</p>
              </div>
              {onToggleSave && (
                <button
                  type="button"
                  onClick={() => onToggleSave(worker.id)}
                  aria-label={isSaved ? 'Remove from saved workers' : 'Save worker'}
                  className={`p-2 rounded-[10px] border transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center ${
                    isSaved
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                      : 'border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#2563EB]' : ''}`} />
                </button>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <VerificationBadge
                mobileVerified={worker.mobileVerified}
                identityVerified={worker.identityVerified}
                skillVerified={worker.skillVerified}
                compact
              />
              {worker.isTeam && (
                <Badge variant="orange">
                  <Users className="h-3 w-3" />
                  Team ({worker.teamSize})
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <RatingDisplay rating={worker.averageRating} reviewCount={worker.totalReviews} />
            <span className="text-xs font-medium text-[#64748B]">
              {worker.experienceYears} yrs experience
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[#64748B]">
            <MapPin className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span className="truncate">
              {worker.currentCity}
              {typeof distanceKm === 'number' ? ` · ${distanceKm} km away` : ` · ${worker.currentDistrict}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {worker.languages.slice(0, 3).map((lang) => (
              <span
                key={lang}
                className="rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 text-xs font-medium text-[#475569]"
              >
                {lang}
              </span>
            ))}
            {worker.ownTools && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#1D4ED8]">
                <Wrench className="h-3 w-3" /> Own tools
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#E2E8F0]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-lg font-extrabold text-[#0F172A]">
              {formatCurrencyINR(worker.expectedDailyWage)}
            </span>
            <span className="text-xs font-medium text-[#64748B]">/day</span>
          </div>
          <AvailabilityBadge status={worker.availabilityStatus} />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link to={`/workers/${worker.id}`} className="block">
            <Button variant="outline" size="sm" className="w-full min-h-[44px]">
              {t('actions.viewProfile')}
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            className="w-full min-h-[44px]"
            onClick={() => onHireClick?.(worker)}
          >
            {t('actions.hireNow')}
          </Button>
        </div>
      </div>
    </Card>
  );
}
