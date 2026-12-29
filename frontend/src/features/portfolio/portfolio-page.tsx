"use client";

import { DeferredSectionsProvider } from "./hooks/use-deferred-section";
import { useOwnerProfile } from "./hooks/use-owner-profile";
import { AboutSection } from "./sections/about-section";
import { ContactCtaSection } from "./sections/contact-cta-section";
import { EducationSection } from "./sections/education-section";
import { ExperienceSection } from "./sections/experience-section";
import { HomeSection } from "./sections/home-section";
import { ProjectsSection } from "./sections/projects-section";
import { SkillsSection } from "./sections/skills-section";

export function PortfolioPage() {
  const { isLoading } = useOwnerProfile();

  return (
    // Wait for the hero layout before deciding which sections are near the viewport.
    <DeferredSectionsProvider ready={!isLoading}>
      <div className="flex w-full flex-col">
        <HomeSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <EducationSection />
        <ContactCtaSection />
      </div>
    </DeferredSectionsProvider>
  );
}
