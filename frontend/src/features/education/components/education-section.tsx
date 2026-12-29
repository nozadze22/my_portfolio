"use client";

import { useDeferredSection } from "@/features/portfolio/hooks/use-deferred-section";
import { EmptyHint } from "@/features/portfolio/components/empty-hint";
import { SectionHeader } from "@/features/portfolio/components/section-header";
import { SectionShell } from "@/features/portfolio/components/section-shell";
import { useEducationList } from "../hooks/education";
import { EducationCard } from "./education-card";

export function EducationSection() {
  const { ref, active } = useDeferredSection<HTMLElement>("education");
  const { data, isPending: isLoading, isError } = useEducationList({ limit: 20 }, { enabled: active });
  const items = data?.data ?? [];

  return (
    <SectionShell id="education" ref={ref} className={`bg-surface-container-low ${isLoading ? "min-h-[32rem]" : ""}`}>
      <SectionHeader
        badge="Education"
        title="Studies & training"
        description="Formal education and programs — with linked skills from your catalog."
      />
      {isLoading ? (
        <p className="text-center text-on-surface-variant">Loading education…</p>
      ) : isError || items.length === 0 ? (
        <EmptyHint
          icon="school"
          title="No education records"
          hint="Add entries with POST /education and optional skillIds."
        />
      ) : (
        <div className="grid gap-space-lg md:grid-cols-2">
          {items.map((edu) => (
            <EducationCard key={edu.id} edu={edu} />
          ))}
        </div>
      )}
    </SectionShell>
  );
}