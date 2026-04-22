import {
  Dialog,
  DialogDescription,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { Sparkles, X } from 'lucide-react';

export default function ServiceModal({
  isOpen,
  onClose,
  serviceData,
  title,
  description,
}) {
  const resolvedTitle = title ?? serviceData?.title ?? 'Blog Preview';
  const resolvedDescription =
    description ?? serviceData?.description ?? serviceData?.shortDescription ?? '';
  const Icon = serviceData?.Icon ?? Sparkles;
  const color = serviceData?.color ?? 'from-primary to-emerald-400';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => (!open ? onClose?.() : null)}>
      <DialogContent className="max-h-[92vh] w-[92vw] max-w-[680px] overflow-hidden rounded-xl border-0 bg-transparent p-0 shadow-2xl duration-300 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 [&>button]:hidden">
        <article className="overflow-hidden rounded-xl bg-white shadow-xl">
          <div className="relative p-6 md:p-8">
            <button
              type="button"
              onClick={() => onClose?.()}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>

            <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${color} shadow-sm shadow-slate-900/10`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
            <DialogTitle className="pr-12 text-2xl font-bold leading-tight text-gray-900 md:text-3xl">
              {resolvedTitle}
            </DialogTitle>
            <DialogDescription className="mt-4 text-base leading-relaxed text-gray-600 md:text-[1.05rem]">
              {resolvedDescription}
            </DialogDescription>
          </div>
        </article>
      </DialogContent>
    </Dialog>
  );
}

