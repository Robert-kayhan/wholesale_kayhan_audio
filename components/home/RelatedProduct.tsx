"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Container, ProductCard, ProductCardSkeleton, SectionHeader, TextLink } from "./HomeUI";

interface RelatedProductProps {
  title?: string;
  eyebrow?: string;
  description?: string;
  data?: any[];
  /** Show placeholders while the list loads. When not loading and empty, nothing renders. */
  loading?: boolean;
  /** Optional "View all" link shown next to the arrows. */
  viewAll?: { href: string; label: string };
  /** Section background, e.g. "bg-white" to alternate with the page. */
  className?: string;
}

/** Horizontally scrolling row of product cards (home "Recommended", product page "Related"). */
const RelatedProduct: React.FC<RelatedProductProps> = ({
  title = "Recommended products",
  eyebrow,
  description,
  data = [],
  loading = false,
  viewAll,
  className = "",
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = trackRef.current;
    el?.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el?.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, data.length, loading]);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const items = Array.isArray(data) ? data : [];
  if (!loading && items.length === 0) return null;

  const arrowClass =
    "hidden h-10 w-10 items-center justify-center rounded-full bg-white text-kayhan-ink shadow ring-1 ring-kayhan-line transition hover:bg-kayhan-ink hover:text-white disabled:pointer-events-none disabled:opacity-30 sm:flex";

  return (
    <section className={`py-12 sm:py-16 ${className}`}>
      <Container>
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={
            <div className="flex items-center gap-4">
              {viewAll && <TextLink href={viewAll.href}>{viewAll.label}</TextLink>}
              <div className="flex gap-2">
              <button type="button" aria-label="Scroll left" disabled={!canPrev} onClick={() => scrollBy(-1)} className={arrowClass}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" aria-label="Scroll right" disabled={!canNext} onClick={() => scrollBy(1)} className={arrowClass}>
                <ChevronRight className="h-5 w-5" />
              </button>
              </div>
            </div>
          }
        />
        <div
          ref={trackRef}
          className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 sm:mx-0 sm:gap-5 sm:px-0"
        >
          {(loading ? Array.from({ length: 5 }) : items).map((product: any, i) => (
            <div key={loading ? i : product?.id ?? i} className="w-[70%] shrink-0 snap-start sm:w-[42%] md:w-[31%] lg:w-[23.5%]">
              {loading ? <ProductCardSkeleton /> : <ProductCard product={product} />}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default RelatedProduct;
