"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { getProductForShop } from "@/store/actions/admin/product";
import Pagination from "@/components/globals/Pagination";
import SideBar from "@/components/product/SideBar";
import ContactSupport from "@/components/home/ContactSupport";
import { Container, ProductCard, ProductCardSkeleton } from "@/components/home/HomeUI";

interface Product {
  id: string;
  [key: string]: any;
}

const PAGE_SIZE = 20;

/** "bmw" -> "BMW", "3-series" -> "3 Series", "digital-instrument-cluster" -> "Digital Instrument Cluster" */
const prettify = (slug?: string | null) =>
  (slug ?? "")
    .split("-")
    .filter(Boolean)
    .map((w) => (w.length <= 3 && /[a-z]/i.test(w) && !/^(and|for|the|of)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");

const ListCards = () => {
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams();
  const params = useParams();

  const paramList = (params?.slug as string[]) || [];
  const company = paramList[0] || "";
  const model = paramList[1] || "";
  const year = paramList[2] || "";

  const [searchTerm] = useState<string>("");
  const [apiHit, setApiHit] = useState(false);
  const [tableData, setTableData] = useState<Product[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPage, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [showPagination, setShowPagination] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);

  const category = searchParams.get("category") || searchParams.get("company");

  const list = async (page: number, sp: URLSearchParams, search?: string) => {
    try {
      setApiHit(false);
      setCurrentPage(page);
      const data: Record<string, any> = {
        page,
        company: company || sp.get("company") || "",
        model,
        year,
        category: sp.get("category"),
        search: search ?? searchTerm,
        limit: PAGE_SIZE,
        type: "wholesale",
      };
      const res: any = await dispatch(getProductForShop(data as any)).unwrap();
      if (res.success) {
        setTableData(res.data.result);
        setTotalRecords(res.data.totalRecords);
        setTotalPages(res.data.totalPage);
        setShowPagination(res.data.showPagination);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setTableData([]);
    } finally {
      setApiHit(true);
    }
  };

  useEffect(() => {
    list(1, searchParams);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Heading + breadcrumb from the URL (department name from the API when we have it)
  const deptName = departments.find((d) => d.slug === searchParams.get("category"))?.name;
  const crumbs = [
    deptName || prettify(searchParams.get("category")),
    prettify(company || searchParams.get("company")),
    prettify(model),
    prettify(year),
  ].filter(Boolean);
  const title = crumbs.length ? crumbs.join(" ") : "All products";

  return (
    <div className="bg-kayhan-mist pb-6">
      <Container className="py-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-gray-500">
          <Link href="/" className="hover:text-kayhan-ink">Home</Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <Link href="/products" className="hover:text-kayhan-ink">Products</Link>
          {crumbs.map((c, i) => (
            <span key={`${c}-${i}`} className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3" aria-hidden />
              <span className={i === crumbs.length - 1 ? "font-semibold text-kayhan-ink" : ""}>{c}</span>
            </span>
          ))}
        </nav>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-kayhan-ink sm:text-3xl">{title}</h1>
            <p className="mt-1 text-sm text-gray-600">
              {apiHit ? `${totalRecords.toLocaleString("en-AU")} product${totalRecords === 1 ? "" : "s"}` : "Loading products…"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-kayhan-ink ring-1 ring-kayhan-line hover:bg-gray-50 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[250px_1fr]">
          <SideBar list={list} showSideBar={showFilters} setShowSideBar={setShowFilters} onDepartments={setDepartments} />

          <div>
            {!apiHit || tableData.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                  {apiHit
                    ? tableData.map((product) => <ProductCard key={product.id} product={product} />)
                    : Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
                </div>
                {apiHit && totalPage > 1 && (
                  <div className="mt-8 rounded-2xl bg-white px-4 pb-4 ring-1 ring-kayhan-line">
                    <Pagination
                      totalRecords={totalRecords}
                      totalPages={totalPage}
                      currentPage={currentPage}
                      setCurrentPage={(page: number) => {
                        list(page, searchParams);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      limit={PAGE_SIZE}
                      showPagination={showPagination}
                      tableDataLength={tableData.length}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-kayhan-line">
                  <p className="text-lg font-semibold text-kayhan-ink">No products found</p>
                  <p className="mt-1 text-sm text-gray-600">Try another department or vehicle, or ask our team below.</p>
                </div>
                <ContactSupport containerClass="stacked" />
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default ListCards;
