import type { ReactNode } from "react";

export function AuthGate({
  signedIn,
  fallback,
  children,
}: {
  signedIn: boolean;
  fallback: ReactNode;
  children: ReactNode;
}) {
  if (!signedIn) return <>{fallback}</>;
  return <>{children}</>;
}
