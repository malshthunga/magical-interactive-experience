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

      <head>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@simonwep/pickr/dist/themes/classic.min.css"/>

      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"></link>
      
      </head>
      <body
        className={`${delius.variable} ${poppins.variable} ${cherryBomb.variable}`}
      >
        <Suspense
          fallback={<div className="p-6 text-gray-500 text-sm">Loading…</div>}
        >
          {children}
        </Suspense>
      </body>
    </html>
  );
}
