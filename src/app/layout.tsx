import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agent Monitoring Console V2",
  description: "Operational dashboard for agent health, token usage, and activity traces"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
