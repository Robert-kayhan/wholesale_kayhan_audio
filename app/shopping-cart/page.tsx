"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Gift, ImageOff, Loader2, ShieldCheck, ShoppingCart, Trash2, Truck } from "lucide-react";
import { calculatePrice, calculateSubTotal, deleteCart, localCartData, myCart } from "@/store/actions/cart";
import { AppDispatch } from "@/store/store";
import { USER_ROLE, IS_MULTY_PRICE } from "../constants";
import { formatAud, productImage } from "@/components/home/HomeUI";

interface CartItem {
  id: number;
  slug: string;
  images: any[];
  is_free: number;
  name: string;
  sku?: string;
  discount_price: number;
  regular_price: number;
  wholesale_price: number;
  quantity: number;
  cartID: string;
  variations: any[];
}

/** Retail value of a cart line: retail unit price (sale price, else RRP) plus retail option prices. */
const lineRetail = (row: CartItem): number | null => {
  const unit = Number(row.discount_price) > 0 ? Number(row.discount_price) : Number(row.regular_price);
  if (!(unit > 0) || row.is_free == 1) return null;
  const options = (row.variations ?? []).reduce(
    (sum: number, v: any) =>
      sum +
      (v.is_quantity_based == IS_MULTY_PRICE ? row.quantity : 1) *
        (v.options ?? []).reduce((s: number, o: any) => s + (Number(o.price) || 0), 0),
    0
  );
  return unit * row.quantity + options;
};

