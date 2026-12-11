"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Loader2, Search, X } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { detailCategory } from "@/store/actions/admin/category";
import { detailCarModel } from "@/store/actions/admin/carModel";

type MegaMenuProps = {
  setMegaMenu: React.Dispatch<React.SetStateAction<any>>;
  data: any[];
  getData: (row: any) => Promise<void>;
  megaMenuData: any;
  onClose: () => void;
};

/**
 * Drill-down menu: department -> make -> model (-> sub-model) -> year.
 * Each level loads from the API; a level with nothing below it opens the product list.
 */
const MegaMenu: React.FC<MegaMenuProps> = ({ setMegaMenu, data, getData, megaMenuData, onClose }) => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [search, setSearch] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const level: "make" | "model" | "year" = megaMenuData.department.show
    ? "make"
    : megaMenuData.category.show
      ? "model"
      : "year";

  const go = (url: string) => {
    router.push(url);
    onClose();
  };

  const runSearch = async (value: string) => {
    setSearch(value);
    if (level === "make") {
      await getData({ id: megaMenuData.dept?.id ?? megaMenuData.main.id, search: value });
    } else if (level === "model" && !megaMenuData?.parent_model) {
      await viewCategory({ id: megaMenuData.main.id, slug: megaMenuData.main.slug, name: megaMenuData.main.name, search: value });
    } else if (level === "model" && megaMenuData?.parent_model) {
      await viewModel({ id: megaMenuData.main.id, slug: megaMenuData.main.slug, search: value, parent_model: megaMenuData.parent_model });
    }
  };

  // Make -> its models (or straight to the make's products when it has none)
  const viewCategory = async (row: Record<string, any>) => {
    try {
      const res: any = await dispatch(detailCategory({ ...row, slug: row.slug })).unwrap();
      if (res.success && (row.search || res.data.result.car_models.length > 0)) {
        setMegaMenu((prev: any) => ({
          ...prev,
          department: { ...prev.department, show: false },
          category: { show: true, data: res.data.result.car_models },
          model: { ...prev.model, show: false },
          main: row.search ? prev.main : row,
          parent_model: undefined,
        }));
      } else {
        go(`/products/${row.slug}`);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // Model -> sub-models, else years, else the model's products
  const viewModel = async (row: Record<string, any>) => {
    try {
      const res: any = await dispatch(
        detailCategory({ ...row, model_id: row?.parent_model?.id, slug: row.slug })
      ).unwrap();
      if (!res.success) return;
      if (row.search || res.data.result.car_models.length > 0) {
        setMegaMenu((prev: any) => ({
          ...prev,
          department: { ...prev.department, show: false },
          category: { show: true, data: res.data.result.car_models },
          model: { ...prev.model, show: false },
          parent_model: row.parent_model,
        }));
        return;
      }
      const years: any = await dispatch(detailCarModel({ id: row?.parent_model?.id })).unwrap();
      if (years.success && years.data.result.length > 0) {
        setMegaMenu((prev: any) => ({
          ...prev,
          department: { ...prev.department, show: false },
          category: { ...prev.category, show: false },
          model: { data: years.data.result, show: true },
          parent_model: row.parent_model,
        }));
      } else {
        go(`/products/${megaMenuData.main.slug}/${row?.parent_model?.slug}`);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onPick = async (item: any) => {
    const key = `${item.id}-${item.slug}`;
    setBusyKey(key);
    setSearch("");
    try {
      if (level === "make") await viewCategory(item);
      else if (level === "model")
        await viewModel({ id: megaMenuData.main.id, slug: megaMenuData.main.slug, parent_model: item });
      else go(`/products/${megaMenuData.main.slug}/${megaMenuData?.parent_model?.slug}/${item.slug}`);
    } finally {
      setBusyKey(null);
    }
  };

  // "View all" for the current level
  const viewAll = () => {
    if (level === "make") {
      const slug = megaMenuData.dept?.slug ?? megaMenuData.main.slug;
      go(`/product/list?${new URLSearchParams({ category: slug }).toString()}`);
    } else if (level === "model" && !megaMenuData?.parent_model) {
      go(`/product/list?${new URLSearchParams({ company: megaMenuData.main.slug }).toString()}`);
    } else {
      go(`/products/${megaMenuData.main.slug}/${megaMenuData?.parent_model?.slug}`);
    }
  };

  const back = () => {
    setSearch("");
    if (level === "model" && megaMenuData?.parent_model) {
      // sub-models -> reload the make's models
      viewCategory({ id: megaMenuData.main.id, slug: megaMenuData.main.slug, name: megaMenuData.main.name });
    } else if (level === "model") {
      // back to the department's makes (they are still in department.data)
      setMegaMenu((prev: any) => ({
        ...prev,
        department: { ...prev.department, show: true },
        category: { ...prev.category, show: false },
        model: { ...prev.model, show: false },
        main: prev.dept ?? prev.main,
        parent_model: undefined,
      }));
    } else if (level === "year") {
      setMegaMenu((prev: any) => ({
        ...prev,
        category: { ...prev.category, show: true },
        model: { ...prev.model, show: false },
      }));
    }
  };

  const crumbs = [
    megaMenuData.dept?.name,
    level !== "make" ? megaMenuData.main?.name : null,
    level !== "make" ? megaMenuData.parent_model?.name : null,
  ].filter(Boolean) as string[];

  const current = crumbs[crumbs.length - 1] ?? "Products";
  const prompt = level === "make" ? "Choose a vehicle make" : level === "model" ? "Choose a model" : "Choose a year";
  const viewAllLabel = megaMenuData?.parent_model ? `View all for ${current}` : `View all ${current}`;

  return (
    <>
      {/* Dim the page below the menu (not the header) */}
      <div className="absolute inset-x-0 top-full h-screen bg-black/25" aria-hidden onClick={onClose} />

      <motion.div
        role="dialog"
        aria-label={`${current} menu`}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="absolute inset-x-0 top-full border-t border-kayhan-line bg-kayhan-cream shadow-2xl"
      >
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {/* Header row */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-kayhan-line pb-5">
            <div className="min-w-0">
              <nav aria-label="Menu path" className="flex flex-wrap items-center gap-1 text-[11px] font-bold uppercase tracking-[0.15em] text-kayhan-red/70">
                {crumbs.map((c, i) => (
                  <span key={`${c}-${i}`} className="flex items-center gap-1">
                    {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden />}
                    <span className={i === crumbs.length - 1 ? "text-kayhan-red" : ""}>{c}</span>
                  </span>
                ))}
              </nav>
              <div className="mt-1 flex items-center gap-3">
                {level !== "make" && (
                  <button
                    type="button"
                    onClick={back}
                    aria-label="Back"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-kayhan-ink ring-1 ring-kayhan-line hover:ring-kayhan-red/50"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h2 className="text-2xl font-extrabold tracking-tight text-kayhan-ink">{prompt}</h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {level !== "year" && (
                <label className="relative">
                  <span className="sr-only">Filter</span>
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => runSearch(e.target.value)}
                    placeholder={level === "make" ? "Filter makes" : "Filter models"}
                    className="h-10 w-56 rounded-full border border-kayhan-line bg-white pl-9 pr-3 text-sm text-kayhan-ink placeholder:text-gray-400 focus:border-kayhan-red focus:outline-none focus:ring-2 focus:ring-kayhan-red/20"
                  />
                </label>
              )}
              <button
                type="button"
                onClick={viewAll}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-kayhan-red px-4 text-sm font-semibold text-kayhan-red transition hover:bg-kayhan-red hover:text-white"
              >
                {viewAllLabel}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-white hover:text-kayhan-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Options */}
          <div className="max-h-[55vh] overflow-y-auto py-5">
            {data.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                {search ? `Nothing matches “${search}”.` : "Nothing listed here yet."}
              </p>
            ) : (
              <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                {data.map((item, index) => {
                  const key = `${item.id}-${item.slug}`;
                  return (
                    <li key={`${key}-${index}`}>
                      <button
                        type="button"
                        onClick={() => onPick(item)}
                        disabled={!!busyKey}
                        className="group flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-kayhan-ink transition hover:bg-white hover:shadow-sm disabled:cursor-wait"
                      >
                        <span className="truncate group-hover:text-kayhan-red">{item.name}</span>
                        {busyKey === key ? (
                          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-kayhan-red" aria-hidden />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-gray-300 group-hover:text-kayhan-red" aria-hidden />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-kayhan-line pt-4 text-sm text-gray-500">
            <span>Can&apos;t find your vehicle?</span>
            <Link href="/contact" onClick={onClose} className="font-semibold text-kayhan-red hover:underline">
              Contact our trade team
            </Link>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default MegaMenu;
