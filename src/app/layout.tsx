import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daytona Sandbox Interface",
  description: "Interactive sandbox visualization",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="w-full h-screen overflow-hidden flex flex-col selection:bg-cyber-cyan/30 selection:text-white">
        <div className="crt-scanline" />
        {children}
      </body>
    </html>
  );
}
