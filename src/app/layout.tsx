import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WorldRadio Live — Hear the world",
  description: "Discover and listen to live radio stations from around the world.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
