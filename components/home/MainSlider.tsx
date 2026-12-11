"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

const SLIDES = [
  {
    image: "/v6Banner.png",
    eyebrow: "Head units",
    title: "Kayhan Version 6 head units",
    description: "Power, performance and a factory-fit finish.",
    href: "/product/list?category=satnav-stereo",
  },
  {
    image: "/images/Amp-banner.png",
    eyebrow: "Amplifiers",
    title: "Boost the sound with Kayhan amplifiers",
    description: "Powerful, clear and immersive audio.",
    href: "/product/list?company=amplifier",
  },
  {
    image: "/images/Speaker-Banner.png",
    eyebrow: "Speakers",
    title: "Crystal-clear sound, every beat",
    description: "Upgrade your customers' audio with premium speakers.",
    href: "/product/list?company=subwoofer",
  },
];

const MainSlider: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  return (
    <div className="home-hero relative overflow-hidden rounded-2xl bg-kayhan-ink">
      <Swiper
        modules={[Pagination, Autoplay, A11y]}
        slidesPerView={1}
        pagination={{ clickable: true }}
        autoplay={{ delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true }}
        loop
        speed={800}
        onSlideChange={(swiper) => setActiveSlide(swiper.realIndex)}
      >
        {SLIDES.map((slide, index) => (
          <SwiperSlide key={slide.image}>
            <div className="relative h-[260px] w-full sm:h-[380px] lg:h-[460px]">
              <Image
                preload={index === 0}
                quality={100}
                fill
                sizes="(min-width: 1280px) 1216px, 100vw"
                src={slide.image}
                alt=""
                className="object-cover"
              />
              {/* Readability gradient behind the text */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" aria-hidden />

              <motion.div
                key={`${index}-${activeSlide === index}`}
                className="absolute inset-0 flex max-w-xl flex-col items-start justify-center gap-3 p-6 text-white sm:p-10 lg:p-14"
                initial={{ opacity: 0, y: 12 }}
                animate={activeSlide === index ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.5 }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 sm:text-xs">
                  {slide.eyebrow}
                </p>
                <h2 className="text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">{slide.title}</h2>
                <p className="text-sm text-white/85 sm:text-lg">{slide.description}</p>
                <Link
                  href={slide.href}
                  className="mt-2 inline-flex items-center gap-2 rounded-lg bg-kayhan-red px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-kayhan-red-dark sm:px-5 sm:py-3 sm:text-base"
                >
                  Shop now
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </motion.div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <style jsx global>{`
        .home-hero .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: #fff;
          opacity: 0.5;
          transition: all 0.2s;
        }
        .home-hero .swiper-pagination-bullet-active {
          width: 24px;
          border-radius: 9999px;
          opacity: 1;
          background: #D7261E;
        }
      `}</style>
    </div>
  );
};

export default MainSlider;
