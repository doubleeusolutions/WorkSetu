import { Star } from 'lucide-react';

export function RatingDisplay({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount: number;
}) {
  if (reviewCount === 0) {
    return <span className="text-xs font-medium text-[#64748B]">New profile · No reviews yet</span>;
  }
  return (
    <div className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F172A]">
      <Star className="h-4 w-4 fill-[#F97316] text-[#F97316]" aria-hidden="true" />
      <span>{rating.toFixed(1)}</span>
      <span className="font-normal text-[#64748B]">({reviewCount} reviews)</span>
    </div>
  );
}
