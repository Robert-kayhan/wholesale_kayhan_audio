"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { DEPARTMENT_VIEW } from "@/app/constants";
import { getCategories } from "@/store/actions/admin/category";
import MegaMenu from "./MegaMenu";

interface HeaderProps {
  data: any[];
  setOpen?: (open: boolean) => void;
}

export const CLOSED_MENU = {
  main: {},
  dept: null as any,
  department: { show: false, data: [] as any[] },
  category: { show: false, data: [] as any[] },
  model: { show: false, data: [] as any[] },
};

const ShopMenuHeader: React.FC<HeaderProps> = ({ setOpen, data }) => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const menuRef = useRef<HTMLDivElement>(null);
  const [megaMenu, setMegaMenu] = useState<{ [key: string]: any }>(CLOSED_MENU);
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const close = useCallback(() => setMegaMenu(CLOSED_MENU), []);
  const isOpen = megaMenu.department.show || megaMenu.category.show || megaMenu.model.show;

  // Department -> its makes. Departments without makes go straight to their product list.
  const listCategories = async (row: any) => {
    if (!row.search) setLoadingId(row.id);
    try {
      const res = await dispatch(getCategories({ department_id: row.id, ...row })).unwrap();
      if (res.success) {
        if (row.search || res?.data?.result.length > 0) {
          setMegaMenu((prev) => ({
            ...prev,
            department: { show: true, data: res?.data?.result ?? [] },
            category: { show: false, data: [] },
            model: { show: false, data: [] },
            main: row,
            // keep the department for the breadcrumb (search calls only pass id + search)
            dept: row.search ? prev.dept : row,
            parent_model: undefined,
          }));
        } else {
          router.push(`/products/?${new URLSearchParams({ category: row.slug }).toString()}`);
          close();
        }
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoadingId(null);
    }
  };

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [close]);

  const visible = data.filter((dept) => dept.is_view === DEPARTMENT_VIEW.YES);

  return (
    <div ref={menuRef} className="relative z-40 hidden border-y border-kayhan-line bg-kayhan-mist lg:block">
      <div className="hide-scrollbar flex items-center gap-1 overflow-x-auto px-4 lg:px-8">
        <button
          type="button"
          onClick={() => setOpen?.(true)}
          className="my-2 mr-3 flex shrink-0 items-center gap-2 rounded-full bg-kayhan-red px-4 py-2 text-[13px] font-bold uppercase tracking-wide text-white transition hover:bg-kayhan-red-dark"
        >
          <Menu className="h-4 w-4" aria-hidden />
          All departments
        </button>

        {visible.map((dept, index) => {
          const active = isOpen && megaMenu.dept?.id === dept.id;
          return (
            <button
              type="button"
              key={`${dept.slug}-${index}`}
              aria-expanded={active}
              onClick={() => (active ? close() : listCategories({ id: dept.id, slug: dept.slug, name: dept.name }))}
              className={`relative flex shrink-0 items-center gap-1 whitespace-nowrap px-3 py-4 text-[13px] font-bold uppercase tracking-wide transition ${
                active ? "text-kayhan-red" : "text-kayhan-ink hover:text-kayhan-red"
              }`}
            >
              {dept.name}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${active ? "rotate-180" : ""} ${loadingId === dept.id ? "animate-pulse" : ""}`}
                aria-hidden
              />
              <span className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-kayhan-red transition-opacity ${active ? "opacity-100" : "opacity-0"}`} />
            </button>
          );
        })}
      </div>

      {isOpen && (
        <MegaMenu
          setMegaMenu={setMegaMenu}
          data={
            megaMenu.department.show
              ? megaMenu.department.data
              : megaMenu.category.show
                ? megaMenu.category.data
                : megaMenu.model.data
          }
          megaMenuData={megaMenu}
          getData={listCategories}
          onClose={close}
        />
      )}
    </div>
  );
};

export default ShopMenuHeader;
