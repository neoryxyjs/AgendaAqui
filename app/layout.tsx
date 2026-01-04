import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgendaAqui - Automatiza tus Citas con WhatsApp",
  description: "Sistema inteligente de gestión de agendas con integración WhatsApp. Evita conflictos de horarios y automatiza tus citas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} antialiased`}
      >
        {children}
        <Toaster 
          position="top-right"
          containerClassName="!z-[9999]"
          toastOptions={{
            duration: 3000,
            className: '!bg-white/90 dark:!bg-gray-800/90 backdrop-blur-xl !border !border-gray-200/50 dark:!border-gray-700/50 !shadow-2xl !rounded-xl !px-4 !py-3 !text-gray-900 dark:!text-white !font-medium',
            style: {
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(226, 232, 240, 0.5)',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            },
            success: {
              duration: 3000,
              className: '!bg-gradient-to-r !from-green-50/90 !to-emerald-50/90 dark:!from-green-900/30 dark:!to-emerald-900/30 !backdrop-blur-xl !border !border-green-200/50 dark:!border-green-700/50 !shadow-2xl !rounded-xl !px-4 !py-3 !text-green-900 dark:!text-green-100 !font-medium',
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              className: '!bg-gradient-to-r !from-red-50/90 !to-rose-50/90 dark:!from-red-900/30 dark:!to-rose-900/30 !backdrop-blur-xl !border !border-red-200/50 dark:!border-red-700/50 !shadow-2xl !rounded-xl !px-4 !py-3 !text-red-900 dark:!text-red-100 !font-medium',
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
