"use client";

import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { getRecomentProduct } from "@/store/actions/home";
import RelatedProduct from "./RelatedProduct";

const Recomended = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dispatch(getRecomentProduct({}))
      .unwrap()
      .then((res: any) => {
        if (res?.success) setData(res.data.result ?? []);
      })
      .catch(() => {
        /* section is hidden when it can't load */
      })
      .finally(() => setLoading(false));
  }, [dispatch]);

  return (
    <RelatedProduct
      eyebrow="Recommended"
      title="Recommended for your store"
      description="SatNav head units for popular Australian vehicles."
      data={data}
      loading={loading}
    />
  );
};

export default Recomended;
