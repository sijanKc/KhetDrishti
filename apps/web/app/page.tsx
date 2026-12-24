import { Crops } from "@/components/Crops";
import { Disclaimer } from "@/components/Disclaimer";
import { ExpertHelp } from "@/components/ExpertHelp";
import { Faq } from "@/components/Faq";
import { Features } from "@/components/Features";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";

// Main KhetDrishti landing page assembling all 9 sections in order.
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Features />
        <Crops />
        <ExpertHelp />
        <Faq />
        <Disclaimer />
      </main>
      <PublicFooter />
    </div>
  );
}
