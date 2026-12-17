"use client";

import * as React from "react";
import { installDemoFetchInterceptor } from "@/lib/demo-fetch-interceptor";
import { TooltipProvider } from "@/components/ui/tooltip";

// Aktiviraj globalni sintetički API interceptor sinhrono prije mounta ijedne komponente
if (typeof window !== "undefined") {
  installDemoFetchInterceptor();
}
import { ThemeProvider, useTheme } from "@/lib/theme-context";
import { LanguageProvider } from "@/lib/i18n-context";
import { AuthProvider } from "@/lib/auth-context";
import { PermissionsProvider } from "@/lib/permissions-context";
import { NotificationsProvider } from "@/lib/notifications-context";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { RefreshProvider } from "@/lib/refresh-context";
import { GlobalFilterProvider } from "@/lib/global-filter-context";
import { NavigationProvider } from "@/lib/navigation-context";
import { Toaster } from "sonner";

function ThemedToaster() {
  const { isDark } = useTheme();
  return (
    <Toaster
      theme={isDark ? "dark" : "light"}
      richColors
      position="bottom-right"
      closeButton
      mobileOffset={{ bottom: "68px", right: "12px", left: "12px" }}
    />
  );
}

export function Providers({ children, initialSession = null }) {
  return (
    <AuthProvider initialSession={initialSession}>
      <PermissionsProvider>
        <ThemeProvider>
          <LanguageProvider>
            <TooltipProvider delayDuration={150}>
            <NotificationsProvider>
              <AuthGuard>
                <NavigationProvider>
                  <GlobalFilterProvider>
                    <RefreshProvider>
                      <div className="text-foreground bg-background min-h-screen">
                        {children}
                      </div>
                      <ThemedToaster />
                    </RefreshProvider>
                  </GlobalFilterProvider>
                </NavigationProvider>
              </AuthGuard>
            </NotificationsProvider>
            </TooltipProvider>
          </LanguageProvider>
        </ThemeProvider>
      </PermissionsProvider>
    </AuthProvider>
  );
}
