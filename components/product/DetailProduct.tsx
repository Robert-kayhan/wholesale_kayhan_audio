"use client";

import Description from "@/components/product/Description";
import dynamic from "next/dynamic";
import { GiShoppingCart } from "react-icons/gi";
const TabComponent = dynamic(
  () => import("@/components/globals/TabComponent"),
  { ssr: false }
);
const Demmovideo = dynamic(() => import("@/components/product/DemmoVideo"), {
  ssr: false,
});
const RelatedProduct = dynamic(() => import("../home/RelatedProduct"), {
  ssr: false,
});
const ReviewForm = dynamic(() => import("@/components/product/ReviewForm"), {
  ssr: false,
});
const SpecificationsComponent = dynamic(
  () => import("@/components/product/Specifications"),
  { ssr: false }
);

import { useDebouncedCallback } from "use-debounce"; // Install: npm install use-debounce

import React, { useState, useRef, useEffect, useMemo, Suspense } from "react";
import { ChevronDownIcon, HeartIcon } from "@heroicons/react/24/outline";

const FacebookIcon = dynamic(() =>
  import("react-share").then((mod) => mod.FacebookIcon)
);
const TwitterIcon = dynamic(() =>
  import("react-share").then((mod) => mod.TwitterIcon)
);
const WhatsappIcon = dynamic(() =>
  import("react-share").then((mod) => mod.WhatsappIcon)
);

import { ClipboardIcon } from "@heroicons/react/24/outline";
import ImageGallery from "./ImageGallary";
import Link from "next/link";
import { formatAud, priceBreakdown } from "@/components/home/HomeUI";
import AddOn from "./AddOn";
import ImageGalleryMobile from "./ImageGallaryMobile";
import { ChevronUpIcon, Share2 } from "lucide-react";
import { useParams } from "next/navigation";
import { ProductForShop } from "@/store/actions/admin/product";
import { useDispatch } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { ProductDetailSkeleton } from "./ProductDetailSkeleton";
import Variations from "./Variation";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { addToCart } from "@/store/actions/cart";
import { IN_STOCK } from "@/app/constants";
import { useRouter } from "next/navigation";

