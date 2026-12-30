"use client";

import { ReactNode } from "react";
import { QueryProvider } from "./queryClientProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}
