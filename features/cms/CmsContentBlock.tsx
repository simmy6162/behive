import type { CmsSection } from "@/features/cms/defaults";

export function CmsContentBlock({ section }: { section: CmsSection }) {
  return (
    <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-border/40">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">{section.description}</p>
        {section.imageUrl && (
          <img
            src={section.imageUrl}
            alt={section.title}
            className="w-full max-h-80 rounded-lg border border-border object-cover"
          />
        )}
      </div>
    </section>
  );
}
