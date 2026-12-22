import "@fontsource-variable/outfit";
import "./globals.css";
import Header from "@/components/Header";
import TrackerProvider from "@/components/TrackerProvider";

export const metadata = {
  title: { default: "ROS Player Tracker", template: "%s · ROS Player Tracker" },
  description: "Check the current online player counts of ROS Legacy and ROS Origin.",
  icons: { icon: "/icon.svg" },
};
export const viewport = { themeColor: "#060b1a" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <TrackerProvider>
          <Header />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
            {children}
          </main>
        </TrackerProvider>
        <footer className="px-4 py-6 text-center text-xs text-slate-500">
          Unofficial fan-made tracker. Not affiliated with Mirae Labs or ROS.
        </footer>
      </body>
    </html>
  );
}