const Detail = () => {
  const { slug } = useParams();
  const { cartCount } = useSelector((state: any) => state.cart);

  const router = useRouter();
  const { loading, user } = useSelector((state: RootState) => state.auth);

  const [extras, setExtras] = useState([]);
  const [errors, setErrors] = useState({});
  const [variationData, setVariationData] = useState([]);
  const [relatedProduct, setRelatedProduct] = useState([]);
  const [product, setProduct] = useState({
    addOns: {
      battery: [
        { id: 1, name: "Extra Battery", price: 10 },
        { id: 2, name: "Battery Pack", price: 20 },
      ],
      accessories: [
        { id: 3, name: "Screen Protector", price: 5 },
        { id: 4, name: "Phone Case", price: 8 },
      ],
      warranty: [{ id: 5, name: "Warranty Extension", price: 15 }],
    },
  });
  const [apiHit, setApiHit] = useState(false);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [isLinkCopied, setIsLinkCopied] = useState<boolean>(false);

  const [addOns, setAddOns] = useState<any[]>([]);
  const [variation, setVariation] = useState([]);
  const [addToData, setAddToData] = useState({
    product_id: (product as any).id,
    quantity: 1,
  });

  const dispatch = useDispatch<AppDispatch>();

  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setIsLinkCopied(true);
      setTimeout(() => setIsLinkCopied(false), 2000);
    });
  };

  const [isSharePopupOpen, setIsSharePopupOpen] = useState(false);
  console.log(product);
  const list = useDebouncedCallback(async () => {
    try {
      const res = await dispatch(ProductForShop({ slug })).unwrap();
      if (res.success) {
        setProduct((res.data as any).result);
        setApiHit(true);
        setExtras((res.data as any).extras);
        setVariationData((res.data as any).variation);
        setRelatedProduct((res.data as any).relatedProduct);
      }
    } catch (error: any) {
      // 404: deleted, or not marked "Show in wholesale"
      setUnavailable(error?.message && error.message !== "An error occurred" ? error.message : "This product isn't available.");
    }
  }, 200); // 200ms debounce

  const increaseQuantity = () => {
    setAddToData((prevData) => {
      return {
        ...prevData,
        product_id: (product as any).id,
        quantity: prevData.quantity + 1,
      };
    });
  };
  const decreaseQuantity = () => {
    if (addToData.quantity > 1) {
      setAddToData((prevData) => {
        return {
          ...prevData,
          product_id: (product as any).id,
          quantity: prevData.quantity - 1,
        };
      });
    }
  };
  function findMissingRequiredVariations() {
    const variationIds = new Set(variation.map((v) => (v as any).id));

    return variationData
      .filter(
        (v) => (v as any).is_required === 1 && !variationIds.has((v as any).id)
      )
      .reduce((acc, v) => {
        acc[(v as any).id] = (v as any).name + " is required";
        return acc;
      }, {} as Record<string, string>);
  }

  const handleCart = async (buyNow: boolean) => {
    if (!(product as any).wholesale_price) {
      toast.error("Please contact to support for this product");
      return ;
    }

    if (variationData.length > 0) {
      console.log("variationData", variationData);
      console.log("variation", variation);
      const error = findMissingRequiredVariations();
      if (error && Object.keys(error).length > 0) {
        setErrors(error);
        toast.error("Please select required variations");
        return;
      }
    }
    console.log(product , "this is product")
    const apiResponse = await dispatch(
      addToCart({
        user_id: user?.id,
        cartCount: cartCount,
        stock_quantity: (product as any).quantity,
        ...product,
        ...addToData,
        addOns: addOns,
        variations: variation,
        wholesale_price : (product as any)?.wholesale_price
      })
    );

    if (buyNow && apiResponse.payload.success) {
      router.push(`/checkout`);
    }
  };
  const tabDataa = tableData(product);
  // console.log(product.name)
  useEffect(() => {
    if (slug) list();
  }, [slug, dispatch]);

  const p: any = product;
  const inStock = p.in_stock == IN_STOCK;
  const price =
    Number(p.wholesale_price) > 0
      ? new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(Number(p.wholesale_price))
      : null;
  const manualUrl = p.user_manual
    ? String(p.user_manual).includes("http")
      ? p.user_manual
      : `${process.env.NEXT_PUBLIC_S3_IMG_URL}${p.user_manual}`
    : null;
  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const pb = priceBreakdown(p);

  return apiHit ? (
    <div className="bg-kayhan-mist">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-xs text-gray-500">
          <Link href="/" className="hover:text-kayhan-ink">Home</Link>
          <span aria-hidden>›</span>
          <Link href="/products" className="hover:text-kayhan-ink">Products</Link>
          <span aria-hidden>›</span>
          <span className="line-clamp-1 font-semibold text-kayhan-ink">{p.name}</span>
        </nav>
      <div className="rounded-2xl bg-white p-4 ring-1 ring-kayhan-line sm:p-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
        <div>
          <ImageGallery product={product} handleCart={handleCart} images={p.images} />
          {p.images.length > 0 && <ImageGalleryMobile images={p.images} />}
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {!inStock && (
                <span className="rounded-full bg-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-700">Out of stock</span>
              )}
              {p.sku && <span className="text-xs text-gray-500">SKU: <span className="font-medium text-kayhan-ink">{p.sku}</span></span>}
            </div>
            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-kayhan-ink sm:text-3xl">{p.name}</h1>
          </div>

          <div className="rounded-xl bg-kayhan-mist p-4">
            {price ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Trade price</p>
                  <p className="mt-0.5 text-3xl font-bold text-kayhan-ink">{price}</p>
                </div>
                {pb.retail !== null && (
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500">Retail (RRP)</p>
                    <p className="mt-1.5 text-xl font-semibold text-gray-700">{formatAud(pb.retail)}</p>
                  </div>
                )}
                {pb.profit !== null && (
                  <div className="col-span-2 rounded-lg bg-white px-3 py-2 ring-1 ring-kayhan-line sm:col-span-1">
                    <p className="text-xs uppercase tracking-wide text-gray-500">Your profit</p>
                    <p className="mt-0.5 text-xl font-bold text-kayhan-ink">
                      {formatAud(pb.profit)}
                      {pb.margin !== null && <span className="ml-1.5 text-sm font-medium text-gray-500">({pb.margin}%)</span>}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-1 text-sm text-gray-600">
                Pricing on request.{" "}
                <a href="mailto:sales@kayhanaudio.com.au" className="font-semibold text-kayhan-red hover:underline">Contact our trade team</a>
              </p>
            )}
          </div>

          {variationData.length > 0 && (
            <Variations errors={errors} setVariation={setVariation} variation={variation} variationData={variationData} />
          )}
          {extras?.length > 0 && <AddOn setAddOns={setAddOns} addOns={addOns} extras={extras} />}

          {inStock ? (
            <div className="flex flex-wrap items-stretch gap-3">
              <div className="flex h-12 items-center rounded-lg border border-kayhan-line bg-white" role="group" aria-label="Quantity">
                <button type="button" onClick={decreaseQuantity} aria-label="Decrease quantity" className="flex h-full w-11 items-center justify-center text-xl text-kayhan-ink hover:bg-kayhan-mist disabled:opacity-40" disabled={addToData?.quantity <= 1}>
                  &#8722;
                </button>
                <span className="w-10 text-center text-lg font-semibold text-kayhan-ink" aria-live="polite">{addToData?.quantity}</span>
                <button type="button" onClick={increaseQuantity} aria-label="Increase quantity" className="flex h-full w-11 items-center justify-center text-xl text-kayhan-ink hover:bg-kayhan-mist">
                  &#43;
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleCart(false)}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-kayhan-ink px-6 font-semibold text-white transition hover:bg-black sm:flex-none"
              >
                <GiShoppingCart className="text-lg" aria-hidden /> Add to cart
              </button>
              <button
                type="button"
                onClick={() => handleCart(true)}
                className="flex h-12 flex-1 items-center justify-center rounded-lg bg-kayhan-red px-6 font-semibold text-white transition hover:bg-kayhan-red-dark sm:flex-none"
              >
                Buy now
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-kayhan-line p-4 text-sm text-gray-700">
              This item is currently out of stock.{" "}
              <a href="mailto:sales@kayhanaudio.com.au" className="font-semibold text-kayhan-red hover:underline">Ask about availability</a>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-kayhan-line pt-5 text-sm">
            {manualUrl && (
              <a href={manualUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-kayhan-ink hover:text-kayhan-red">
                <ClipboardIcon className="h-4 w-4" aria-hidden /> User manual
              </a>
            )}
            <button type="button" onClick={() => setIsSharePopupOpen(true)} className="inline-flex items-center gap-2 font-medium text-kayhan-ink hover:text-kayhan-red">
              <Share2 className="h-4 w-4" aria-hidden /> Share
            </button>
          </div>
        </div>
      </div>

      {isSharePopupOpen && (
        <div className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/50 p-4" onClick={() => setIsSharePopupOpen(false)}>
          <div role="dialog" aria-label="Share this product" className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setIsSharePopupOpen(false)} aria-label="Close" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-kayhan-mist">
              ✕
            </button>
            <h3 className="text-lg font-semibold text-kayhan-ink">Share this product</h3>
            <div className="mt-5 flex items-center gap-3">
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">
                <FacebookIcon size={40} round />
              </a>
              <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(p.name ?? "")}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
                <TwitterIcon size={40} round />
              </a>
              <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${p.name ?? ""} ${pageUrl}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">
                <WhatsappIcon size={40} round />
              </a>
            </div>
            <button type="button" onClick={copyLinkToClipboard} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-kayhan-line text-sm font-semibold text-kayhan-ink hover:bg-kayhan-mist">
              <ClipboardIcon className="h-4 w-4" aria-hidden />
              {isLinkCopied ? "Link copied" : "Copy link"}
            </button>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        <div className="mt-12 border-t border-kayhan-line pt-8">
          <TabComponent no_title={true} tabs={tabDataa} />
        </div>
      </Suspense>
      </div>
      </div>
      <RelatedProduct eyebrow="You may also need" title="Related products" data={relatedProduct} />
    </div>
  ) : unavailable ? (
    <div className="bg-kayhan-mist px-4 py-16">
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center ring-1 ring-kayhan-line">
        <p className="text-xl font-bold text-kayhan-ink">Product not available</p>
        <p className="mt-2 text-sm text-gray-600">{unavailable}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-11 items-center rounded-lg bg-kayhan-red px-5 text-sm font-semibold text-white hover:bg-kayhan-red-dark">Back to shop</Link>
          <a href="mailto:sales@kayhanaudio.com.au" className="inline-flex h-11 items-center rounded-lg px-5 text-sm font-semibold text-kayhan-ink ring-1 ring-kayhan-line hover:bg-kayhan-cream">Ask our trade team</a>
        </div>
      </div>
    </div>
  ) : (
    <ProductDetailSkeleton />
  );
};

export default Detail;

const tableData = (product) => {
  return [
    {
      id: 5,
      label: "Descriptions",
      content: <Description description={product.description} />,
    },
    {
      id: 4,
      label: "Specifications",
      content: (
        <SpecificationsComponent Specification={product?.specification} />
      ),
    },

    {
      id: 3,
      label: "Demo video",
      content: (
        <Demmovideo
          demovideo={product?.demo_video}
          installationVideo={product?.installation_video}
        />
      ),
    },
    {
      id: 2,
      label: "Review",
      content: <ReviewForm />,
    },
  ];
};
