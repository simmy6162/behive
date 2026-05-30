export interface CmsSection {
  sectionId: string;
  title: string;
  description: string;
  imageUrl?: string;
  order: number;
}

export type CmsPageSlug = "home" | "about";

export const CORE_SECTION_IDS: Record<CmsPageSlug, string[]> = {
  home: ["hero", "spotlight"],
  about: ["header", "purpose", "value-1", "value-2", "value-3"],
};

export function isCustomSection(sectionId: string): boolean {
  return sectionId.startsWith("custom_");
}

export function isValidSectionId(sectionId: string, slug: CmsPageSlug): boolean {
  return CORE_SECTION_IDS[slug].includes(sectionId) || /^custom_[a-z0-9_]+$/.test(sectionId);
}

export function getCustomSections(sections: CmsSection[]): CmsSection[] {
  return sections
    .filter((section) => isCustomSection(section.sectionId))
    .sort((a, b) => a.order - b.order);
}

export const CMS_DEFAULTS: Record<CmsPageSlug, CmsSection[]> = {
  home: [
    {
      sectionId: "hero",
      title: "Tech Minds, Future Finds.",
      description:
        "Welcome to the digital home of BEE-IT HIVE, the IT Student Organization at Gandaki University. We collaborate, organize hackathons, and learn together.",
      order: 0,
    },
    {
      sectionId: "spotlight",
      title: "Upcoming Event",
      description: "Featured Spotlight",
      order: 1,
    },
  ],
  about: [
    {
      sectionId: "header",
      title: "About BEE-IT HIVE",
      description: "The IT Student Organization at Gandaki University, BIT Program.",
      order: 0,
    },
    {
      sectionId: "purpose",
      title: "Our Purpose & Scope",
      description:
        "BEE-IT HIVE serves as a dynamic digital hub for community engagement, event management, member showcasing, and institutional storytelling at Gandaki University. We aim to equip students with practical skills, connect them with industry leaders, and build meaningful technological workflows.",
      order: 1,
    },
    {
      sectionId: "value-1",
      title: "Human-centric",
      description:
        "Technology should enhance human connection, not replace it. We prioritize active student workshops and networking.",
      order: 2,
    },
    {
      sectionId: "value-2",
      title: "Our Identity",
      description:
        "Reflect the creative, hardworking spirit of BIT students while maintaining Gandaki University branding guidelines.",
      order: 3,
    },
    {
      sectionId: "value-3",
      title: "Privacy by Design",
      description:
        "GDPR-compliant student data logging. Members control profile directory search lists and journey privacy toggles.",
      order: 4,
    },
  ],
};

export function getDefaultSections(slug: CmsPageSlug): CmsSection[] {
  return CMS_DEFAULTS[slug].map((section) => ({ ...section }));
}

export function getSectionById(sections: CmsSection[], sectionId: string): CmsSection | undefined {
  return sections.find((s) => s.sectionId === sectionId);
}
