"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronRight, ClipboardList, LayoutDashboard, LifeBuoy, Loader2, ShoppingCart, X } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { getCategories } from "@/store/actions/admin/category";

interface MenuBarDetailProps {
  selectedItem: any[];
  toggleDrawer: (open: boolean) => void;
  setDetailsOpen: (open: boolean) => void;
}

const ACCOUNT_LINKS = [
  { href: "/wholesale/orders", label: "My orders", icon: ClipboardList },
  { href: "/shopping-cart", label: "Cart", icon: ShoppingCart },
  { href: "/wholesale/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customer-services", label: "Help", icon: LifeBuoy },
];

/** Slide-out "All departments" drawer: departments -> makes -> product list. */
const MenuBarDetail: React.FC<MenuBarDetailProps> = ({ selectedItem = [], toggleDrawer }) => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [currentDepartment, setCurrentDepartment] = useState<any | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = (url: string) => {
    toggleDrawer(false);
    router.push(url);
  };

  const fetchCategories = async (department: any) => {
    setLoading(true);
    setError(null);
    setCurrentDepartment(department);
    setCategories([]);
    try {
      const res = await dispatch(getCategories({ department_id: department.id })).unwrap();
      if (res.success) {
        const list = res.data.result ?? [];
        // A department without makes goes straight to its products (same as the desktop menu).
        if (list.length === 0) return go(`/products/?${new URLSearchParams({ category: department.slug })}`);
        setCategories(list);
      } else {
        setError("We couldn't load this department. Please try again.");
      }
    } catch {
      setError("We couldn't load this department. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const back = () => {
    setCurrentDepartment(null);
    setCategories([]);
    setError(null);
  };

  const row =
    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left text-[15px] text-kayhan-ink transition hover:bg-kayhan-mist";

  return (
    <div className="flex h-dvh w-full flex-col bg-white" role="dialog" aria-label="All departments">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-kayhan-line px-4 py-3">
        {currentDepartment ? (
          <button type="button" onClick={back} className="flex items-center gap-2 rounded-lg px-1 py-1 text-sm font-semibold text-kayhan-ink hover:text-kayhan-red">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All departments
          </button>
        ) : (
          <Image src="/logo.webp" alt="Kayhan Audio" width={120} height={75} className="h-auto w-[72px]" />
        )}
        <button
          type="button"
          onClick={() => toggleDrawer(false)}
          aria-label="Close menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-kayhan-mist hover:text-kayhan-ink"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        <AnimatePresence mode="wait" initial={false}>
          {currentDepartment ? (
            <motion.div key="makes" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.15 }}>
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-[0.15em] text-kayhan-red">{currentDepartment.name}</p>
              <button
                type="button"
                onClick={() => go(`/product/list?${new URLSearchParams({ category: currentDepartment.slug })}`)}
                className="mb-2 flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-[15px] font-semibold text-kayhan-ink hover:bg-kayhan-mist"
              >
                View all {currentDepartment.name}
                <ArrowRight className="h-4 w-4 text-kayhan-red" aria-hidden />
              </button>
              <p className="px-3 pb-1 pt-2 text-xs text-gray-500">Shop by vehicle make</p>
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-kayhan-red" aria-label="Loading" />
                </div>
              ) : error ? (
                <p className="px-3 py-4 text-sm text-red-600">{error}</p>
              ) : (
                <ul>
                  {categories.map((category) => (
                    <li key={category.id}>
                      <button type="button" className={row} onClick={() => go(`/products/${category.slug}`)}>
                        {category.name}
                        <ChevronRight className="h-4 w-4 text-gray-300" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          ) : (
            <motion.div key="departments" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.15 }}>
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">Departments</p>
              <ul>
                {selectedItem.map((item) => (
                  <li key={item.id}>
                    <button type="button" className={row} onClick={() => fetchCategories(item)}>
                      {item.name}
                      <ChevronRight className="h-4 w-4 text-gray-300" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!currentDepartment && (
        <div className="border-t border-kayhan-line p-3">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">Your account</p>
          <div className="grid grid-cols-2 gap-1">
            {ACCOUNT_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => toggleDrawer(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-kayhan-ink hover:bg-kayhan-mist"
              >
                <Icon className="h-4 w-4 text-gray-500" aria-hidden /> {label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuBarDetail;
