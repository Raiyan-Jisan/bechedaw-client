import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ToasterProvider from "./components/ToasterProvider";
import AssistantChatWidget from "./components/AssistantChatWidget";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Bechedaw.com | Good things, finding new homes",
  description:
    "Discover thoughtful second-hand finds and buy or sell with confidence on Bechedaw.com, Bangladesh's community marketplace.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${outfit.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col bg-base-200 font-sans text-base-content">
        <Navbar />
        <main className="grow">{children}</main>
        <Footer />
        <AssistantChatWidget />
        <ToasterProvider />
      </body>
    </html>
  );
}
