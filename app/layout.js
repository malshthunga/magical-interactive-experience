import PageListener from "@/components/pageListener"; 
import { Suspense } from "react";
import { Cherry_Bomb_One, Poppins, Delius } from "next/font/google";
import "./globals.css";

/* Heading font */
const cherryBomb = Cherry_Bomb_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--brand-font-header",
});

/* Body font */
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--brand-font-body",
});

/* Butterfly font */
const delius = Delius({
  subsets: ["latin"],
  weight: "400",
  variable: "--butterfly-font",
});
//global title in every browser tab
export const metadata = {
  title: "Mirror XR AF 26",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${delius.variable} ${poppins.variable} ${cherryBomb.variable}`}
      >
        <Suspense
          fallback={<div className="p-6 text-gray-500 text-sm">Loading…</div>}
        >
          <PageListener />
          {children}
        </Suspense>
      </body>
    </html>
  );
}
