import type { Metadata } from "next";

import { AuthProvider } from "@/components/auth/auth-provider";
import { ToastHost } from "@/components/ui/toast";

import "./globals.css";

export const metadata: Metadata = {
  title: "LittleWins — Daily Learning",
  description: "Simulasi aplikasi les LittleWins untuk mengelola siswa, tutor, kelas, sesi les, dan penilaian.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <AuthProvider>
          {children}
          <ToastHost />
        </AuthProvider>
      </body>
    </html>
  );
}
