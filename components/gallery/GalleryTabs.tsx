'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type GalleryTabsProps = {
  tabs: { id: string; label: string }[];
  activeId: string;
  onSelect: (id: string) => void;
};

const ARROW_CLASS =
  'absolute top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#094C3B] shadow-md border border-[#094C3B]/15 hover:bg-[#094C3B] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#094C3B]';

/** Single-row tabs; arrows and edge fades appear when more tabs are off-screen. */
export default function GalleryTabs({ tabs, activeId, onSelect }: GalleryTabsProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    // Fires once on observe, then whenever the available width changes.
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateArrows]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.6, behavior: 'smooth' });
  };

  const handleSelect = (id: string, button: HTMLButtonElement) => {
    onSelect(id);
    // Centre the chosen tab so it is never left half hidden under an arrow.
    const el = scrollerRef.current;
    el?.scrollTo({
      left: button.offsetLeft - (el.clientWidth - button.offsetWidth) / 2,
      behavior: 'smooth',
    });
  };

  return (
    <div className="relative py-3">
      <div
        ref={scrollerRef}
        onScroll={updateArrows}
        className="relative flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeId === tab.id}
            onClick={(e) => handleSelect(tab.id, e.currentTarget)}
            className={cn(
              'shrink-0 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap border transition-colors duration-200',
              activeId === tab.id
                ? 'bg-[#094C3B] border-[#094C3B] text-white'
                : 'bg-white border-[#094C3B]/15 text-gray-700 hover:bg-[#094C3B]/10 hover:text-[#094C3B]'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {canScrollLeft && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-linear-to-r from-[#f5f3ef] from-40% to-transparent" />
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            className={cn(ARROW_CLASS, 'left-0')}
            aria-label="Show previous initiatives"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </>
      )}
      {canScrollRight && (
        <>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-linear-to-l from-[#f5f3ef] from-40% to-transparent" />
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            className={cn(ARROW_CLASS, 'right-0')}
            aria-label="Show more initiatives"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}
