"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  // next-themes handles its own script injection correctly when used as a
  // client component. The suppressHydrationWarning on html/body handles mismatches.
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
