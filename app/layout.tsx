export const metadata = {
  title: "Agentic Video Generator",
  description: "Smooth, fast, high-quality browser-based video generation"
};

import "./globals.css";
import { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
