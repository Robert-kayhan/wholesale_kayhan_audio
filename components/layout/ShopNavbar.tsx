"use client";
import Image from "next/image";
import Link from "next/link";
import { useSelector } from "react-redux";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import SearchBar from "./ShopSearchBar";

interface NavBarProps {
  open?: boolean;
  setOpen?: (open: boolean) => void;
  departments: any[];
}

const ShopNavBar: React.FC<NavBarProps> = ({ open, setOpen, departments }) => {
  const { user } = useSelector((state: any) => state.auth);
  const { cartCount } = useSelector((state: any) => state.cart);
  const [searchOpen, setSearchOpen] = useState(false);
  const firstName = user?.name?.trim().split(/\s+/)[0];

  return (
    <div className="w-full">
      {/* Utility bar */}
      <div className="hidden bg-kayhan-ink text-xs text-kayhan-silver md:block">
        <div className="flex items-center justify-between px-4 py-2 lg:px-8">
          <p>
            <span className="font-semibold text-white">Kayhan Audio Wholesale</span>
            <span className="mx-2 text-white/20">|</span>
            Trade pricing for approved partners
          </p>
          <div className="flex items-center gap-5">
            <a href="mailto:sales@kayhanaudio.com.au" className="inline-flex items-center gap-1.5 hover:text-white">
              <Mail className="h-3.5 w-3.5" aria-hidden /> sales@kayhanaudio.com.au
            </a>
            <Link href="/about" className="hover:text-white">About us</Link>
            <Link href="/customer-services" className="hover:text-white">Help</Link>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="bg-kayhan-mist">
        <nav className="flex items-center justify-between gap-4 px-4 py-3 lg:px-8 lg:py-4" aria-label="Main">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Kayhan Audio wholesale home">
            <Image src="/logo.webp" alt="Kayhan Audio" width={120} height={75} preload className="h-auto w-[72px] md:w-[92px]" />
            <span className="hidden border-l border-kayhan-line pl-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 xl:inline">
              Wholesale
            </span>
          </Link>

          <div className="mx-4 hidden max-w-2xl flex-1 md:flex">
            <SearchBar departments={departments} />
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-kayhan-ink hover:bg-white md:hidden"
              aria-label={searchOpen ? "Close search" : "Search products"}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href="/shopping-cart"
              className="relative flex h-10 items-center gap-2 rounded-lg px-2.5 text-kayhan-ink hover:bg-white"
              aria-label={`Cart, ${cartCount ?? 0} item${cartCount === 1 ? "" : "s"}`}
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="hidden text-sm font-medium lg:inline">Cart</span>
              {Number(cartCount) > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-kayhan-red px-1 text-[10px] font-bold text-white lg:static lg:ml-0.5">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              href="/wholesale/dashboard"
              className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-kayhan-ink hover:bg-white"
              aria-label="Your account"
            >
              <UserRound className="h-5 w-5" />
              <span className="hidden text-left leading-tight lg:block">
                <span className="block text-[11px] text-gray-500">{firstName ? `Hi, ${firstName}` : "Hello"}</span>
                <span className="block text-sm font-medium">Account</span>
              </span>
            </Link>

            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-kayhan-ink hover:bg-white lg:hidden"
              aria-label="Open menu"
              onClick={() => setOpen?.(!open)}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>

        {/* Mobile search */}
        <motion.div
          initial={false}
          animate={{ height: searchOpen ? "auto" : 0, opacity: searchOpen ? 1 : 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className={searchOpen ? "md:hidden" : "overflow-hidden md:hidden"}
        >
          <div className="px-4 pb-3">
            <SearchBar departments={departments} />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ShopNavBar;
