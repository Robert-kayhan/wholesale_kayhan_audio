"use client";

import React from "react";
import dynamic from "next/dynamic";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const aud = (v: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(v || 0);

/** Purchases over time for the trade account dashboard. */
const ChartComponent = ({ saleData }: { saleData?: { dates?: string[]; sales?: number[] } }) => {
  const options: any = {
    chart: { id: "purchases", toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "inherit" },
    colors: ["#D7261E"],
    stroke: { curve: "smooth", width: 3 },
    markers: { size: 4, strokeWidth: 0, hover: { size: 6 } },
    grid: { borderColor: "#E7DED2", strokeDashArray: 4 },
    dataLabels: { enabled: false },
    xaxis: {
      categories: saleData?.dates ?? [],
      labels: { style: { colors: "#6B7280" } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { labels: { formatter: aud, style: { colors: "#6B7280" } } },
    tooltip: { y: { formatter: aud } },
  };

  const series = [{ name: "Purchases", data: saleData?.sales ?? [] }];

  return (
    <div className="w-full">
      <Chart options={options} series={series} type="line" width="100%" height={300} />
    </div>
  );
};

export default ChartComponent;
