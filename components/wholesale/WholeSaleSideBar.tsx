"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { ClipboardList, LayoutDashboard, LogOut, MapPin, UserRound } from "lucide-react";
import { logoutUser } from "@/store/actions/auth";
import { AppDispatch, RootState } from "@/store/store";

const MENU = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/wholesale/dashboard" },
  { label: "Orders", icon: ClipboardList, href: "/wholesale/orders" },
  { label: "Addresses", icon: MapPin, href: "/wholesale/addresses" },
  { label: "Account details", icon: UserRound, href: "/wholesale/details" },
];

const WholeSaleSidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const initials =
    (user?.name ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "K";

  const logoutHandler = async () => {
    const response = await dispatch(logoutUser());
    const res = response.payload as { status: boolean; message: string };
    if (res?.status) router.push("/login");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-kayhan-line p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-kayhan-ink text-sm font-bold text-white">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-kayhan-ink">{user?.name || "Trade account"}</p>
          <p className="truncate text-xs text-gray-500">{user?.email}</p>
        </div>
      </div>

      <nav aria-label="Account" className="flex-1 space-y-1 p-3">
        {MENU.map(({ label, icon: Icon, href }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                active ? "bg-kayhan-ink font-semibold text-white" : "text-kayhan-ink hover:bg-kayhan-mist"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-kayhan-line p-3">
        <button
          type="button"
          onClick={logoutHandler}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Sign out
        </button>
      </div>
    </div>
  );
};

export default WholeSaleSidebar;
