import type { Metadata } from "next";
import WholeSaleSignUp from "@/components/auth/WholeSaleSignUp";

export const metadata: Metadata = {
  title: "Apply for a wholesale account",
};

export default function SignupPage() {
  return <WholeSaleSignUp />;
}
