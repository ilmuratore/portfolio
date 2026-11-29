import SitePageFrame from "./components/site/SitePageFrame";
import { HeroSection, FeaturedSection, ProcessSection } from "./components/site/EditorialSections";
import { SkillsSection, AboutSection, ContactSection } from "./components/site/ProfileSections";

export default function Home() {
  return (
    <SitePageFrame>
        <HeroSection />
        <FeaturedSection />
        <ProcessSection />
        <SkillsSection />
        <AboutSection />
        <ContactSection />
    </SitePageFrame>
  );
}
