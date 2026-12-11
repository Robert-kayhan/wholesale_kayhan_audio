import type { Metadata } from "next";
import Login from "@/components/auth/Login";

export const metadata: Metadata = {
  title: "Sign in",
};

const page = () => {
  return (
    <section className="flex w-full flex-1 items-center justify-center px-4 py-10 md:py-16">
      <Login />
    </section>
  );
};

export default page;
