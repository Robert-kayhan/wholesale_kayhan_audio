"use client";

// Shared building blocks for the home page (and product lists that reuse them).
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ImageOff } from "lucide-react";

/** Product image URL: absolute links are used as-is, S3 keys get the bucket prefix. */
export const productImage = (product: any): string | null => {
  const img = product?.images?.[0]?.image;
  if (!img) return null;
  return img.includes("http") ? img : `${process.env.NEXT_PUBLIC_S3_IMG_URL}${img}`;
};

const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });

export const formatAud = (n: number) => aud.format(n);

/** Trade price, or null when there isn't one (0, missing, or hidden by the API). */
export const tradePrice = (product: any): string | null => {
  const n = Number(product?.wholesale_price);
  return Number.isFinite(n) && n > 0 ? aud.format(n) : null;
};

/**
 * Trade vs retail numbers for a product. Retail is what the public pays on the retail
 * site: the sale price when there is one, otherwise the regular price (RRP).
 * Fields are null when the API doesn't provide them.
 */
export const priceBreakdown = (product: any) => {
  const num = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const trade = num(product?.wholesale_price);
  const retail = num(product?.discount_price) ?? num(product?.regular_price);
  const profit = trade !== null && retail !== null && retail > trade ? Math.round((retail - trade) * 100) / 100 : null;
  const margin = profit !== null && retail ? Math.round((profit / retail) * 100) : null;
  return { trade, retail, profit, margin };
};

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <div className={`mb-8 flex flex-col gap-4 ${centered ? "items-center text-center" : "border-b border-kayhan-line pb-6 sm:flex-row sm:items-end sm:justify-between"}`}>
      <div className={centered ? "max-w-2xl" : "max-w-3xl"}>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-red">{eyebrow}</p>
        )}
        <h2 className="mt-2 text-[28px] font-extrabold leading-tight tracking-tight text-kayhan-ink sm:text-4xl">{title}</h2>
        {description && <p className="mt-2 text-base text-gray-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-kayhan-red px-4 py-2 text-sm font-semibold text-kayhan-red transition hover:bg-kayhan-red hover:text-white"
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

export function PillTabs<T extends string | number>({
  tabs,
  active,
  onChange,
  label,
}: {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {tabs.map((t) => {
        const selected = t.id === active;
        return (
          <button
            key={String(t.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              selected
                ? "bg-kayhan-red text-white shadow-sm"
                : "bg-white text-kayhan-ink ring-1 ring-kayhan-line hover:ring-kayhan-red/40"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/** One product tile. The whole card is a single link (no nested anchors). */
export function ProductCard({
  product,
  featured = false,
  preload = false,
  className = "",
}: {
  product: any;
  featured?: boolean;
  preload?: boolean;
  className?: string;
}) {
  const src = productImage(product);
  const { trade, retail, profit } = priceBreakdown(product);
  const outOfStock = product?.in_stock !== undefined && Number(product.in_stock) <= 0;

  return (
    <Link
      href={`/product/${product?.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-kayhan-line transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-kayhan-red/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-kayhan-red ${className}`}
    >
      <div className={`relative flex items-center justify-center bg-white ${featured ? "aspect-[4/3] lg:aspect-auto lg:flex-1" : "aspect-square"}`}>
        {src ? (
          <Image
            src={src}
            alt={product?.name ?? "Product"}
            fill
            sizes={featured ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"}
            preload={preload}
            className="object-contain p-4 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <ImageOff className="h-8 w-8 text-gray-300" aria-hidden />
        )}
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
            Out of stock
          </span>
        )}
      </div>
      <div className={`flex flex-col gap-2 ${featured ? "p-6" : "p-4"}`}>
        <p className={`font-semibold text-kayhan-ink ${featured ? "line-clamp-2 text-lg sm:text-xl" : "line-clamp-2 text-sm sm:text-[15px]"}`}>
          {product?.name}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          {trade !== null ? (
            <div className="min-w-0 text-sm">
              <span className="block text-[11px] uppercase tracking-wide text-gray-500">Trade price</span>
              <span className={`font-bold text-kayhan-ink ${featured ? "text-xl" : "text-base"}`}>{formatAud(trade)}</span>
              {retail !== null && (
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                  <span>RRP {formatAud(retail)}</span>
                  {profit !== null && (
                    <span className="rounded bg-[#FDF1F0] px-1.5 py-0.5 font-semibold text-kayhan-red">
                      Profit {formatAud(profit)}
                    </span>
                  )}
                </span>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">View for pricing</p>
          )}
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-kayhan-red text-white transition group-hover:bg-kayhan-red-dark">
            <ArrowRight className="h-4 w-4" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton({ featured = false }: { featured?: boolean }) {
  return (
    <div className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-kayhan-line" aria-hidden>
      <div className={`bg-gray-100 ${featured ? "aspect-[4/3] lg:aspect-auto lg:flex-1" : "aspect-square"}`} />
      <div className="space-y-2 p-4">
        <div className="h-4 w-4/5 rounded bg-gray-100" />
        <div className="h-4 w-1/2 rounded bg-gray-100" />
        <div className="h-6 w-1/3 rounded bg-gray-100" />
      </div>
    </div>
  );
}
