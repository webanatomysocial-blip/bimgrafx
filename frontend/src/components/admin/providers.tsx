"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { ApiError, setCsrfToken } from "@/lib/api/client";

/** Fired when the server reports the session is gone. The admin shell listens and routes to login. */
export const SESSION_EXPIRED_EVENT = "bgx:session-expired";

function handleError(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    // Session expired or revoked: clear the in-memory CSRF token and let the shell send the user to login.
    setCsrfToken(null);
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
}

export function AdminProviders({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: handleError }),
        mutationCache: new MutationCache({
          onError: (error) => {
            handleError(error);
            if (error instanceof ApiError && error.status === 401) return;
            // Field-level errors are shown on the form. Other failures get a toast.
            if (!(error instanceof ApiError && error.status === 422)) {
              toast.error(error instanceof Error ? error.message : "Something went wrong");
            }
          },
        }),
        defaultOptions: {
          queries: { refetchOnWindowFocus: false, retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2 },
          mutations: { retry: false },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      <TooltipProvider delay={300}>
        {children}
        <Toaster position="top-right" richColors={false} />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
