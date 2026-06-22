import { Inter } from "next/font/google";
import "./globals.css";
import BackgroundCanvas from "@/components/BackgroundCanvas";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Yannis Bendi-Ouis (Naowak) - Blog & Portfolio",
  description: "Personal website of Yannis Bendi-Ouis (naowak), PhD student at Inria Mnemosyne.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={inter.className}>
      <body>
        <BackgroundCanvas />
        {children}
      </body>
    </html>
  );
}
