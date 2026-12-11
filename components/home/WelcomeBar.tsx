"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import { ClipboardList, LayoutDashboard, MapPin, ShoppingCart } from "lucide-react";
import { RootState } from "@/store/store";
import { Container } from "./HomeUI";

const LINKS = [
  { href: "/wholesale/orders", label: "My orders", icon: ClipboardList },
  { href: "/shopping-cart", label: "Cart", icon: ShoppingCart },
  { href: "/wholesale/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/wholesale/addresses", label: "Addresses", icon: MapPin },
];

/** Greeting + account shortcuts at the top of the wholesale home page. */
export default function WelcomeBar() {
  const user = useSelector((s: RootState) => s.auth.user);
  const firstName = user?.name?.trim().split(/\s+/)[0];

  return (
    <Container className="pt-6 sm:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-red">Wholesale portal</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-kayhan-ink sm:text-3xl">
            {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
          </h1>
        </div>
        <nav aria-label="Account shortcuts" className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-kayhan-ink ring-1 ring-kayhan-line transition hover:bg-kayhan-ink hover:text-white"
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </Container>
  );
}
