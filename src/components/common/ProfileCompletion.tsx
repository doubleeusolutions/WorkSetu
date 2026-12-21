import { CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export function ProfileCompletion({
  percentage,
  checklist,
}: {
  percentage: number;
  checklist: Array<{ label: string; done: boolean }>;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-[#0F172A]">Profile Completion</h3>
        <span className="text-sm font-extrabold text-[#2563EB]">{percentage}%</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden mb-3">
        <div
          className="h-full rounded-full bg-[#2563EB] transition-all"
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {checklist.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${
                item.done ? 'text-[#16A34A]' : 'text-[#CBD5E1]'
              }`}
            />
            <span className={item.done ? 'text-[#0F172A] font-medium' : 'text-[#64748B]'}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
