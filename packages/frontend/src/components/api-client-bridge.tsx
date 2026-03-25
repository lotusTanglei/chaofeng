'use client';

import { useEffect } from 'react';
import { registerApiClientHooks, resetApiSessionExpiredState } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/auth-store';

export function ApiClientBridge() {
  const { toast } = useToast();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    registerApiClientHooks({
      onSessionExpired: () => {
        clearAuth();
        if (typeof window !== 'undefined') {
          window.location.href = '/';
        }
      },
      onSessionExpiredToast: (message) => {
        toast({
          title: '会话已过期',
          description: message,
          variant: 'destructive',
        });
      },
    });
    resetApiSessionExpiredState();

    return () => {
      registerApiClientHooks({});
      resetApiSessionExpiredState();
    };
  }, [clearAuth, toast]);

  return null;
}
