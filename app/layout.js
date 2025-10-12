import { Suspense } from "react";
import "./globals.css";

export const metadata = {
  title: "Butterfly Wall",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Suspense
          fallback={<div className="p-6 text-gray-500 text-sm">Loading…</div>}
        >
          {children}
        </Suspense>
      </body>
    </html>
  );
}
