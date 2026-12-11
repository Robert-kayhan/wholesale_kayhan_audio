"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Lock, Mail, Tag, Truck, FileText, ArrowRight } from "lucide-react";

import { logoutUser, myProfile, signIn } from "@/store/actions/auth";
import { AppDispatch } from "@/store/store";
import { USER_ROLE } from "@/app/constants";
import { mapServerErrors } from "@/helpers/commonFunction";
import { Eyebrow, FormAlert, PasswordField, PrimaryButton, TextField, apiErrorMessage } from "./AuthUI";

const PORTAL_FEATURES = [
  { icon: Tag, title: "Trade pricing", text: "See wholesale prices across the full Kayhan Audio range." },
  { icon: Truck, title: "Order online", text: "Place and pay for orders any time, from any device." },
  { icon: FileText, title: "Track everything", text: "Follow orders, shipments and invoices in one place." },
];

export default function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const missing: Record<string, string> = {};
    if (!formData.email.trim()) missing.email = "Enter your email address";
    if (!formData.password) missing.password = "Enter your password";
    if (Object.keys(missing).length) {
      setErrors(missing);
      setFormError(null);
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const res = await dispatch(signIn(formData)).unwrap();

      if (!res.success) {
        setFormError(res.message || "Login failed. Please try again.");
        return;
      }

      // Wholesale portal: only wholesale accounts may stay signed in.
      if (res.data?.user.role != USER_ROLE.wholesale) {
        await dispatch(logoutUser());
        setFormError(
          "This portal is for wholesale (trade) accounts only. Retail customers can shop at kayhanaudio.com.au."
        );
        return;
      }

      setErrors({});
      // The sign-in response only has id/email/role; load the full profile (name etc.) in the background.
      dispatch(myProfile());
      // Return to the page the proxy bounced the user from (same-site paths only).
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      const safeRedirect =
        redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "/";
      router.push(safeRedirect);
    } catch (error) {
      mapServerErrors((error as any)?.errors, setErrors);
      setFormError(apiErrorMessage(error, "We couldn't sign you in. Please check your details and try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-kayhan-line md:grid md:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between bg-kayhan-ink p-10 text-white md:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(215,38,30,0.35),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(192,188,185,0.12),transparent_40%)]"
        />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-red">
            Wholesale portal
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight">
            Built for Kayhan Audio trade partners
          </h1>
          {/* Red rule with a centre diamond, echoing the logo */}
          <div aria-hidden className="mt-6 flex items-center gap-2">
            <span className="h-[2px] w-16 bg-kayhan-red" />
            <span className="h-2 w-2 rotate-45 bg-kayhan-red" />
            <span className="h-[2px] w-16 bg-kayhan-red" />
          </div>
        </div>

        <ul className="relative mt-10 space-y-6">
          {PORTAL_FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-kayhan-silver">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-kayhan-silver">{text}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="relative mt-10 text-xs text-kayhan-silver/70">
          © {new Date().getFullYear()} Kayhan Audio
        </p>
      </aside>

      {/* Sign-in form */}
      <section className="px-6 py-10 sm:px-10 md:py-14">
        <Eyebrow className="md:hidden">Wholesale portal</Eyebrow>
        <h2 className="mt-2 text-2xl font-bold text-kayhan-ink sm:text-3xl md:mt-0">Welcome back</h2>
        <p className="mt-2 text-sm text-gray-600">
          Sign in to your wholesale account to see trade pricing and place orders.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <FormAlert message={formError} />

          <TextField
            label="Email"
            icon={Mail}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com.au"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />

          <PasswordField
            label="Password"
            icon={Lock}
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            labelAside={
              <Link href="/forgot-password" className="text-sm font-medium text-kayhan-red hover:text-kayhan-red-dark hover:underline">
                Forgot password?
              </Link>
            }
          />

          <PrimaryButton type="submit" loading={isSubmitting} loadingText="Signing in…">
            Sign in
          </PrimaryButton>
        </form>

        <div className="mt-8 flex items-center gap-3" aria-hidden>
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-xs uppercase tracking-wider text-gray-400">New to Kayhan Audio wholesale?</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <Link
          href="/signup"
          className="group mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-kayhan-ink font-semibold text-kayhan-ink transition hover:bg-kayhan-ink hover:text-white"
        >
          Apply for a trade account
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </section>
    </div>
  );
}
