"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Mail, SearchCheck, BadgeCheck } from "lucide-react";

const NEXT_STEPS = [
  { icon: SearchCheck, text: "Our team reviews your application and documents." },
  { icon: Mail, text: "We'll email you once a decision has been made." },
  { icon: BadgeCheck, text: "Once approved, sign in to see trade pricing and place orders." },
];

const RequestSend = () => {
  return (
    <section className="flex w-full flex-1 items-start justify-center px-4 py-10 md:items-center md:py-16">
      <div className="w-full max-w-lg rounded-2xl bg-white px-6 py-10 text-center shadow-xl ring-1 ring-kayhan-line sm:px-10">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 14 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-white shadow-lg shadow-green-600/20"
        >
          <Check className="h-8 w-8" strokeWidth={3} aria-hidden />
        </motion.div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-red">Application received</p>
        <h1 className="mt-2 text-2xl font-bold text-kayhan-ink sm:text-3xl">Thanks for applying</h1>
        <p className="mt-3 text-sm text-gray-600">
          Your wholesale account application has been sent to the Kayhan Audio team.
        </p>

        <ol className="mt-8 space-y-4 rounded-xl bg-kayhan-mist p-5 text-left">
          {NEXT_STEPS.map(({ icon: Icon, text }, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-kayhan-ink">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-kayhan-red ring-1 ring-kayhan-line">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="pt-1.5">{text}</span>
            </li>
          ))}
        </ol>

        <Link
          href="/login"
          className="mt-8 flex h-12 w-full items-center justify-center rounded-lg bg-kayhan-red font-semibold text-white transition hover:bg-kayhan-red-dark"
        >
          Back to sign in
        </Link>
        <p className="mt-5 text-sm text-gray-600">
          Questions? Email{" "}
          <a href="mailto:sales@kayhanaudio.com.au" className="font-medium text-kayhan-red hover:underline">
            sales@kayhanaudio.com.au
          </a>
        </p>
      </div>
    </section>
  );
};

export default RequestSend;
