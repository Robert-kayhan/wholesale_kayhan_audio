"use client";

import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { getProductForShop } from "@/store/actions/admin/product";
import RelatedProduct from "./RelatedProduct";

const CLUSTER_SLUG = "digital-instrument-cluster";

/** Home page row of digital instrument clusters (same data source as the retail site's section). */
const DigitalClusterSection = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dispatch(getProductForShop({ page: 1, limit: 12, category: CLUSTER_SLUG } as any))
      .unwrap()
      .then((res: any) => {
        if (res?.success) setProducts(res.data?.result ?? []);
      })
      .catch(() => {
        /* hidden when it can't load */
      })
      .finally(() => setLoading(false));
  }, [dispatch]);

  return (
    <RelatedProduct
      eyebrow="Digital clusters"
      title="Digital instrument clusters"
      description="Factory-style digital dashboards for Mercedes-Benz, BMW, Porsche and more."
      data={products}
      loading={loading}
      viewAll={{ href: `/product/list?category=${CLUSTER_SLUG}`, label: "View all clusters" }}
      className="bg-white"
    />
  );
};

export default DigitalClusterSection;
