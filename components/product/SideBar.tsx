"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Search, X } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { getDepartment } from "@/store/actions/admin/department";
import { DEPARTMENT_VIEW } from "@/app/constants";

interface SideBarProps {
  /** Mobile drawer state (controlled by the list page). */
  showSideBar: boolean;
  setShowSideBar: (value: boolean) => void;
  list: (page: number, params: URLSearchParams, search?: string) => void;
  /** Lets the page show the department's real name in its heading. */
  onDepartments?: (departments: any[]) => void;
}

const SideBar: React.FC<SideBarProps> = ({ showSideBar, setShowSideBar, list, onDepartments }) => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [departments, setDepartments] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const selected = searchParams.get("category");

  useEffect(() => {
    dispatch(getDepartment({ is_view: DEPARTMENT_VIEW.YES, wholesale: 1 } as any))
      .unwrap()
      .then((res: any) => {
        const items = res?.data?.result ?? [];
        setDepartments(items);
        onDepartments?.(items);
      })
      .catch((error) => console.error("Error fetching departments:", error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const pick = (slug: string | null) => {
    const params = new URLSearchParams();
    if (slug && slug !== selected) params.set("category", slug);
    router.push(params.toString() ? `${pathname}?${params}` : pathname);
    setShowSideBar(false);
  };

  const clearAll = () => {
    setSearchTerm("");
    router.push("/products");
    setShowSideBar(false);
  };

  const content = (
    <div className="space-y-6">
      <div>
        <label htmlFor="list-search" className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
          Search in results
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
          <input
            id="list-search"
            type="search"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              list(1, searchParams, e.target.value);
            }}
            placeholder="Product name or vehicle"
            className="h-10 w-full rounded-lg border border-kayhan-line pl-9 pr-3 text-sm text-kayhan-ink placeholder:text-gray-400 focus:border-kayhan-red focus:outline-none focus:ring-2 focus:ring-kayhan-red/20"
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">Department</p>
        <ul className="space-y-0.5">
          {[{ id: "all", slug: null, name: "All departments" }, ...departments].map((d) => {
            const active = d.slug === null ? !selected : selected === d.slug;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => (d.slug === null ? pick(null) : pick(d.slug))}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                    active ? "bg-kayhan-ink font-semibold text-white" : "text-kayhan-ink hover:bg-kayhan-mist"
                  }`}
                >
                  {d.name}
                  {active && <Check className="h-4 w-4" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <button type="button" onClick={clearAll} className="text-sm font-semibold text-kayhan-red hover:underline">
        Clear all filters
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block">
        <div className="sticky top-4 rounded-2xl bg-white p-5 ring-1 ring-kayhan-line">{content}</div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {showSideBar && (
          <>
            <motion.div
              className="fixed inset-0 z-[1950] bg-black/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSideBar(false)}
            />
            <motion.div
              role="dialog"
              aria-label="Filters"
              className="fixed inset-y-0 right-0 z-[2000] flex w-[86vw] max-w-sm flex-col bg-white shadow-2xl lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <div className="flex items-center justify-between border-b border-kayhan-line px-5 py-4">
                <h2 className="text-lg font-semibold text-kayhan-ink">Filters</h2>
                <button
                  type="button"
                  onClick={() => setShowSideBar(false)}
                  aria-label="Close filters"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-kayhan-mist"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{content}</div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default SideBar;
