"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { ImageOff } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { getAccessoriesProduct } from "@/store/actions/home";
import { Container, SectionHeader, TextLink, productImage } from "./HomeUI";

// API keys -> card titles. "category" groups link to /products?category=, others to /products/<slug>.
// Note: the API's "batteries" key returns the Accessories department (18), not Car Batteries (16).
// That is intended: car batteries are not sold on the wholesale site.
const GROUPS = [
  { key: "acessories", title: "Accessories", type: "category" },
  { key: "batteries", title: "Accessories", type: "category" },
  { key: "wiring_harness", title: "ISO wiring harnesses", type: "sub-category" },
  { key: "frames_and_fascia", title: "Frames & fascias", type: "sub-category" },
] as const;

// Tidy display names by category slug (the API's own names use apostrophes like "Frame's & Fascia's").
const NAME_BY_SLUG: Record<string, string> = {
  accessories: "Accessories",
  "wiring-harness-iso": "ISO wiring harnesses",
  "frames-fascias": "Frames & fascias",
};

const Accessories = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [data, setData] = useState<Record<string, { data?: any[]; detail?: any }> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    dispatch(getAccessoriesProduct({}))
      .unwrap()
      .then((res: any) => (res?.success ? setData(res.data.result) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [dispatch]);

  // Hide groups with no products (an empty card looks broken) and repeats of the same category.
  const seen = new Set<string>();
  const groups = data
    ? GROUPS.filter((g) => {
        const group = data[g.key];
        if (!group?.data?.length) return false;
        const slug = group.detail?.slug ?? g.key;
        if (seen.has(slug)) return false;
        seen.add(slug);
        return true;
      })
    : GROUPS;
  if (failed || (data && groups.length === 0)) return null;

  return (
    <section className="py-12 sm:py-16" aria-labelledby="accessories-title">
      <Container>
        <SectionHeader eyebrow="Fitting essentials" title="Everything for the install" description="Harnesses, fascias and accessories to finish the job." />

        <div className={`grid gap-5 sm:grid-cols-2 ${groups.length >= 4 ? "xl:grid-cols-4" : groups.length === 3 ? "xl:grid-cols-3" : ""}`}>
          {groups.map(({ key, title, type }) => {
            const group = data?.[key];
            if (!group) {
              return <div key={key} className="h-80 animate-pulse rounded-2xl bg-white ring-1 ring-kayhan-line" aria-hidden />;
            }
            const slug = group.detail?.slug;
            // Title from the category actually returned (the API's "batteries" group currently returns Accessories).
            const heading = (slug && NAME_BY_SLUG[slug]) || group.detail?.name || title;
            const href = slug ? (type === "category" ? `/products?category=${slug}` : `/products/${slug}`) : null;
            return (
              <div key={key} className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-kayhan-line">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-kayhan-ink">{heading}</h3>
                  {href && <TextLink href={href}>View all</TextLink>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {group.data!.slice(0, 4).map((item: any, i: number) => {
                    const src = productImage(item);
                    return (
                      <Link
                        key={item.id ?? i}
                        href={`/product/${item.slug}`}
                        className="group rounded-xl bg-kayhan-cream p-2 ring-1 ring-kayhan-line/60 transition hover:ring-kayhan-red/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-kayhan-red"
                      >
                        <div className="relative aspect-square">
                          {src ? (
                            <Image
                              src={src}
                              alt={item.name}
                              fill
                              sizes="(min-width: 1280px) 12vw, (min-width: 640px) 22vw, 45vw"
                              className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <ImageOff className="h-6 w-6 text-gray-300" aria-hidden />
                            </div>
                          )}
                        </div>
                        <p className="mt-2 line-clamp-2 min-h-[2rem] px-1 text-xs font-medium leading-4 text-kayhan-ink">{item.name}</p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default Accessories;
