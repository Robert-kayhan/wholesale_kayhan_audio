"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { ArrowRight, ImageOff } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { getAudioProduct } from "@/store/actions/home";
import { Container, SectionHeader, productImage } from "./HomeUI";

// API keys -> labels. Each key holds one featured product plus its category.
const GROUPS = [
  { key: "speakers", label: "Speakers" },
  { key: "subBoofers", label: "Subwoofers" },
  { key: "amplifier", label: "Amplifiers" },
  { key: "subBooferBox", label: "Subwoofer boxes" },
];

const AudioEqupments = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [data, setData] = useState<Record<string, { data?: any; detail?: any }> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    dispatch(getAudioProduct({}))
      .unwrap()
      .then((res: any) => (res?.success ? setData(res.data.result) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [dispatch]);

  const groups = data ? GROUPS.filter((g) => data[g.key]?.data) : GROUPS;
  if (failed || (data && groups.length === 0)) return null;

  return (
    <section className="py-12 sm:py-16" aria-labelledby="audio-title">
      <Container>
        <SectionHeader eyebrow="Audio equipment" title="Upgrade the sound" description="Speakers, subwoofers and amplifiers from the Kayhan Audio range." />

        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {groups.map(({ key, label }, i) => {
            const group = data?.[key];
            if (!group) {
              return <div key={key} className="aspect-[3/4] animate-pulse rounded-2xl bg-white ring-1 ring-kayhan-line" aria-hidden />;
            }
            const product = group.data;
            const src = productImage(product);
            const categoryHref = group.detail?.slug ? `/products/${group.detail.slug}` : `/product/${product.slug}`;
            return (
              <Link
                key={key}
                href={categoryHref}
                className="group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-kayhan-line transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-kayhan-red"
              >
                <div className="relative aspect-square bg-white">
                  {src ? (
                    <Image
                      src={src}
                      alt={product.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      preload={i < 2}
                      className="object-contain p-6 mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageOff className="h-8 w-8 text-gray-300" aria-hidden />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1 p-4 sm:p-5">
                  <p className="text-lg font-bold text-kayhan-ink">{label}</p>
                  <p className="line-clamp-1 text-sm text-gray-500">Featured: {product.name}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-kayhan-red">
                    Shop {label.toLowerCase()}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default AudioEqupments;
