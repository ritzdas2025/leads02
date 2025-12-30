import { cn } from '@/lib/utils';
import { Target } from 'lucide-react';

export function Logo({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div className={cn('flex items-center gap-2', className)} {...props}>
      <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Target className="size-5" />
      </div>
      <span className="text-lg font-semibold">LeadHarvester</span>
    </div>
  );
}
