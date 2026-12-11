"use client";

import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { CheckCircle2, Mail, MessageSquare, Phone } from "lucide-react";
import { contactSupport } from "@/store/actions/home";
import { mapServerErrors } from "@/helpers/commonFunction";
import { AppDispatch } from "@/store/store";
import { FormAlert, PrimaryButton, TextField, apiErrorMessage } from "../auth/AuthUI";
import { Container } from "./HomeUI";

interface ContactSupportProps {
  /** Kept for existing callers: when either is set the block stacks in one column (e.g. inside product lists). */
  containerClass?: string;
  innerDivClass?: string;
}

const EMPTY = { name: "", car_make: "", phone: "", car_model: "", email: "", message: "" };

const ContactSupport: React.FC<ContactSupportProps> = ({ containerClass, innerDivClass }) => {
  const dispatch = useDispatch<AppDispatch>();
  const stacked = !!(containerClass || innerDivClass);

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const bind = (name: keyof typeof EMPTY) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors((x) => ({ ...x, [name]: "" }));
      setSent(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setFormError(null);
    setErrors({});
    setBusy(true);
    try {
      const res: any = await dispatch(contactSupport(values)).unwrap();
      if (res?.success === false) {
        mapServerErrors(res?.errors, setErrors);
        setFormError(apiErrorMessage(res, "We couldn't send your message. Please try again."));
        return;
      }
      setValues(EMPTY);
      setSent(true);
    } catch (error) {
      mapServerErrors((error as any)?.errors, setErrors);
      setFormError(apiErrorMessage(error, "We couldn't send your message. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={stacked ? "" : "py-12 sm:py-16"} aria-labelledby="contact-title">
      <Container className={stacked ? "!px-0" : ""}>
        <div className={`grid gap-8 overflow-hidden rounded-2xl bg-white p-6 ring-1 ring-kayhan-line sm:p-10 ${stacked ? "" : "lg:grid-cols-[1fr_1.4fr] lg:gap-12"}`}>
          <div className={stacked ? "text-center" : ""}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-red">Need a hand?</p>
            <h2 id="contact-title" className="mt-2 text-2xl font-bold tracking-tight text-kayhan-ink sm:text-3xl">
              Can&apos;t find what you&apos;re looking for?
            </h2>
            <p className="mt-3 text-base text-gray-600">
              Tell us the vehicle and what you need, and our team will get back to you as soon as possible.
            </p>
            {!stacked && (
              <ul className="mt-6 space-y-3 text-sm text-kayhan-ink">
                <li className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-kayhan-mist text-kayhan-red"><Mail className="h-4 w-4" aria-hidden /></span>
                  <a href="mailto:sales@kayhanaudio.com.au" className="font-medium hover:underline">sales@kayhanaudio.com.au</a>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-kayhan-mist text-kayhan-red"><MessageSquare className="h-4 w-4" aria-hidden /></span>
                  Product requests, fitment questions and sourcing
                </li>
              </ul>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
            <TextField label="Name" autoComplete="name" {...bind("name")} />
            <TextField label="Phone" icon={Phone} type="tel" inputMode="tel" autoComplete="tel" {...bind("phone")} />
            <TextField label="Email" icon={Mail} type="email" autoComplete="email" className="sm:col-span-2" {...bind("email")} />
            <TextField label="Car make" placeholder="e.g. Ford" {...bind("car_make")} />
            <TextField label="Car model" placeholder="e.g. Ranger PX2" {...bind("car_model")} />
            <div className="sm:col-span-2">
              <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-kayhan-ink">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={values.message}
                onChange={(e) => {
                  setValues((v) => ({ ...v, message: e.target.value }));
                  if (errors.message) setErrors((x) => ({ ...x, message: "" }));
                  setSent(false);
                }}
                placeholder="What are you looking for?"
                aria-invalid={!!errors.message}
                className={`block w-full resize-none rounded-lg border bg-white px-4 py-3 text-[15px] text-kayhan-ink placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-kayhan-red/25 ${
                  errors.message ? "border-red-500" : "border-kayhan-line focus:border-kayhan-red"
                }`}
              />
              {errors.message && <p className="mt-1.5 text-sm text-red-600">{errors.message}</p>}
            </div>

            <div className="space-y-3 sm:col-span-2">
              <FormAlert message={formError} />
              {sent && (
                <p role="status" className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> Thanks, your message has been sent. We&apos;ll be in touch soon.
                </p>
              )}
              <PrimaryButton type="submit" loading={busy} loadingText="Sending…" className="sm:w-auto sm:min-w-[200px]">
                Send message
              </PrimaryButton>
            </div>
          </form>
        </div>
      </Container>
    </section>
  );
};

export default ContactSupport;
