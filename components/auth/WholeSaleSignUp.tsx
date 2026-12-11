"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import Select, { StylesConfig } from "react-select";
import { Country, State } from "country-state-city";
import {
  Building2,
  MapPin,
  Globe,
  BarChart3,
  FileCheck2,
  ShieldCheck,
  Mail,
  Phone,
  User,
  Hash,
  Clock,
  BadgeCheck,
} from "lucide-react";

import { AppDispatch } from "@/store/store";
import { SignInData, wholeSalesignUpAction } from "@/store/actions/auth";
import { mapServerErrors } from "@/helpers/commonFunction";
import TermCondition from "../globals/Fields/Term-Condtion";
import DocumentUpload from "./DocumentUpload";
import { Eyebrow, FormAlert, PrimaryButton, TextField } from "./AuthUI";

const UPLOAD_FOLDER = "wholesalerequest";
const MAX_LISTED_ERRORS = 4; // the rest are shown next to their fields

const SECTIONS = [
  { id: "business", label: "Business details", icon: Building2 },
  { id: "contact", label: "Address & contact", icon: MapPin },
  { id: "profile", label: "Business profile", icon: BarChart3 },
  { id: "online", label: "Online presence", icon: Globe },
  { id: "documents", label: "Documents", icon: FileCheck2 },
  { id: "submit", label: "Review & submit", icon: ShieldCheck },
] as const;

// Order the error summary / scroll-to-first-error follows (matches the page).
const FIELD_ORDER = [
  "company_name",
  "buisness_trading_name",
  "abn_acn",
  "contact_name",
  "country",
  "state",
  "city",
  "postcode",
  "phone",
  "account_payable_email",
  "last_year_turn_over",
  "no_of_employee",
  "current_method_of_sales",
  "business_registration_certificate",
  "company_address",
  "business_card",
  "terms",
];

// Older API versions only say "Email is duplicate" / "Phone is duplicate";
// newer ones explain why (retail account, existing application, ...).
const LEGACY_DUPLICATE: Record<string, string> = {
  "Email is duplicate":
    "This email address is already registered with Kayhan Audio (retail or wholesale account, or an earlier wholesale application). Please use a different email, or contact us for help.",
  "Phone is duplicate":
    "This phone number is already registered with Kayhan Audio (retail or wholesale account, or an earlier wholesale application). Please use a different phone number, or contact us for help.",
};

const selectStyles = (hasError: boolean): StylesConfig<any, false> => ({
  control: (base, state) => ({
    ...base,
    minHeight: 48,
    borderRadius: 8,
    backgroundColor: state.isDisabled ? "#F9FAFB" : "#fff",
    borderColor: hasError ? "#EF4444" : state.isFocused ? "#D7261E" : "#D1D5DB",
    boxShadow: state.isFocused ? "0 0 0 3px rgba(215,38,30,0.18)" : "none",
    "&:hover": { borderColor: hasError ? "#EF4444" : state.isFocused ? "#D7261E" : "#9CA3AF" },
    fontSize: 15,
  }),
  valueContainer: (base) => ({ ...base, paddingLeft: 14 }),
  placeholder: (base) => ({ ...base, color: "#9CA3AF" }),
  option: (base, state) => ({
    ...base,
    fontSize: 14,
    backgroundColor: state.isSelected ? "#D7261E" : state.isFocused ? "#F5EFE7" : "#fff",
    color: state.isSelected ? "#fff" : "#141414",
  }),
  menu: (base) => ({ ...base, borderRadius: 8, overflow: "hidden", zIndex: 30 }),
});

