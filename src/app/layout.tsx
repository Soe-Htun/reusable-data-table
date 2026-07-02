import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Reusable Data Table — Studio Dashboard",
  description:
    "A from-scratch, fully-typed React data table: sorting, pagination, expandable rows, sticky columns, and skeleton loading.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
