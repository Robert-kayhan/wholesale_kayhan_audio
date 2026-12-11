"use client";

import React, { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Minimal chrome for signed-out pages (login, sign-up, password reset).
// The shop header/footer is hidden here: every shop link needs a login anyway.
const AuthLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const onSignup = pathname.startsWith("/signup") || pathname.startsWith("/register");

  return (
    <div className="flex min-h-screen flex-col bg-kayhan-mist text-kayhan-ink">
      <header className="border-b border-black/5 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-6">
          <Link href="/login" aria-label="Kayhan Audio wholesale home" className="flex items-center gap-3">
            <Image
              src="/logo.webp"
              alt="Kayhan Audio"
              width={120}
              height={75}
              preload
              className="h-auto w-[72px] sm:w-[92px]"
            />
            <span className="hidden border-l border-kayhan-line pl-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 sm:inline">
              Wholesale
            </span>
          </Link>

          {onSignup ? (
            <p className="text-sm text-gray-600">
              <span className="hidden sm:inline">Already a trade partner? </span>
              <Link href="/login" className="font-semibold text-kayhan-red hover:text-kayhan-red-dark hover:underline">
                Sign in
              </Link>
            </p>
          ) : (
            <p className="text-sm text-gray-600">
              <span className="hidden sm:inline">New to Kayhan Audio wholesale? </span>
              <Link href="/signup" className="font-semibold text-kayhan-red hover:text-kayhan-red-dark hover:underline">
                Apply now
              </Link>
            </p>
          )}
        </div>
      </header>

      <main className="flex flex-1 flex-col">{children}</main>

      <footer className="border-t border-black/5 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-gray-500 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} Kayhan Audio. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="mailto:sales@kayhanaudio.com.au" className="hover:text-kayhan-ink hover:underline">
              sales@kayhanaudio.com.au
            </a>
            <Link href="/term-condtion" className="hover:text-kayhan-ink hover:underline">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;
