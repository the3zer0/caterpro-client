import { HeroExperience } from "@/components/hero-experience";
import { HomeDataSections, HowItWorks } from "@/components/home-data-sections";

export default function Home() {
  return (
    <main className="flex-1" id="main-content">
      <HeroExperience />
      <HowItWorks />
      <HomeDataSections />
    </main>
  );
}
