import React from "react";
import Image from "next/image";

interface InfoCardProps {
  title: string;
  icon: any;
  value?: any;  // Optional since not all cards might have an image
}

const InfoDashboardCard: React.FC<InfoCardProps> = ({ title, icon, value }) => (
  <div className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-kayhan-line">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-kayhan-mist text-xl text-kayhan-red">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-sm text-gray-600">{title}</p>
      <p className="truncate text-2xl font-bold text-kayhan-ink">{value}</p>
    </div>
  </div>
);

export default InfoDashboardCard;
