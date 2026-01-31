import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWA } from '@/hooks/usePWA';
import { cn } from '@/lib/utils';

export function UpdatePrompt() {
  const { isUpdateAvailable, updateApp } = usePWA();

  if (!isUpdateAvailable) return null;

  return (
    <div
      className={cn(
        'fixed bottom-4 left-1/2 z-50 -translate-x-1/2 transform',
        'flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-lg',
        'animate-in fade-in slide-in-from-bottom-4 duration-300'
      )}
    >
      <RefreshCw className="h-5 w-5 text-primary" />
      <span className="text-sm font-medium">New version available</span>
      <Button size="sm" onClick={updateApp}>
        Update
      </Button>
    </div>
  );
}
