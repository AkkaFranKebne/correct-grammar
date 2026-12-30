import type { Metadata } from "next"; // used to define the metadata for the Next.js application.
import { Inter, Source_Serif_4 } from "next/font/google"; // used to load Google Fonts
import "./globals.css";

/*
In Next.js, the layout.tsx file is used to define the layout of your application.
It typically includes components and elements that should be present on every page, such as headers, footers, and global styles.
*/

// next/font downloads the fonts at build time and serves them from our own domain:
// no request to Google from the visitor's browser, and no layout shift while they load.
// Each sets a CSS variable that globals.css turns into font-sans and font-serif.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"], // latin-ext has Polish ą ę ł ś ż ź ć ń
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "latin-ext"], // the user's own text: Polish, Czech, Turkish… letters too
});

/*
  The defaults for every page. A page sets only its own part of the title
  (History → "History | Correct Grammar"). Link previews (Open Graph images)
  come per public page later: the landing, Most common mistakes and shared
  checks (design doc). The tab icon is app/favicon.ico, which Next.js finds
  by its file name and links by itself.
*/
export const metadata: Metadata = {
  title: {
    default: "Correct Grammar",
    template: "%s | Correct Grammar",
  },
  description: "Improve your writing with our AI-powered grammar checker",
};

// component is wrapped in Readonly to make it immutable
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${sourceSerif.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
