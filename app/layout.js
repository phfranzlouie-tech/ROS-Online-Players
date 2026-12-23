import "@fontsource-variable/outfit";
import "./globals.css";
import TrackerProvider from "@/components/TrackerProvider";
import { SITE_NAME } from "@/lib/site.js";

export const metadata = {
  title: "ROS ONLINE TRACKER",
  description: "ROS Legacy, ROS Origin and ROS Infinity: players online.",
  icons: { icon: "/icon.svg" },
};
export const viewport = { themeColor: "#060b1a" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        {/* Sticky so the logo and site name stay in screenshots while scrolling. */}
        <header className="sticky top-0 z-10 border-b border-white/10 bg-[#060b1a]/95 px-4 py-2 text-center backdrop-blur">
          <h1>
            <img src="/logos/brand.png" alt="ROS ONLINE TRACKER" className="mx-auto h-16 w-auto sm:h-28" />
          </h1>
          <p className="brand text-xs font-semibold tracking-wider">{SITE_NAME}</p>
        </header>
        <TrackerProvider>
          <main className="mx-auto w-full max-w-md flex-1 px-4 py-2 md:max-w-5xl">
            {children}
          </main>
        </TrackerProvider>
      </body>
    </html>
  );
}
