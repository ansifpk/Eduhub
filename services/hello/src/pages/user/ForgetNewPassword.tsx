import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import {
  newPasswordScheema,
  type NewPasswordFormInputs,
} from "@/util/schemas/newPasswordScheema";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  CircleCheckBig,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const STEPS = [
  { label: "Email", done: true },
  { label: "Verify OTP", done: true },
  { label: "New password", done: false },
];

const STRENGTH_LEVELS = [
  { label: "Weak", tone: "text-rose-500", bar: "bg-rose-500" },
  { label: "Fair", tone: "text-amber-500", bar: "bg-amber-500" },
  { label: "Good", tone: "text-teal-600", bar: "bg-teal-500" },
  { label: "Strong", tone: "text-emerald-600", bar: "bg-emerald-500" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const getStrength = (password: string) => {
  if (!password) {
    return {
      score: 0,
      label: "Not set",
      tone: "text-muted-foreground",
      bar: "bg-muted",
    };
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^\w\s]/.test(password)) score += 1;

  const level = STRENGTH_LEVELS[Math.min(Math.max(score, 1), 4) - 1];
  return { score, ...level };
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

interface Props {
  email: string;
}

const ForgetNewPassword: React.FC<Props> = ({ email }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { doRequest, err } = useRequest();

  const {
    handleSubmit,
    register,
    watch,
    formState: { errors },
  } = useForm<NewPasswordFormInputs>({
    resolver: zodResolver(newPasswordScheema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");

  const strength = getStrength(newPassword);
  const checks = [
    {
      label: "Between 6 and 20 characters",
      done: newPassword.length >= 6 && newPassword.length <= 20,
    },
    {
      label: "Both entries match",
      done: newPassword.length > 0 && newPassword === confirmPassword,
    },
  ];

  /* --------------------------- handlers -------------------------- */

  const handlePassword = async (data: NewPasswordFormInputs) => {
    setIsLoading(true);
    try {
      await doRequest({
        url: userRoutes.newPassword,
        body: {
          email,
          password: data.newPassword,
          confirmPassword: data.confirmPassword,
        },
        method: "post",
        onSuccess: () => {
          toast.success("Password reset successfully");
          navigate("/signIn");
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    err?.map((error) => toast.error(error.message));
  }, [err]);

  /* ---------------------------- render --------------------------- */

  return (
    <div className="grid min-h-svh w-full lg:grid-cols-2">
      {/* -------------------- Brand panel -------------------- */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-teal-600 via-teal-500 to-emerald-600 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-white/10"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-28 left-10 size-64 rounded-full bg-white/10"
        />

        <div className="relative flex items-center gap-2.5 text-xl font-bold">
          <span className="rounded-xl bg-white/15 p-2">
            <GraduationCap className="size-5" />
          </span>
          EduHub
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="size-3.5" />
            Secure account recovery
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            One last step and you&apos;re back in.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            Choose a brand-new password for your account. We&apos;ll sign you
            out everywhere and lock in the change immediately.
          </p>

          {/* Step indicator */}
          <ol className="mt-8 space-y-4">
            {STEPS.map((step, index) => (
              <li key={step.label} className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    step.done
                      ? "bg-white text-teal-600"
                      : "border-2 border-white/70 bg-white/15 text-white",
                  )}
                >
                  {step.done ? (
                    <Check className="size-4" strokeWidth={3} />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={cn(
                    "text-sm",
                    step.done ? "text-white/70 line-through" : "font-semibold",
                  )}
                >
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <p className="relative flex items-center gap-2 text-xs text-white/70">
          <Lock className="size-3.5 shrink-0" />
          Your password is hashed with a one-way algorithm — we can never read
          it.
        </p>
      </aside>

      {/* -------------------- Form panel -------------------- */}
      <main className="flex items-center justify-center bg-background p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="mb-8 flex items-center gap-2.5 text-lg font-bold lg:hidden">
            <span className="rounded-xl bg-teal-600 p-2 text-white">
              <GraduationCap className="size-5" />
            </span>
            EduHub
          </div>

          {/* Mobile step pill */}
          <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-500/10 dark:text-teal-400 lg:hidden">
            <KeyRound className="size-3.5" />
            Step 3 of 3 · New password
          </span>

          <h2 className="mt-4 text-2xl font-bold tracking-tight">
            Set a new password
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Choose a new password for{" "}
            <span className="font-medium text-foreground">{email}</span>
          </p>

          <form
            onSubmit={handleSubmit(handlePassword)}
            className="mt-8 space-y-5"
          >
            {/* New password */}
            <div className="space-y-1.5">
              <label htmlFor="newPassword" className="text-sm font-medium">
                New password
              </label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter a new password"
                  aria-invalid={Boolean(errors.newPassword)}
                  className={cn(
                    "h-11 rounded-xl pl-4 pr-11 text-sm",
                    errors.newPassword && "border-destructive",
                  )}
                  {...register("newPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Hide new password" : "Show new password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.newPassword && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <CircleAlert className="size-3.5 shrink-0" />
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div className="space-y-1.5">
              <label
                htmlFor="confirmPassword"
                className="text-sm font-medium"
              >
                Confirm new password
              </label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat the new password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={cn(
                    "h-11 rounded-xl pl-4 pr-11 text-sm",
                    errors.confirmPassword && "border-destructive",
                  )}
                  {...register("confirmPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <CircleAlert className="size-3.5 shrink-0" />
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Strength + requirements */}
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-muted-foreground">
                  Password strength
                </span>
                <span className={cn("font-semibold", strength.tone)}>
                  {strength.label}
                </span>
              </div>

              <div aria-hidden className="mt-2 flex gap-1.5">
                {[0, 1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-colors duration-300",
                      bar < strength.score ? strength.bar : "bg-border",
                    )}
                  />
                ))}
              </div>

              <ul className="mt-3 space-y-2 border-t border-border pt-3">
                {checks.map((check) => (
                  <li
                    key={check.label}
                    className={cn(
                      "flex items-center gap-2 text-xs",
                      check.done
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground",
                    )}
                  >
                    {check.done ? (
                      <Check className="size-3.5 shrink-0" />
                    ) : (
                      <CircleAlert className="size-3.5 shrink-0" />
                    )}
                    {check.label}
                  </li>
                ))}
              </ul>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="h-11 w-full bg-teal-600 font-semibold text-white hover:bg-teal-500"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              {isLoading ? "Resetting…" : "Reset password"}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <CircleCheckBig className="size-4 shrink-0 text-teal-600 dark:text-teal-400" />
            Remembered it after all?
            <Link
              to="/signIn"
              className="inline-flex items-center gap-1 font-semibold text-teal-600 underline-offset-4 hover:underline dark:text-teal-400"
            >
              <ArrowLeft className="size-3.5" />
              Back to login
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default React.memo(ForgetNewPassword);
