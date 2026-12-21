import * as Dialog from '@radix-ui/react-dialog';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface FilterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  onReset?: () => void;
}

export function FilterDrawer({
  open,
  onOpenChange,
  title = 'Filters',
  children,
  onReset,
}: FilterDrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0F172A]/40" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] rounded-t-[20px] bg-white p-5 shadow-elevated overflow-y-auto md:inset-y-0 md:right-0 md:left-auto md:w-96 md:rounded-none md:rounded-l-[20px] md:max-h-screen">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 mb-4">
            <Dialog.Title className="inline-flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <SlidersHorizontal className="h-5 w-5 text-[#2563EB]" />
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close filters" className="p-1 text-[#64748B]">
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="space-y-4">{children}</div>

          <div className="sticky bottom-0 bg-white pt-4 mt-6 border-t border-[#E2E8F0] flex gap-2.5">
            {onReset && (
              <Button variant="outline" className="flex-1" onClick={onReset}>
                Reset
              </Button>
            )}
            <Dialog.Close asChild>
              <Button variant="primary" className="flex-1">
                Apply Filters
              </Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
