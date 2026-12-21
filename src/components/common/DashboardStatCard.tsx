import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export function DashboardStatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'blue',
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  tone?: 'blue' | 'green' | 'orange' | 'navy';
}) {
  const toneStyles = {
    blue: 'bg-[#EFF6FF] text-[#2563EB]',
    green: 'bg-[#DCFCE7] text-[#16A34A]',
    orange: 'bg-[#FFF7ED] text-[#F97316]',
    navy: 'bg-[#F1F5F9] text-[#0F172A]',
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#64748B]">{label}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A]">{value}</p>
          {subtext && <p className="mt-1 text-xs text-[#64748B]">{subtext}</p>}
        </div>
        <div className={`h-11 w-11 rounded-[12px] flex items-center justify-center shrink-0 ${toneStyles[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
