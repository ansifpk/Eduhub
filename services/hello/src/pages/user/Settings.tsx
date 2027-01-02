import type { IUser } from "@/@types/userType";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import {
  Check,
  ChevronRight,
  CircleAlert,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Pencil,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import {
  resetPasswordScheema,
  type ResetPasswordFormInputs,
} from "@/util/schemas/resetPasswordScheema";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import ProfileNavbar from "../../components/user/ProfileNavbar";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SECURITY_TIPS = [
  "Use a password you don't use on any other site.",
  "Longer is stronger — mix letters, numbers and symbols.",
  "We only ever store a one-way hash, never plain text.",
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
/*  Password field                                                     */
/* ------------------------------------------------------------------ */

interface PasswordFieldProps {
  id: "currentPassword" | "newPassword" | "confirmPassword";
  label: string;
  hint?: string;
  placeholder: string;
  autoComplete: string;
  show: boolean;
  onToggle: () => void;
  error?: string;
  register: UseFormRegisterReturn;
}

const PasswordField = ({
  id,
  label,
  hint,
  placeholder,
  autoComplete,
  show,
  onToggle,
  error,
  register,
}: PasswordFieldProps) => (
  <div className="space-y-1.5">
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>

    <div className="relative">
      <Input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={cn("h-11 rounded-xl pl-4 pr-11 text-sm", error && "border-destructive")}
        {...register}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>

    {error && (
      <p className="flex items-center gap-1.5 text-xs text-destructive">
        <CircleAlert className="size-3.5 shrink-0" />
        {error}
      </p>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const Settings = () => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const userId = useSelector((state: IUser) => state._id);
  const name = useSelector((state: IUser) => state.name);
  const email = useSelector((state: IUser) => state.email);
  const image = useSelector((state: { [key: string]: string }) => state.image);
  const { doRequest, err } = useRequest();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordFormInputs>({
    resolver: zodResolver(resetPasswordScheema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const currentPassword = watch("currentPassword");
  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");

  const strength = getStrength(newPassword);
  const checks = [
    {
      label: "Between 6 and 20 characters",
      done: newPassword.length >= 6 && newPassword.length <= 20,
    },
    {
      label: "Different from your current password",
      done: newPassword.length > 0 && newPassword !== currentPassword,
    },
    {
      label: "Both entries match",
      done: newPassword.length > 0 && newPassword === confirmPassword,
    },
  ];

  /* --------------------------- handlers -------------------------- */
  useEffect(() => {
    err?.map((error) => toast.error(error.message));
  }, [err]);

  const review = async () => {
    const valid = await trigger();
    if (valid) setDialogOpen(true);
  };

  const handleReset = () => {
    reset();
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void review();
  };

  const handleEdit = async (data: ResetPasswordFormInputs) => {
    setSubmitting(true);
    try {
      await doRequest({
        url: `${userRoutes.resetPassword}/${userId}`,
        body: {
          password: data.currentPassword,
          newPassword: data.newPassword,
          conPassword: data.confirmPassword,
        },
        method: "patch",
        onSuccess: () => {
          reset();
          toast.success("Your password has been updated");
        },
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------------------- render --------------------------- */
  return (
    <div>
      <Header />
      <div className="w-full">
        <ProfileNavbar value="Settings" />

        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          {/* ------------------------- Hero ------------------------- */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-teal-500 to-emerald-600 px-6 py-8 text-white sm:px-10 sm:py-10">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full bg-white/10"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-24 right-40 size-44 rounded-full bg-white/10"
            />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                  <ShieldCheck className="size-3.5" />
                  Account security
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Account settings
                </h1>
                <p className="mt-2 text-sm text-white/80 sm:text-base">
                  Manage how you sign in and keep your account protected.
                </p>
              </div>

              <ShieldCheck
                className="hidden size-28 shrink-0 text-white/25 sm:block"
                strokeWidth={1.25}
              />
            </div>
          </section>

          {/* ------------------------- Grid ------------------------- */}
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[300px_1fr]">
            {/* -------------------- Sidebar -------------------- */}
            <div className="flex flex-col gap-6 lg:sticky lg:top-20">
              {/* Account */}
              <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex items-center gap-3">
                  <Avatar className="size-12">
                    <AvatarImage
                      src={image || undefined}
                      alt={name || "Profile photo"}
                    />
                    <AvatarFallback className="bg-teal-600 text-sm font-bold text-white">
                      {(name || email || "?").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {name || "Eduhub learner"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {email}
                    </p>
                  </div>
                </div>

                <nav className="mt-4 flex flex-col border-t border-border pt-2">
                  <Link
                    to="/user/profile"
                    className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium transition-colors hover:bg-accent"
                  >
                    <Pencil className="size-4 text-muted-foreground" />
                    Edit profile
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                  </Link>
                  <Link
                    to="/user/changeEmail"
                    className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium transition-colors hover:bg-accent"
                  >
                    <Mail className="size-4 text-muted-foreground" />
                    Change email
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                  </Link>
                </nav>
              </section>

              {/* Tips */}
              <section className="rounded-2xl border border-dashed border-border bg-card p-5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Lock className="size-4 text-teal-600 dark:text-teal-400" />
                  Security tips
                </div>
                <ul className="mt-3 space-y-2.5">
                  {SECURITY_TIPS.map((tip) => (
                    <li
                      key={tip}
                      className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* ----------------- Change password ----------------- */}
            <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
              <header className="flex items-start gap-3 border-b border-border p-5 sm:p-6">
                <span className="rounded-xl bg-teal-50 p-2.5 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                  <KeyRound className="size-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold">Change password</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Pick something you don&apos;t use anywhere else. It must be
                    between 6 and 20 characters.
                  </p>
                </div>
              </header>

              <form onSubmit={onSubmit} className="space-y-5 p-5 sm:p-6">
                <PasswordField
                  id="currentPassword"
                  label="Current password"
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                  show={showCurrent}
                  onToggle={() => setShowCurrent((value) => !value)}
                  error={errors.currentPassword?.message}
                  register={register("currentPassword")}
                />

                <PasswordField
                  id="newPassword"
                  label="New password"
                  hint="6–20 characters"
                  placeholder="Enter a new password"
                  autoComplete="new-password"
                  show={showNew}
                  onToggle={() => setShowNew((value) => !value)}
                  error={errors.newPassword?.message}
                  register={register("newPassword")}
                />

                <PasswordField
                  id="confirmPassword"
                  label="Confirm new password"
                  placeholder="Repeat the new password"
                  autoComplete="new-password"
                  show={showConfirm}
                  onToggle={() => setShowConfirm((value) => !value)}
                  error={errors.confirmPassword?.message}
                  register={register("confirmPassword")}
                />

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

                {/* Actions */}
                <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                    Stored as a one-way hash — never in plain text.
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={submitting}
                      onClick={handleReset}
                      className="h-11 px-6 font-semibold"
                    >
                      <RotateCcw className="size-4" />
                      Reset
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="h-11 bg-teal-600 px-6 font-semibold text-white hover:bg-teal-500"
                    >
                      {submitting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <KeyRound className="size-4" />
                      )}
                      {submitting ? "Updating…" : "Update password"}
                    </Button>
                  </div>
                </div>
              </form>
            </section>
          </div>
        </main>
      </div>

      {/* -------------------- Confirmation -------------------- */}
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Update your password?</AlertDialogTitle>
            <AlertDialogDescription>
              Your current password will stop working immediately. You&apos;ll
              need the new one the next time you sign in.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleSubmit(handleEdit)()}
              className="bg-teal-600 font-semibold text-white hover:bg-teal-500"
            >
              Yes, update it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
};

export default React.memo(Settings);
