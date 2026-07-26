import { useCallback } from "react";
import { ThemeProvider } from "@/hooks/use-theme";
import { CursorProvider } from "@/hooks/use-cursor";
import { useSmoothScroll } from "@/hooks/use-smooth-scroll";
import { useSound } from "@/hooks/use-sound";

import { CustomCursor } from "@/components/layout/CustomCursor";
import { Navbar } from "@/components/layout/Navbar";
import { GrainOverlay } from "@/components/layout/GrainOverlay";
import { Footer } from "@/components/layout/Footer";

import HeroSection from "@/components/sections/HeroSection";
import BentoGrid from "@/components/sections/BentoGrid";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import ContactSection from "@/components/sections/ContactSection";

function HomePageContent() {
  const { scrollTo } = useSmoothScroll();
  const { playSound } = useSound();

  const handleScrollTo = useCallback(
    (target: string | number) => {
      scrollTo(target);
      playSound("whoosh");
    },
    [scrollTo, playSound]
  );

  return (
    <>
      <CustomCursor />
      <GrainOverlay />
      <Navbar scrollTo={handleScrollTo} />
      <main>
        <HeroSection />
        <BentoGrid />
        <ProjectsSection />
        <SkillsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}

export default function HomePage() {
  return (
    <ThemeProvider>
      <CursorProvider>
        <HomePageContent />
      </CursorProvider>
    </ThemeProvider>
  );
}
