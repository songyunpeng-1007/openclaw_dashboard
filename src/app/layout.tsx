import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agent Monitoring Dashboard",
  description: "MVP dashboard for agent status and token usage"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
