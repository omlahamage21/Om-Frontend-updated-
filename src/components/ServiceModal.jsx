import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowRight } from 'lucide-react';

export default function ServiceModal({ isOpen, onClose, serviceData }) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => (!open ? onClose?.() : null)}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0">
        {serviceData ? (
          <>
            <div className="relative overflow-hidden h-40 md:h-48 shrink-0">
              <div className="absolute inset-0 gradient-hero" />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />

              <DialogHeader className="absolute inset-x-0 bottom-0 p-6 pt-12 text-left">
                <div className="flex items-center gap-4">
                  {serviceData.Icon ? (
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${serviceData.color ?? 'from-primary to-emerald-400'} flex items-center justify-center shadow-lg`}
                      aria-hidden="true"
                    >
                      <serviceData.Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <DialogTitle className="text-xl md:text-2xl text-primary-foreground">
                      {serviceData.title}
                    </DialogTitle>
                    {serviceData.shortDescription ? (
                      <p className="text-xs md:text-sm text-primary-foreground/70 mt-1 line-clamp-2">
                        {serviceData.shortDescription}
                      </p>
                    ) : null}
                  </div>
                </div>
              </DialogHeader>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                {(serviceData.description ?? '')
                  .split('\n\n')
                  .filter(Boolean)
                  .map((para, i) => (
                    <p key={i} className="mb-4 last:mb-0">
                      {para}
                    </p>
                  ))}
              </div>

              <div className="pt-6 mt-6 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                  Ready to try this feature?
                </p>
                <Button
                  className="gradient-primary border-0 text-primary-foreground rounded-xl"
                  onClick={() => onClose?.()}
                >
                  Get Started <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

