import type { Metadata } from "next";
import ForgotPassword from "@/components/auth/ForgotPassword";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ForgotPasswordPage() {
  return (
    <section className="flex w-full flex-1 items-start justify-center px-4 py-10 md:items-center md:py-16">
      <ForgotPassword />
    </section>
  );
}
