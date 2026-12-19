"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function SonnerToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "rounded-md border border-border bg-card text-foreground shadow-sm",
          title: "text-sm font-medium text-foreground",
          description: "text-xs text-muted-foreground",
          actionButton:
            "rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90",
          cancelButton:
            "rounded-md bg-secondary text-secondary-foreground text-xs font-medium hover:bg-secondary/80",
        },
      }}
    />
  );
}
