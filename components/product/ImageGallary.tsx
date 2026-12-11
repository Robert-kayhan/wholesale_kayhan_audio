"use client";
import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { ChevronDownIcon, HeartIcon } from "@heroicons/react/24/outline";
import { ChevronUpIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import toast from "react-hot-toast";

const ImageGallery = ({ images, handleCart,product }: { images: any[], handleCart: any ,product:any}) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [showUpButton, setShowUpButton] = useState(false);
  const [showDownButton, setShowDownButton] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Optimized scroll function
  const scrollVertically = useCallback((direction: "up" | "down") => {
    if (scrollContainerRef.current) {
      requestAnimationFrame(() => {
        scrollContainerRef.current?.scrollBy({
          top: direction === "down" ? 380 : -380,
          behavior: "smooth",
        });
      });
    }
  }, []);

  // Check scroll buttons visibility
  const checkScrollButtonsVisibility = useCallback(() => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } =
        scrollContainerRef.current;
      setShowUpButton(scrollTop > 0);
      setShowDownButton(scrollTop + clientHeight < scrollHeight);
    }
  }, []);

  useEffect(() => {
    checkScrollButtonsVisibility();
    const currentRef = scrollContainerRef.current;
    if (currentRef) {
      currentRef.addEventListener("scroll", checkScrollButtonsVisibility);
    }
    return () => {
      currentRef?.removeEventListener("scroll", checkScrollButtonsVisibility);
    };
  }, [checkScrollButtonsVisibility]);

  const downloadUserManual = () => {
    if (!product?.user_manual) {
      toast.error("User manual not available.");
      return;
    }
  
    const userManualUrl = `${process.env.NEXT_PUBLIC_S3_IMG_URL}${product.user_manual}`;
  
    console.log("Downloading user manual from:", userManualUrl);
  
    // Open in a new tab to avoid overriding the current page
    const newTab = window.open(userManualUrl, "_blank");
  
    if (!newTab) {
      // If popup blocking prevents new tab, fallback to direct download
      const link = document.createElement("a");
      link.href = userManualUrl;
      link.setAttribute("download", product.user_manual);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  
  

  return (
    <div className="sticky top-4 hidden gap-3 md:flex">
      <div className="flex flex-col items-center space-y-4">
        {showUpButton && (
          <button
            onClick={() => scrollVertically("up")}
            className="bg-white text-black flex justify-center border w-[100px] h-12 items-center  top-0 z-40"
          >
            <ChevronUpIcon className="h-6 text-black" />
          </button>
        )}
        <div
          ref={scrollContainerRef}
          className="w-full hide-scrollbar relative disable-scroll block space-y-1"
          style={{ height: "400px" }}
        >

          {images.map((image, index) => (
            <Image
              key={index}
              height={100}
              width={100}
              loading="lazy"
              src={
                image.image.includes("http")
                  ? image.image
                  : process.env.NEXT_PUBLIC_S3_IMG_URL + image.image
              }
              alt={`Thumbnail ${index + 1}`}
              className={`cursor-pointer w-22 h-20 transition-all duration-300 rounded-md border-2 ${selectedImage === index ? "border-kayhan-red" : "border-kayhan-line"
                }`}
              onMouseEnter={() => setSelectedImage(index)}
            />
          ))}


          {showDownButton && (
            <button
              onClick={() => scrollVertically("down")}
              className="bg-white mx-auto text-black flex justify-center border w-[100px] h-12 items-center sticky bottom-0 z-10"
            >
              <ChevronDownIcon className="h-6 text-black" />
            </button>
          )}
        </div>

      </div>
      <div className="flex w-full flex-col items-center rounded-xl bg-white p-4 ring-1 ring-kayhan-line">
        <Image
          height={1000}
          width={1000}
          preload
          src={
            images[selectedImage]?.image.includes("http")
              ? images[selectedImage]?.image
              : process.env.NEXT_PUBLIC_S3_IMG_URL +
              images[selectedImage]?.image
          }
          alt="Main Product"
          className="h-[300px] w-full object-contain mix-blend-multiply lg:h-[440px]"
        />
      </div>
    </div>
  );
};

export default ImageGallery;