const WholeSaleSignUp: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const alertRef = useRef<HTMLDivElement>(null);

  const [values, setValues] = useState<any>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [agreed, setAgreed] = useState(false);
  const [formError, setFormError] = useState<{ title: string; messages: string[] } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const countryOptions = useMemo(
    () => Country.getAllCountries().map((c) => ({ value: c.isoCode, label: c.name })),
    []
  );
  const countryCode: string | undefined = values?.country?.isoCode;
  const stateOptions = useMemo(
    () =>
      countryCode
        ? State.getStatesOfCountry(countryCode).map((s) => ({ value: s.isoCode, label: s.name }))
        : [],
    [countryCode]
  );

  // Device details are stored with the application (fraud checks).
  useEffect(() => {
    const fetchDeviceDetails = async () => {
      try {
        const res = await fetch("https://api64.ipify.org?format=json");
        const { ip } = await res.json();
        const userAgent = navigator.userAgent;
        const platform = navigator.platform;
        let deviceType = "Unknown";
        if (/Android/i.test(userAgent)) deviceType = "Android";
        else if (/iPhone|iPad|iPod/i.test(userAgent)) deviceType = "iOS";
        else if (/Win/i.test(platform)) deviceType = "Windows";
        else if (/Mac/i.test(platform)) deviceType = "MacOS";
        else if (/Linux/i.test(platform)) deviceType = "Linux";
        setValues((prev: any) => ({ ...prev, device_detail: { ip, deviceType } }));
      } catch (error) {
        console.error("Error fetching IP:", error);
      }
    };
    fetchDeviceDetails();
  }, []);

  const set = (name: string, value: any) => {
    setValues((prev: any) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Text field bound to values[name]
  const field = (name: string) => ({
    name,
    value: values[name] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(name, e.target.value),
    error: errors[name],
  });

  const focusFirstError = (errs: Record<string, string>) => {
    const first = FIELD_ORDER.find((k) => errs[k]) ?? Object.keys(errs).find((k) => errs[k]);
    const el = first ? document.querySelector<HTMLElement>(`[data-field="${first}"]`) : null;
    (el ?? alertRef.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
    const target = el?.matches("input, button") ? el : el?.querySelector<HTMLElement>("input, button");
    target?.focus({ preventScroll: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm(values, agreed);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const count = Object.keys(validationErrors).length;
      setFormError({
        title: `Please check ${count} field${count === 1 ? "" : "s"}`,
        messages: FIELD_ORDER.filter((k) => validationErrors[k]).map((k) => validationErrors[k]),
      });
      requestAnimationFrame(() => focusFirstError(validationErrors));
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      const payload = { ...values, phone: normalisePhone(values.phone) };
      const res = await dispatch(wholeSalesignUpAction(payload as SignInData)).unwrap();
      if (res.success) {
        router.push("/request-send-successfully");
      }
    } catch (error: any) {
      // Highlight the fields the server rejected, and show its actual messages.
      mapServerErrors(error?.errors, setErrors);
      const fieldMessages: string[] = Array.isArray(error?.errors)
        ? error.errors.map((x: any) => x?.msg).filter(Boolean)
        : [];
      const serverMessage =
        error?.message && error.message !== "An error occurred"
          ? LEGACY_DUPLICATE[error.message] ?? error.message
          : null;

      // Point at the field that clashed (sent by newer API versions; guessed for older ones).
      const clashField =
        error?.field ||
        (error?.message === "Email is duplicate"
          ? "account_payable_email"
          : error?.message === "Phone is duplicate"
            ? "phone"
            : null);
      if (clashField && serverMessage) {
        setErrors((prev) => ({ ...prev, [clashField]: serverMessage }));
      }

      setFormError({
        title: "We couldn't submit your application",
        messages:
          fieldMessages.length > 0
            ? fieldMessages
            : [serverMessage ?? "Could not reach the server. Please check your connection and try again."],
      });
      requestAnimationFrame(() =>
        clashField ? focusFirstError({ [clashField]: "x" }) : alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
      );
      console.error("Signup failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      {/* Page intro */}
      <div className="max-w-3xl">
        <Eyebrow>Trade account application</Eyebrow>
        <h1 className="mt-2 text-3xl font-bold text-kayhan-ink sm:text-4xl">Apply for a wholesale account</h1>
        <p className="mt-3 text-base text-gray-600">
          Tell us about your business. Our team reviews every application and will contact you by email once a
          decision has been made. Fields marked <span className="text-kayhan-red">*</span> are required.
        </p>
      </div>

      <div className="mt-10 lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
        {/* Section nav + what happens next (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-8">
            <nav aria-label="Application sections">
              <ol className="space-y-1">
                {SECTIONS.map(({ id, label, icon: Icon }, i) => (
                  <li key={id}>
                    <a
                      href={`#section-${id}`}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:bg-white hover:text-kayhan-ink"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-semibold text-kayhan-ink ring-1 ring-kayhan-line">
                        {i + 1}
                      </span>
                      <Icon className="h-4 w-4 text-gray-400" aria-hidden />
                      {label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="rounded-xl bg-kayhan-ink p-5 text-white">
              <p className="text-sm font-semibold">What happens next</p>
              <ul className="mt-4 space-y-4 text-sm text-kayhan-silver">
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-kayhan-red" aria-hidden />
                  We review your application and documents.
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-kayhan-red" aria-hidden />
                  You&apos;ll hear from us by email.
                </li>
                <li className="flex gap-3">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-kayhan-red" aria-hidden />
                  Once approved, sign in to see trade pricing and order.
                </li>
              </ul>
              <p className="mt-5 border-t border-white/10 pt-4 text-xs text-kayhan-silver">
                Questions?{" "}
                <a href="mailto:sales@kayhanaudio.com.au" className="font-medium text-white hover:underline">
                  sales@kayhanaudio.com.au
                </a>
              </p>
            </div>
          </div>
        </aside>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* 1. Business details */}
          <FormSection id="business" step={1} title="Business details" description="Your registered business, as it appears on your ABN or ACN.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField data-field="company_name" label="Company name" requiredMark icon={Building2} autoComplete="organization" {...field("company_name")} />
              <TextField data-field="buisness_trading_name" label="Business trading name" requiredMark icon={Building2} {...field("buisness_trading_name")} />
              <TextField data-field="abn_acn" label="ABN / ACN" requiredMark icon={Hash} inputMode="numeric" placeholder="e.g. 51 824 753 556" {...field("abn_acn")} />
              <TextField data-field="contact_name" label="Contact name" requiredMark icon={User} autoComplete="name" {...field("contact_name")} />
            </div>
          </FormSection>

          {/* 2. Address & contact */}
          <FormSection id="contact" step={2} title="Address & contact" description="Where your business is based and how we can reach you.">
            <div className="grid gap-5 sm:grid-cols-2">
              <div data-field="country">
                <label htmlFor="signup-country" className="mb-1.5 block text-sm font-medium text-kayhan-ink">
                  Country<span className="ml-0.5 text-kayhan-red" aria-hidden>*</span>
                </label>
                <Select
                  instanceId="signup-country"
                  inputId="signup-country"
                  options={countryOptions}
                  value={countryOptions.find((c) => c.value === values?.country?.isoCode) ?? null}
                  onChange={(selected: any) => {
                    setValues((prev: any) => ({
                      ...prev,
                      country: { name: selected.label, isoCode: selected.value },
                      state: null,
                    }));
                    setErrors((prev) => ({ ...prev, country: "", state: "" }));
                  }}
                  placeholder="Select country"
                  styles={selectStyles(!!errors.country)}
                />
                {errors.country && <p className="mt-1.5 text-sm text-red-600">{errors.country}</p>}
              </div>

              <div data-field="state">
                <label htmlFor="signup-state" className="mb-1.5 block text-sm font-medium text-kayhan-ink">
                  State<span className="ml-0.5 text-kayhan-red" aria-hidden>*</span>
                </label>
                <Select
                  instanceId="signup-state"
                  inputId="signup-state"
                  options={stateOptions}
                  value={stateOptions.find((s) => s.value === values?.state?.isoCode) ?? null}
                  onChange={(selected: any) => {
                    setValues((prev: any) => ({ ...prev, state: { name: selected.label, isoCode: selected.value } }));
                    setErrors((prev) => ({ ...prev, state: "" }));
                  }}
                  placeholder={values?.country?.isoCode ? "Select state" : "Select a country first"}
                  isDisabled={!values?.country?.isoCode}
                  styles={selectStyles(!!errors.state)}
                />
                {errors.state && <p className="mt-1.5 text-sm text-red-600">{errors.state}</p>}
              </div>

              <TextField data-field="city" label="City / suburb" requiredMark icon={MapPin} autoComplete="address-level2" {...field("city")} />
              <TextField data-field="postcode" label="Postcode" requiredMark icon={MapPin} inputMode="numeric" autoComplete="postal-code" maxLength={10} {...field("postcode")} />
              <TextField
                data-field="phone"
                label="Phone"
                requiredMark
                icon={Phone}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="e.g. 0412 345 678"
                {...field("phone")}
              />
              <TextField
                data-field="account_payable_email"
                label="Accounts payable email"
                requiredMark
                icon={Mail}
                type="email"
                autoComplete="email"
                placeholder="accounts@company.com.au"
                hint="We'll send invoices and account updates here."
                {...field("account_payable_email")}
              />
            </div>
          </FormSection>

          {/* 3. Business profile */}
          <FormSection id="profile" step={3} title="Business profile" description="Helps us set up the right account for you.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                data-field="last_year_turn_over"
                label="Last year's turnover (AUD)"
                requiredMark
                type="number"
                min={0}
                inputMode="decimal"
                placeholder="e.g. 250000"
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                {...field("last_year_turn_over")}
              />
              <TextField
                data-field="no_of_employee"
                label="Number of employees"
                requiredMark
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="e.g. 5"
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                {...field("no_of_employee")}
              />
              <TextField
                data-field="current_method_of_sales"
                className="sm:col-span-2"
                label="How do you currently sell?"
                requiredMark
                placeholder="e.g. Retail shop, mobile installs, online store"
                {...field("current_method_of_sales")}
              />
            </div>
          </FormSection>

          {/* 4. Online presence */}
          <FormSection id="online" step={4} title="Online presence" description="Share any channels where you sell or promote products." optional>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField className="sm:col-span-2" label="Website" icon={Globe} type="url" inputMode="url" placeholder="https://" {...field("website")} />
              <TextField label="Social media channel name" {...field("name_of_social_media_channel")} />
              <TextField label="eBay and other marketplaces" placeholder="Store names or links" {...field("ebay_and_other_ecommerce_platform")} />
              <TextField label="Facebook" placeholder="Page link or name" {...field("facebook")} />
              <TextField label="YouTube" placeholder="Channel link or name" {...field("youtube")} />
              <TextField label="TikTok" placeholder="@handle" {...field("tiktok")} />
              <TextField label="X (Twitter)" placeholder="@handle" {...field("x")} />
            </div>
          </FormSection>

          {/* 5. Documents */}
          <FormSection id="documents" step={5} title="Documents" description="Clear photos or PDFs are fine. These help us verify your business quickly.">
            <div className="grid gap-5 sm:grid-cols-2">
              <div data-field="business_registration_certificate">
                <DocumentUpload
                  label="Business registration certificate"
                  required
                  folder={UPLOAD_FOLDER}
                  value={values.business_registration_certificate}
                  error={errors.business_registration_certificate}
                  onChange={(key) => set("business_registration_certificate", key)}
                />
              </div>
              <div data-field="company_address">
                <DocumentUpload
                  label="Proof of company address"
                  hint="For example a recent utility bill."
                  required
                  folder={UPLOAD_FOLDER}
                  value={values.company_address}
                  error={errors.company_address}
                  onChange={(key) => set("company_address", key)}
                />
              </div>
              <div data-field="business_card">
                <DocumentUpload
                  label="Business card or invoice pad"
                  required
                  folder={UPLOAD_FOLDER}
                  value={values.business_card}
                  error={errors.business_card}
                  onChange={(key) => set("business_card", key)}
                />
              </div>
              <div data-field="shop_photo">
                <DocumentUpload
                  label="Photo of your shop front"
                  folder={UPLOAD_FOLDER}
                  value={values.shop_photo}
                  error={errors.shop_photo}
                  onChange={(key) => set("shop_photo", key)}
                />
              </div>
            </div>
          </FormSection>

          {/* 6. Submit */}
          <FormSection id="submit" step={6} title="Review & submit">
            <div className="space-y-5">
              <div data-field="terms">
                <TermCondition
                  checked={agreed}
                  onCheckedChange={(v) => {
                    setAgreed(v);
                    if (v) setErrors((prev) => ({ ...prev, terms: "" }));
                  }}
                  error={errors.terms}
                />
              </div>

              <div ref={alertRef}>
                {formError && (
                  <div className="space-y-2">
                    <FormAlert message={formError.title} />
                    {formError.messages.length > 0 && (
                      <ul className="list-disc space-y-1 pl-9 text-sm text-red-700">
                        {formError.messages.slice(0, MAX_LISTED_ERRORS).map((m, i) => (
                          <li key={`${m}-${i}`}>{m}</li>
                        ))}
                        {formError.messages.length > MAX_LISTED_ERRORS && (
                          <li className="list-none text-gray-600">
                            and {formError.messages.length - MAX_LISTED_ERRORS} more, highlighted in red above.
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:justify-between">
                <p className="text-sm text-gray-600">
                  Already have an account?{" "}
                  <Link href="/login" className="font-semibold text-kayhan-red hover:text-kayhan-red-dark hover:underline">
                    Sign in
                  </Link>
                </p>
                <PrimaryButton type="submit" loading={isSubmitting} loadingText="Submitting…" className="sm:w-auto sm:min-w-[240px]">
                  Submit application
                </PrimaryButton>
              </div>
            </div>
          </FormSection>
        </form>
      </div>
    </div>
  );
};

export default WholeSaleSignUp;

function FormSection({
  id,
  step,
  title,
  description,
  optional,
  children,
}: {
  id: string;
  step: number;
  title: string;
  description?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={`section-${id}`} aria-labelledby={`section-${id}-title`} className="scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-kayhan-line sm:p-8">
      <div className="mb-6 flex items-start gap-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-kayhan-ink text-sm font-semibold text-white">
          {step}
        </span>
        <div>
          <h2 id={`section-${id}-title`} className="text-lg font-semibold text-kayhan-ink">
            {title}
            {optional && <span className="ml-2 align-middle text-xs font-normal text-gray-500">Optional</span>}
          </h2>
          {description && <p className="mt-0.5 text-sm text-gray-600">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

// "0412 345 678" / "(03) 9000-1234" -> digits only (keeps a leading + for international numbers)
const normalisePhone = (phone: unknown) => {
  const raw = String(phone ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  return raw.startsWith("+") ? `+${digits}` : digits;
};

const validateForm = (values: any, agreed: boolean) => {
  const e: Record<string, string> = {};
  const blank = (v: unknown) => !String(v ?? "").trim();

  if (blank(values.company_name)) e.company_name = "Company name is required";
  if (blank(values.buisness_trading_name)) e.buisness_trading_name = "Business trading name is required";
  if (blank(values.abn_acn)) e.abn_acn = "ABN/ACN is required";
  if (blank(values.contact_name)) e.contact_name = "Contact name is required";
  if (!values.country) e.country = "Country is required";
  if (!values.state) e.state = "State is required";
  if (blank(values.city)) e.city = "City is required";
  if (blank(values.postcode)) e.postcode = "Postcode is required";

  const phoneDigits = normalisePhone(values.phone).replace("+", "");
  if (blank(values.phone)) e.phone = "Phone is required";
  else if (!/^[0-9]{7,15}$/.test(phoneDigits)) e.phone = "Enter a valid phone number (7–15 digits)";

  if (blank(values.account_payable_email)) e.account_payable_email = "Accounts payable email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values.account_payable_email).trim()))
    e.account_payable_email = "Enter a valid email address";

  if (blank(values.last_year_turn_over)) e.last_year_turn_over = "Last year's turnover is required";
  if (blank(values.no_of_employee)) e.no_of_employee = "Number of employees is required";
  if (blank(values.current_method_of_sales)) e.current_method_of_sales = "Tell us how you currently sell";

  if (!values.business_registration_certificate)
    e.business_registration_certificate = "Upload your business registration certificate";
  if (!values.company_address) e.company_address = "Upload proof of your company address";
  if (!values.business_card) e.business_card = "Upload a business card or invoice pad";

  if (!agreed) e.terms = "Please read and agree to the Wholesale Terms & Conditions";

  return e;
};
