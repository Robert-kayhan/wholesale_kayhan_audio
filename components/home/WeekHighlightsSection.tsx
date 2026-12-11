"use client";

import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { getWeeklyHighlights } from "@/store/actions/home";
import { Container, PillTabs, ProductCard, ProductCardSkeleton, SectionHeader } from "./HomeUI";

type TabId = "android" | "linux" | "car_play";

const TABS: { id: TabId; label: string }[] = [
  { id: "android", label: "Android stereos" },
  { id: "linux", label: "Linux head units" },
  { id: "car_play", label: "CarPlay modules" },
];

const WeekHighlightsSection = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [data, setData] = useState<Record<string, { data?: any[] }> | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState<TabId>("android");

  useEffect(() => {
    dispatch(getWeeklyHighlights({}))
      .unwrap()
      .then((res: any) => (res?.success ? setData(res.data.result) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [dispatch]);

  const tabs = data ? TABS.filter((t) => (data[t.id]?.data?.length ?? 0) > 0) : TABS;
  if (failed || (data && tabs.length === 0)) return null;

  const current = tabs.find((t) => t.id === active) ? active : tabs[0].id;
  const products = data?.[current]?.data?.slice(0, 5) ?? [];

  return (
    <section className="py-12 sm:py-16" aria-labelledby="highlights-title">
      <Container>
        <SectionHeader eyebrow="This week" title="This week's highlights" description="Featured head units and modules for this week." />
        <div className="mb-6">
          <PillTabs label="Highlight categories" tabs={tabs} active={current} onChange={setActive} />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 lg:grid-rows-2">
          {data
            ? products.map((p, i) => (
                <ProductCard
                  key={`${current}-${p.id ?? i}`}
                  product={p}
                  featured={i === 0}
                  preload={i === 0}
                  className={i === 0 ? "col-span-2 lg:row-span-2" : ""}
                />
              ))
            : Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={i === 0 ? "col-span-2 lg:row-span-2" : ""}>
                  <ProductCardSkeleton featured={i === 0} />
                </div>
              ))}
        </div>
      </Container>
    </section>
  );
};

export default WeekHighlightsSection;
