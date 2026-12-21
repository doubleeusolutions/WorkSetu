export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-[16px] border border-[#E2E8F0] bg-white p-5 animate-pulse space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-[12px] bg-[#E2E8F0]" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded bg-[#E2E8F0]" />
              <div className="h-3 w-1/2 rounded bg-[#F1F5F9]" />
            </div>
          </div>
          <div className="h-3 w-full rounded bg-[#F1F5F9]" />
          <div className="h-3 w-4/5 rounded bg-[#F1F5F9]" />
          <div className="h-10 w-full rounded-[12px] bg-[#E2E8F0]" />
        </div>
      ))}
    </div>
  );
}
