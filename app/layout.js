import "@fontsource-variable/outfit";
import "./globals.css";
import TrackerProvider from "@/components/TrackerProvider";
import { SITE_NAME } from "@/lib/site.js";

export const metadata = {
  title: SITE_NAME,
  description: "ROS Legacy vs ROS Origin: players online.",
  icons: { icon: "/icon.svg" },
};
export const viewport = { themeColor: "#060b1a" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        {/* Sticky so the site name stays in screenshots while scrolling. */}
        <header className="sticky top-0 z-10 border-b border-white/10 bg-[#060b1a]/95 px-4 py-3 text-center backdrop-blur">
          <p className="brand text-xl font-bold tracking-wide">{SITE_NAME}</p>
          <p className="text-xs text-slate-400">ROS Server War · Players Online</p>
        </header>
        <TrackerProvider>
          <main className="mx-auto w-full max-w-md flex-1 px-4 py-4 md:max-w-4xl">
            {children}
          </main>
        </TrackerProvider>
        <footer className="px-4 py-5 text-center text-xs text-slate-500">
          Unofficial fan-made tracker. Not affiliated with Mirae Labs or ROS.
        </footer>
      </body>
    </html>
  );
}
