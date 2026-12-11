"use client";

import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { ClipboardList, Home, LayoutGrid, ShoppingCart, UserRound } from "lucide-react";

interface Props {
  departments?: any[];
  /** Opens the "All departments" drawer. */
  onOpenMenu?: () => void;
}

const MobileBottomNavigation: React.FC<Props> = ({ onOpenMenu }) => {
  const pathname = usePathname();
  const { cartCount } = useSelector((state: any) => state.cart);

  const item = (active: boolean) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition ${
      active ? "text-kayhan-red" : "text-gray-600 hover:text-kayhan-ink"
    }`;

  return (
    <nav
      aria-label="Shortcuts"
      className="fixed inset-x-0 bottom-0 z-[1900] border-t border-kayhan-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch">
        <Link href="/" className={item(pathname === "/")}>
          <Home className="h-5 w-5" aria-hidden /> Home
        </Link>
        <button type="button" onClick={onOpenMenu} className={item(false)}>
          <LayoutGrid className="h-5 w-5" aria-hidden /> Departments
        </button>
        <Link href="/shopping-cart" className={item(pathname.startsWith("/shopping-cart"))}>
          <span className="relative">
            <ShoppingCart className="h-5 w-5" aria-hidden />
            {Number(cartCount) > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-kayhan-red px-1 text-[9px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </span>
          Cart
        </Link>
        <Link href="/wholesale/orders" className={item(pathname.startsWith("/wholesale/orders"))}>
          <ClipboardList className="h-5 w-5" aria-hidden /> Orders
        </Link>
        <Link href="/wholesale/dashboard" className={item(pathname.startsWith("/wholesale/dashboard"))}>
          <UserRound className="h-5 w-5" aria-hidden /> Account
        </Link>
      </div>
    </nav>
  );
};

export default MobileBottomNavigation;
