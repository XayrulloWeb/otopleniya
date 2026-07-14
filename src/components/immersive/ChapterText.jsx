import { forwardRef } from 'react';

export const ChapterText = forwardRef(({ chapter }, ref) => {
  const alignmentClass =
    chapter.align === 'right'
      ? 'hero-chapter--right md:text-right'
      : 'hero-chapter--left text-left';

  return (
    <article
      ref={ref}
      className={`hero-chapter ${alignmentClass}`}
      data-tone={chapter.tone}
      aria-hidden="true"
    >
      <div className="mb-5 flex items-center gap-3 md:justify-[inherit]">
        <span className="hero-label">{chapter.number}</span>
        <span className="h-px w-12 bg-current opacity-40" />
        <span className="hero-label">{chapter.label}</span>
      </div>
      <h1 className="hero-title">{chapter.title}</h1>
      <p className="hero-description">{chapter.description}</p>
    </article>
  );
});

ChapterText.displayName = 'ChapterText';
