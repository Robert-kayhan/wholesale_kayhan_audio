"use client";
import Link from "next/link";
import React from "react";
import Image from "next/image";
import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { Mail } from "lucide-react";

interface LinkItem {
  name: string;
  link: string;
}

const COMPANY_LINKS: LinkItem[] = [
  { name: "About us", link: "/about" },
  { name: "Contact us", link: "/contact" },
  { name: "Customer services", link: "/customer-services" },
];

const ACCOUNT_LINKS: LinkItem[] = [
  { name: "My orders", link: "/wholesale/orders" },
  { name: "Dashboard", link: "/wholesale/dashboard" },
  { name: "Addresses", link: "/wholesale/addresses" },
  { name: "Account details", link: "/wholesale/details" },
];

const POLICY_LINKS: LinkItem[] = [
  { name: "Terms & conditions", link: "/term-condtion" },
  { name: "Privacy policy", link: "/privacy-policy" },
  { name: "Return policy", link: "/return-policy" },
  { name: "Shipping & delivery", link: "/shipping-policy" },
  { name: "Cancellation & refunds", link: "/cancellation-refunds" },
  { name: "Report an issue", link: "/report-issue" },
  { name: "Request a product", link: "/request-a-product" },
];

const SOCIAL = [
  { href: "https://www.facebook.com/KayhanAudio/", label: "Facebook", icon: FaFacebook },
  { href: "https://x.com/AudioKayhan", label: "X", icon: FaXTwitter },
  { href: "https://www.instagram.com/kayhanaudio/", label: "Instagram", icon: FaInstagram },
  { href: "https://www.youtube.com/@KAYHANAUDIO", label: "YouTube", icon: FaYoutube },
];

const FooterColumn = ({ title, links }: { title: string; links: LinkItem[] }) => (
  <div>
    <h3 className="text-sm font-semibold text-white">{title}</h3>
    <ul className="mt-4 space-y-2.5">
      {links.map((item) => (
        <li key={item.link}>
          <Link href={item.link} className="text-sm text-kayhan-silver transition hover:text-white">
            {item.name}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const ShopFooter: React.FC = () => {
  return (
    <footer className="bg-kayhan-ink pb-20 text-white md:pb-0">
      {/* Help strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-lg font-semibold">Questions about an order or product?</p>
            <p className="mt-1 text-sm text-kayhan-silver">Our trade team is happy to help with fitment, stock and orders.</p>
          </div>
          <a
            href="mailto:sales@kayhanaudio.com.au"
            className="inline-flex items-center gap-2 self-start rounded-lg bg-kayhan-red px-5 py-3 text-sm font-semibold transition hover:bg-kayhan-red-dark sm:self-auto"
          >
            <Mail className="h-4 w-4" aria-hidden /> sales@kayhanaudio.com.au
          </a>
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="inline-block" aria-label="Kayhan Audio home">
            <Image src="/logo.webp" height={75} width={120} alt="Kayhan Audio" className="h-auto w-[110px]" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-kayhan-silver">
            Kayhan Audio is one of the fastest growing manufacturers and developers of car entertainment products.
            Founded in Germany in 1997.
          </p>
          <div className="mt-5 flex gap-2">
            {SOCIAL.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Kayhan Audio on ${label}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-kayhan-silver transition hover:bg-kayhan-red hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <FooterColumn title="Your account" links={ACCOUNT_LINKS} />
        <FooterColumn title="Company" links={COMPANY_LINKS} />
        <FooterColumn title="Policies" links={POLICY_LINKS} />
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-kayhan-silver/70 sm:px-6 lg:px-8">
          &copy; {new Date().getFullYear()} Kayhan Audio. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default ShopFooter;
