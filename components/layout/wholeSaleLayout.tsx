"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { ArrowLeft, Menu, ShoppingCart, X } from "lucide-react";
import WholeSaleSidebar from "@/components/wholesale/WholeSaleSideBar";
import { RootState } from "@/store/store";
import { USER_ROLE } from "@/app/constants";
import Loader from "../globals/Loader";

/** Layout for /wholesale/* account pages: slim header + account sidebar. */
const WholeSaleLayout = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { loading, user } = useSelector((state: RootState) => state.auth);
  const { cartCount } = useSelector((state: any) => state.cart);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user?.role !== USER_ROLE.wholesale)) {
      router.push("/login");
    }
  }, [user, loading, router, pathname]);

  if (loading) return <Loader />;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-kayhan-mist text-kayhan-ink">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-kayhan-line bg-kayhan-mist">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-kayhan-mist md:hidden"
              aria-label="Open account menu"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-3" aria-label="Kayhan Audio wholesale home">
              <Image src="/logo.webp" alt="Kayhan Audio" width={120} height={75} className="h-auto w-[68px]" />
              <span className="hidden border-l border-kayhan-line pl-3 text-sm font-semibold sm:inline">My account</span>
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/" className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-kayhan-mist sm:inline-flex">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Back to shop
            </Link>
            <Link href="/shopping-cart" className="relative flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-kayhan-mist">
              <ShoppingCart className="h-5 w-5" aria-hidden />
              <span className="hidden sm:inline">Cart</span>
              {Number(cartCount) > 0 && (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-kayhan-red px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-24 overflow-hidden rounded-2xl bg-white ring-1 ring-kayhan-line">
            <WholeSaleSidebar />
          </div>
        </aside>

        {/* Mobile drawer */}
        {isSidebarOpen && (
          <>
            <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setIsSidebarOpen(false)} aria-hidden />
            <aside className="fixed inset-y-0 left-0 z-50 flex w-[80vw] max-w-xs flex-col bg-white shadow-2xl md:hidden" role="dialog" aria-label="Account menu">
              <div className="flex items-center justify-end border-b border-kayhan-line p-2">
                <button type="button" onClick={() => setIsSidebarOpen(false)} aria-label="Close menu" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-kayhan-mist">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1">
                <WholeSaleSidebar onNavigate={() => setIsSidebarOpen(false)} />
              </div>
            </aside>
          </>
        )}

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
};

export default WholeSaleLayout;
