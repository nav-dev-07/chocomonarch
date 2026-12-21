import type { Metadata, Viewport } from "next";
import { Chonburi, Schibsted_Grotesk } from "next/font/google";
import { Header } from "@/components/chrome";
import { Footer } from "@/components/footer";
import { InlineScript } from "@/components/inline-script";
import { ListDrawer } from "@/components/list";
import { NavHide } from "@/components/nav-hide";
import { ScrollSeal } from "@/components/scroll-seal";
import { Settle } from "@/components/settle";
import "./globals.css";
import "@/components/cursor.css";

// Broad and weighty enough to pour in chocolate, with a classic chocolate-box poise.
const display = Chonburi({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-display" });
const text = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-text" });

export const metadata: Metadata = {
  title: {
    default: "The Choco Monarch | Belgian chocolate café in Dubai and Sharjah",
    template: "%s | The Choco Monarch",
  },
  description:
    "Crêpes, waffles, pancakes and hot chocolate made with Belgian chocolate. At Al Ghurair Centre in Dubai and Al Taawun Street in Sharjah.",
};

export const viewport: Viewport = { themeColor: "#1f0c06" };

const restoreChocolate = `try{var c=localStorage.getItem("choc");if(/^(dark|milk|white)$/.test(c))document.documentElement.dataset.choc=c}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-choc="dark" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        <InlineScript html={restoreChocolate} />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <NavHide />
        <main id="main">{children}</main>
        <Footer />
        <ScrollSeal />
        <Settle />
        <ListDrawer />
      </body>
    </html>
  );
}
