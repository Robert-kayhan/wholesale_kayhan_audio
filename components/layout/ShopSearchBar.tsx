import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  ChevronDownIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/solid";

import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { getProductForShop } from "@/store/actions/admin/product";
import { XIcon } from "lucide-react";
import { useSelector } from "react-redux";
import { useDebounce } from "use-debounce";

interface Product {
  slug: string;
  name: string;
  discount_price: number;
  images: string;
}

interface BarProps {
  departments: any[];
}

const categories = [
  "All",
  "Electronics",
  "Clothing",
  "Books",
  "Toys",
  "Health & Beauty",
  "Others",
];

const SearchBar: React.FC<BarProps> = ({ departments }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, user } = useSelector((state: RootState) => state.auth);
  const [apiHit, setApiHit] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState<string>("");
  const [products, setProducts] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<any>({
    id: "is_all",
    name: "All",
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  // Wait for typing to pause before hitting the API, and drop out-of-order responses.
  const [debouncedSearch] = useDebounce(search, 300);
  const latestRequestRef = useRef(0);

  const departmentPluse = useMemo(() => {
    return [{ id: "is_all", name: "All" }, ...departments];
  }, [departments]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const listProducts = async (input) => {
    const requestId = ++latestRequestRef.current;
    try {
      setApiHit(false);
      let limit = 40;
      const data = {};
      const product_ids: any[] = [];

      if (input && input.length > 3 && totalRecords > limit) {
        limit = totalRecords;
      }
      if (selectedCategory.id != "is_all") {
        (data as any).category = selectedCategory.slug;
      }

      (data as any).search = input;
      const res = await dispatch(
        getProductForShop({
          ...data,
          limit: limit,
          product_ids: [...product_ids],
        })
      ).unwrap();

      // A newer search started while this one was in flight; ignore stale results.
      if (requestId !== latestRequestRef.current) return;

      if (res.success) {
        console.log(res.data);
        setApiHit(true);
        const option = res.data.result.map((row) => ({
          value: row.id,
          label: row.name,
          ...row,
        }));
        console.log(res.data.result);

        setProducts(res.data.result);

        if (res.data.totalRecords > totalRecords) {
          setTotalRecords(res.data.totalRecords);
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    listProducts(debouncedSearch);
  }, [debouncedSearch]);

  const showResults = !!search;

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Retail-style pill: labelled segments + red search button */}
      <div className="flex h-[52px] w-full items-center rounded-full border border-kayhan-line bg-white pl-2 pr-1.5 shadow-sm transition focus-within:border-kayhan-red/60 focus-within:ring-2 focus-within:ring-kayhan-red/15 md:pl-5">
        {/* Department filter */}
        <button
          type="button"
          onClick={() => setShowDropdown((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={showDropdown}
          className="hidden h-full max-w-[180px] shrink-0 flex-col items-start justify-center border-r border-kayhan-line pr-4 text-left md:flex"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-kayhan-red">Department</span>
          <span className="flex w-full items-center gap-1 text-sm font-semibold text-kayhan-ink">
            <span className="truncate">{(selectedCategory as any).name}</span>
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-gray-400" />
          </span>
        </button>

        <label className="flex h-full min-w-0 flex-1 flex-col justify-center px-3 md:px-4">
          <span className="hidden text-[10px] font-bold uppercase tracking-[0.15em] text-kayhan-red md:block">Search</span>
          <input
            value={search}
            onChange={(e) => {
              if (user) setSearch(e.target.value);
            }}
            type="search"
            aria-label="Search products"
            className="w-full min-w-0 bg-transparent text-sm font-medium text-kayhan-ink placeholder:font-normal placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            placeholder="Product, vehicle or part number"
          />
        </label>

        {search && (
          <button type="button" aria-label="Clear search" onClick={() => setSearch("")} className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-kayhan-mist hover:text-kayhan-ink">
            <XIcon className="h-4 w-4" />
          </button>
        )}
        <span className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-kayhan-red px-3 text-sm font-semibold text-white md:px-5" aria-hidden>
          <MagnifyingGlassIcon className="h-4 w-4" />
          <span className="hidden md:inline">Search</span>
        </span>
      </div>

      {/* Department options */}
      {showDropdown && (
        <div role="listbox" className="absolute left-3 top-full z-[60] mt-2 max-h-80 min-w-[220px] overflow-auto rounded-2xl border border-kayhan-line bg-white py-2 shadow-xl">
          {departmentPluse.map((category, index) => {
            const selected = (selectedCategory as any).id === category.id;
            return (
              <button
                type="button"
                role="option"
                aria-selected={selected}
                key={category.id ?? index}
                onClick={() => {
                  setSelectedCategory(category);
                  setShowDropdown(false);
                }}
                className={`block w-full px-4 py-2 text-left text-sm ${selected ? "bg-[#FDF1F0] font-semibold text-kayhan-red" : "text-kayhan-ink hover:bg-kayhan-cream"}`}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Results */}
      {showResults && (
        <div className="absolute left-0 right-0 top-full z-[900] mt-2 max-h-[70dvh] overflow-auto rounded-2xl border border-kayhan-line bg-white py-2 shadow-2xl">
          {!apiHit ? (
            <p className="px-4 py-6 text-center text-sm text-gray-500">Searching…</p>
          ) : products.length > 0 ? (
            products.map((product, index) => {
              const img = product?.images?.[0]?.image;
              const src = img ? (img.includes("http") ? img : process.env.NEXT_PUBLIC_S3_IMG_URL + img) : null;
              const price = Number(product.wholesale_price) > 0
                ? new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(Number(product.wholesale_price))
                : null;
              return (
                <Link
                  key={product.id ?? index}
                  href={`/product/${product.slug}`}
                  onClick={() => setSearch("")}
                  className="flex items-center gap-3 px-4 py-2.5 text-kayhan-ink transition hover:bg-kayhan-mist"
                >
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-kayhan-mist">
                    {src && <Image fill sizes="48px" alt="" src={src} className="object-contain mix-blend-multiply" />}
                  </span>
                  <span className="line-clamp-2 flex-1 text-sm font-medium">{product.name}</span>
                  {price && <span className="shrink-0 text-sm font-bold">{price}</span>}
                </Link>
              );
            })
          ) : (
            <p className="px-4 py-6 text-center text-sm text-gray-500">No products match “{search}”.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