const Page: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { cartCount } = useSelector((state: any) => state.cart);
  const { loading, user } = useSelector((state: any) => state.auth);

  const [data, setData] = useState<any>({ result: [] });
  const [apiHit, setApiHit] = useState(false);
  const [confirm, setConfirm] = useState<CartItem | null>(null);
  const [removingId, setRemovingId] = useState<string | number | null>(null);

  const getMyCarts = async () => {
    try {
      if (user && !loading) {
        if (user.role != USER_ROLE.admin) {
          const apiResponse = await dispatch(myCart({}));
          setData(apiResponse.payload ?? { result: [] });
        }
      } else {
        setData(localCartData());
      }
    } catch (error) {
      console.error("Error fetching cart data", error);
    } finally {
      setApiHit(true);
    }
  };

  useEffect(() => {
    getMyCarts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading]);

  const remove = async (item: CartItem) => {
    setConfirm(null);
    setRemovingId(item.cartID ?? item.id);
    try {
      await dispatch(deleteCart({ ...item, id: item.id, cartCount }));
      await getMyCarts();
    } catch (error) {
      console.error("Error deleting cart item", error);
    } finally {
      setRemovingId(null);
    }
  };

  const items: CartItem[] = data?.result ?? [];
  const units = items.reduce((n, r) => n + (Number(r.quantity) || 0), 0);
  const subtotal = calculateSubTotal(items);
  const retailTotal = items.reduce((sum, r) => sum + (lineRetail(r) ?? calculatePrice(r)), 0);
  const profitTotal = Math.max(0, Math.round((retailTotal - subtotal) * 100) / 100);
  const hasRetail = items.some((r) => lineRetail(r) !== null);

  return (
    <div className="bg-kayhan-mist">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-kayhan-ink sm:text-3xl">Your cart</h1>
            <p className="mt-1 text-sm text-gray-600">
              {apiHit ? `${items.length} line${items.length === 1 ? "" : "s"} · ${units} unit${units === 1 ? "" : "s"}` : "Loading your cart…"}
            </p>
          </div>
          {items.length > 0 && (
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-kayhan-ink">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Continue shopping
            </Link>
          )}
        </div>

        {!apiHit ? (
          <div className="mt-8 space-y-3" aria-hidden>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-white ring-1 ring-kayhan-line" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-kayhan-line">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-kayhan-mist text-kayhan-red">
              <ShoppingCart className="h-6 w-6" aria-hidden />
            </span>
            <p className="mt-4 text-lg font-semibold text-kayhan-ink">Your cart is empty</p>
            <p className="mt-1 text-sm text-gray-600">Browse the range and add products at your trade price.</p>
            <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-lg bg-kayhan-red px-6 text-sm font-semibold text-white hover:bg-kayhan-red-dark">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* Lines */}
            <ul className="space-y-3">
              {items.map((row, i) => {
                const src = productImage(row);
                const free = row.is_free == 1;
                const lineTrade = calculatePrice(row);
                const retail = lineRetail(row);
                const profit = retail !== null && retail > lineTrade ? retail - lineTrade : null;
                const unitTrade = Number(row.wholesale_price) || 0;
                const removing = removingId === (row.cartID ?? row.id);
                const href = row.slug ? `/product/${row.slug}` : null;
                const Wrap = ({ className, children }: { className: string; children: React.ReactNode }) =>
                  href ? <Link href={href} className={className}>{children}</Link> : <span className={className}>{children}</span>;
                return (
                  <li
                    key={row.cartID ?? `${row.id}-${i}`}
                    className={`flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-kayhan-line transition sm:p-5 ${removing ? "opacity-50" : ""}`}
                  >
                    <Wrap className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-kayhan-line sm:h-28 sm:w-28">
                      {src ? (
                        <Image src={src} alt={row.name} fill sizes="112px" className="object-contain p-2 mix-blend-multiply" />
                      ) : (
                        <span className="flex h-full items-center justify-center"><ImageOff className="h-6 w-6 text-gray-300" aria-hidden /></span>
                      )}
                    </Wrap>

                    <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between">
                      <div className="min-w-0">
                        {free && (
                          <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-kayhan-red/10 px-2 py-0.5 text-[11px] font-semibold text-kayhan-red">
                            <Gift className="h-3 w-3" aria-hidden /> Free gift
                          </span>
                        )}
                        <Wrap className={`line-clamp-2 font-semibold text-kayhan-ink ${href ? "hover:text-kayhan-red" : ""}`}>{row.name}</Wrap>
                        {row.sku && <p className="mt-0.5 text-xs text-gray-500">SKU: {row.sku}</p>}

                        {row.variations?.length > 0 && (
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {row.variations.map((v: any, vi: number) => (
                              <li key={vi} className="rounded-md bg-kayhan-mist px-2 py-1 text-xs text-gray-700">
                                <span className="font-medium text-kayhan-ink">{v.name}:</span> {(v.options ?? []).map((o: any) => o.name).join(", ")}
                              </li>
                            ))}
                          </ul>
                        )}

                        <p className="mt-2 text-sm text-gray-600">
                          {free ? "Free" : `${formatAud(unitTrade)} each`} <span className="text-gray-400">·</span> Qty {row.quantity}
                        </p>
                      </div>

                      <div className="flex items-end justify-between gap-4 sm:flex-col sm:items-end sm:justify-between">
                        <div className="sm:text-right">
                          <p className="text-lg font-bold text-kayhan-ink">{free ? formatAud(0) : formatAud(lineTrade)}</p>
                          {retail !== null && (
                            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-gray-500 sm:justify-end">
                              <span className="whitespace-nowrap">RRP {formatAud(retail)}</span>
                              {profit !== null && (
                                <span className="whitespace-nowrap rounded bg-kayhan-mist px-1.5 py-0.5 font-semibold text-kayhan-ink">Profit {formatAud(profit)}</span>
                              )}
                            </p>
                          )}
                        </div>
                        {!free && (
                          <button
                            type="button"
                            onClick={() => setConfirm(row)}
                            disabled={removing}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-gray-500 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-wait"
                            aria-label={`Remove ${row.name}`}
                          >
                            {removing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Summary */}
            <aside className="h-fit space-y-4 lg:sticky lg:top-4">
              <div className="rounded-2xl bg-white p-6 ring-1 ring-kayhan-line">
                <h2 className="text-lg font-semibold text-kayhan-ink">Order summary</h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <dt>Subtotal (trade, {units} unit{units === 1 ? "" : "s"})</dt>
                    <dd className="font-medium text-kayhan-ink">{formatAud(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <dt>Shipping</dt>
                    <dd>Calculated at checkout</dd>
                  </div>
                </dl>
                <div className="mt-5 flex items-baseline justify-between border-t border-kayhan-line pt-5">
                  <span className="font-semibold text-kayhan-ink">Total</span>
                  <span className="text-2xl font-bold text-kayhan-ink">{formatAud(subtotal)}</span>
                </div>

                {hasRetail && profitTotal > 0 && (
                  <div className="mt-5 rounded-xl bg-kayhan-mist p-4 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Retail value (RRP)</span>
                      <span>{formatAud(retailTotal)}</span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="font-semibold text-kayhan-ink">Your profit on this order</span>
                      <span className="text-lg font-bold text-kayhan-ink">{formatAud(profitTotal)}</span>
                    </div>
                  </div>
                )}

                <Link
                  href="/checkout"
                  className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-kayhan-red font-semibold text-white transition hover:bg-kayhan-red-dark"
                >
                  Proceed to checkout
                </Link>
              </div>

              <ul className="space-y-2 rounded-2xl bg-white p-5 text-sm text-gray-600 ring-1 ring-kayhan-line">
                <li className="flex items-center gap-3">
                  <Truck className="h-4 w-4 shrink-0 text-kayhan-red" aria-hidden /> Standard delivery or local pickup at checkout
                </li>
                <li className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-kayhan-red" aria-hidden /> Questions?{" "}
                  <a href="mailto:sales@kayhanaudio.com.au" className="font-medium text-kayhan-ink hover:underline">sales@kayhanaudio.com.au</a>
                </li>
              </ul>
            </aside>
          </div>
        )}
      </div>

      {/* Remove confirmation */}
      {confirm && (
        <div className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirm(null)}>
          <div
            role="alertdialog"
            aria-labelledby="remove-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="remove-title" className="text-lg font-semibold text-kayhan-ink">Remove this item?</h2>
            <p className="mt-2 line-clamp-2 text-sm text-gray-600">{confirm.name}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setConfirm(null)} className="h-10 rounded-lg px-4 text-sm font-medium text-kayhan-ink ring-1 ring-kayhan-line hover:bg-kayhan-mist">
                Keep it
              </button>
              <button type="button" onClick={() => remove(confirm)} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;
