"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import OtpInput from "react-otp-input";
import { ArrowLeft, KeyRound, Lock, Mail, MailCheck } from "lucide-react";

import { AppDispatch } from "@/store/store";
import { sendOtp, setPassword, verifyOtp } from "@/store/actions/auth";
import { mapServerErrors } from "@/helpers/commonFunction";
import { Eyebrow, FormAlert, PasswordField, PrimaryButton, TextField, apiErrorMessage } from "./AuthUI";

type Step = "email" | "code" | "password";

const STEPS: { key: Step; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "code", label: "Verify" },
  { key: "password", label: "New password" },
];

const OTP_LENGTH = 6;

export default function ForgotPassword() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fail = (error: any, fallback: string) => {
    mapServerErrors(error?.errors, setErrors);
    setFormError(apiErrorMessage(error, fallback));
  };

  const requestCode = async (resend = false) => {
    setErrors({});
    setFormError(null);
    setNotice(null);
    if (!email.trim()) {
      setErrors({ email: "Enter the email address on your wholesale account" });
      return;
    }
    setBusy(true);
    try {
      const res: any = await dispatch(sendOtp({ email: email.trim() } as any)).unwrap();
      if (!res?.success) return fail(res, "We couldn't send a code. Please try again.");
      setOtp("");
      setStep("code");
      if (resend) setNotice(`A new code has been sent to ${email.trim()}.`);
    } catch (error) {
      fail(error, "We couldn't send a code. Please check the email address and try again.");
    } finally {
      setBusy(false);
    }
  };

  const checkCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    setNotice(null);
    if (otp.length !== OTP_LENGTH) {
      setFormError(`Enter the ${OTP_LENGTH}-digit code from your email.`);
      return;
    }
    setBusy(true);
    try {
      const res: any = await dispatch(verifyOtp({ email: email.trim(), otp } as any)).unwrap();
      if (!res?.success) return fail(res, "That code didn't work. Please check it and try again.");
      setStep("password");
    } catch (error) {
      fail(error, "That code didn't work. Please check it, or send a new one.");
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    if (!password) {
      setErrors({ password: "Enter a new password" });
      return;
    }
    if (password !== confirmPassword) {
      setErrors({ confirmPassword: "Passwords don't match" });
      return;
    }
    setBusy(true);
    try {
      const res: any = await dispatch(
        setPassword({ email: email.trim(), otp, password, confirmPassword } as any)
      ).unwrap();
      if (!res?.success) return fail(res, "We couldn't update your password. Please try again.");
      // set_password signs the user in, so go straight to the portal.
      router.push("/");
    } catch (error) {
      fail(error, "We couldn't update your password. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <div className="w-full max-w-md rounded-2xl bg-white px-6 py-10 shadow-xl ring-1 ring-kayhan-line sm:px-10">
      {/* Progress */}
      <ol className="mb-8 flex items-center gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s.key} className="flex flex-1 flex-col gap-2" aria-current={i === stepIndex ? "step" : undefined}>
            <span className={`h-1 rounded-full ${i <= stepIndex ? "bg-kayhan-red" : "bg-gray-200"}`} />
            <span className={`text-xs font-medium ${i <= stepIndex ? "text-kayhan-ink" : "text-gray-400"}`}>
              {s.label}
            </span>
          </li>
        ))}
      </ol>

      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-kayhan-red/10 text-kayhan-red">
        {step === "email" && <Mail className="h-6 w-6" aria-hidden />}
        {step === "code" && <MailCheck className="h-6 w-6" aria-hidden />}
        {step === "password" && <KeyRound className="h-6 w-6" aria-hidden />}
      </span>

      {step === "email" && (
        <>
          <Eyebrow className="mt-6">Account recovery</Eyebrow>
          <h1 className="mt-2 text-2xl font-bold text-kayhan-ink">Forgot your password?</h1>
          <p className="mt-2 text-sm text-gray-600">
            Enter the email address on your wholesale account and we&apos;ll send you a {OTP_LENGTH}-digit code to reset it.
          </p>
          <form
            noValidate
            className="mt-8 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              requestCode();
            }}
          >
            <FormAlert message={formError} />
            <TextField
              label="Email"
              icon={Mail}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@company.com.au"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({});
              }}
              error={errors.email}
              autoFocus
            />
            <PrimaryButton type="submit" loading={busy} loadingText="Sending code…">
              Send code
            </PrimaryButton>
          </form>
        </>
      )}

      {step === "code" && (
        <>
          <Eyebrow className="mt-6">Check your inbox</Eyebrow>
          <h1 className="mt-2 text-2xl font-bold text-kayhan-ink">Enter your code</h1>
          <p className="mt-2 text-sm text-gray-600">
            We sent a {OTP_LENGTH}-digit code to <strong className="font-semibold text-kayhan-ink">{email.trim()}</strong>.
            It may take a minute to arrive. Check your spam folder too.
          </p>
          <form noValidate className="mt-8 space-y-5" onSubmit={checkCode}>
            <FormAlert message={formError} />
            {notice && (
              <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                {notice}
              </p>
            )}
            <OtpInput
              value={otp}
              onChange={(v) => setOtp(v.replace(/\D/g, ""))}
              numInputs={OTP_LENGTH}
              inputType="tel"
              shouldAutoFocus
              renderInput={(props, i) => (
                <input
                  {...props}
                  aria-label={`Digit ${i + 1} of ${OTP_LENGTH}`}
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  className="!h-12 !w-full rounded-lg border border-kayhan-line text-center text-xl font-semibold text-kayhan-ink focus:border-kayhan-red focus:outline-none focus:ring-2 focus:ring-kayhan-red/25"
                />
              )}
              containerStyle="grid grid-cols-6 gap-2 sm:gap-3"
            />
            <PrimaryButton type="submit" loading={busy} loadingText="Checking…">
              Verify code
            </PrimaryButton>
          </form>
          <div className="mt-5 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setFormError(null);
                setNotice(null);
              }}
              className="font-medium text-gray-600 hover:text-kayhan-ink hover:underline"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => requestCode(true)}
              className="font-medium text-kayhan-red hover:text-kayhan-red-dark hover:underline disabled:opacity-50"
            >
              Send a new code
            </button>
          </div>
        </>
      )}

      {step === "password" && (
        <>
          <Eyebrow className="mt-6">Almost done</Eyebrow>
          <h1 className="mt-2 text-2xl font-bold text-kayhan-ink">Choose a new password</h1>
          <p className="mt-2 text-sm text-gray-600">
            You&apos;ll be signed in straight away once it&apos;s saved.
          </p>
          <form noValidate className="mt-8 space-y-5" onSubmit={savePassword}>
            <FormAlert message={formError} />
            <PasswordField
              label="New password"
              icon={Lock}
              name="password"
              autoComplete="new-password"
              placeholder="Enter a new password"
              value={password}
              onChange={(e) => setNewPassword(e.target.value)}
              error={errors.password}
              autoFocus
            />
            <PasswordField
              label="Confirm new password"
              icon={Lock}
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter the new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />
            <PrimaryButton type="submit" loading={busy} loadingText="Saving…">
              Save password and sign in
            </PrimaryButton>
          </form>
        </>
      )}

      <Link
        href="/login"
        className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-kayhan-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to sign in
      </Link>
    </div>
  );
}
