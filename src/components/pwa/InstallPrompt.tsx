import { useState, useEffect } from 'react';
import { Download, X, Share, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWA } from '@/hooks/usePWA';
import { cn } from '@/lib/utils';

export function InstallPrompt() {
  const { isInstallable, isInstalled, isIOS, installApp } = usePWA();
  const [isDismissed, setIsDismissed] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  // Check if user has previously dismissed the prompt
  useEffect(() => {
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed, 10);
      // Show again after 7 days
      if (Date.now() - dismissedTime < 7 * 24 * 60 * 60 * 1000) {
        setIsDismissed(true);
      }
    }
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  const handleInstall = async () => {
    const success = await installApp();
    if (success) {
      setIsDismissed(true);
    }
  };

  // Don't show if already installed or dismissed
  if (isInstalled || isDismissed) return null;

  // Show iOS-specific instructions
  if (isIOS && !isInstallable) {
    if (!showIOSInstructions) {
      return (
        <div
          className={cn(
            'fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80',
            'rounded-lg border border-border bg-card p-4 shadow-lg',
            'animate-in fade-in slide-in-from-bottom-4 duration-300'
          )}
        >
          <button
            onClick={handleDismiss}
            className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-muted"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
          
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Download className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Install LevoHub</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Add LevoHub to your home screen for the best experience
              </p>
              <Button
                size="sm"
                className="mt-3"
                onClick={() => setShowIOSInstructions(true)}
              >
                Show me how
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={cn(
          'fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm',
          'animate-in fade-in duration-200'
        )}
        onClick={handleDismiss}
      >
        <div
          className={cn(
            'w-full max-w-md rounded-t-2xl border-t border-border bg-card p-6 pb-8',
            'animate-in slide-in-from-bottom duration-300'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Install LevoHub on iOS</h3>
            <button
              onClick={handleDismiss}
              className="rounded-full p-1 text-muted-foreground hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                1
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm">Tap the</span>
                <Share className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Share</span>
                <span className="text-sm">button</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                2
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm">Scroll down and tap</span>
                <Plus className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Add to Home Screen</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                3
              </div>
              <span className="text-sm">
                Tap <span className="font-medium">Add</span> in the top right corner
              </span>
            </div>
          </div>

          <Button className="mt-6 w-full" variant="outline" onClick={handleDismiss}>
            Got it
          </Button>
        </div>
      </div>
    );
  }

  // Show standard install prompt for Android/Desktop
  if (!isInstallable) return null;

  return (
    <div
      className={cn(
        'fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80',
        'rounded-lg border border-border bg-card p-4 shadow-lg',
        'animate-in fade-in slide-in-from-bottom-4 duration-300'
      )}
    >
      <button
        onClick={handleDismiss}
        className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-muted"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
      
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Download className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-foreground">Install LevoHub</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add LevoHub to your home screen for quick access
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={handleInstall}>
              Install
            </Button>
            <Button size="sm" variant="ghost" onClick={handleDismiss}>
              Not now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
