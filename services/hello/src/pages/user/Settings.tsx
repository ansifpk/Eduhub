import type { IUser } from "@/@types/userType";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import ProfileNavbar from "../../components/user/ProfileNavbar";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import {
  resetPasswordScheema,
  type ResetPasswordFormInputs,
} from "@/util/schemas/resetPasswordScheema";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { useForm, type UseFormRegister } from "react-hook-form";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  CheckCircle2,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Lightbulb,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

const scorePassword = (value: string): number => {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return Math.min(score, 4);
};

const STRENGTH_LEVELS = [
  { label: "Enter a password", bar: "", text: "text-muted-foreground" },
  { label: "Weak", bar: "bg-red-500", text: "text-red-600" },
  { label: "Fair", bar: "bg-amber-500", text: "text-amber-600" },
  { label: "Good", bar: "bg-teal-500", text: "text-teal-600" },
  { label: "Strong", bar: "bg-emerald-600", text: "text-emerald-600" },
];

const SECURITY_TIPS = [
  {
    icon: KeyRound,
    title: "Make it unique",
    description:
      "Use a password you don't reuse on any other website or app.",
  },
  {
    icon: Sparkles,
    title: "Mix it up",
    description:
      "Combine upper and lower case letters with numbers and symbols.",
  },
  {
    icon: ShieldCheck,
    title: "Keep it private",
    description:
      "EduHub staff will never ask for your password over email or chat.",
  },
  {
    icon: RefreshCw,
    title: "Refresh it occasionally",
    description: "Update your password if you suspect someone else knows it.",
  },
];

type PasswordFieldProps = {
  id: keyof ResetPasswordFormInputs;
  label: string;
  placeholder: string;
  autoComplete: string;
  visible: boolean;
  onToggle: () => void;
  register: UseFormRegister<ResetPasswordFormInputs>;
  error?: string;
  footer?: React.ReactNode;
};

const PasswordField = ({
  id,
  label,
  placeholder,
  autoComplete,
  visible,
  onToggle,
  register,
  error,
  footer,
}: PasswordFieldProps) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="text-sm font-medium">
      {label}
    </label>
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        className={cn("pr-10", error && "border-destructive")}
        {...register(id)}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
    {footer}
    {error && <p className="text-sm text-destructive">{error}</p>}
  </div>
);

const StrengthMeter = ({ value }: { value: string }) => {
  const strength = scorePassword(value);
  const level = STRENGTH_LEVELS[strength];

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              step <= strength ? level.bar : "bg-muted"
            )}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Password strength</span>
        <span className={cn("font-medium", level.text)}>{level.label}</span>
      </div>
    </div>
  );
};

const PasswordRequirements = ({
  value,
  match,
}: {
  value: string;
  match: boolean;
}) => {
  const rules = [
    {
      met: value.length >= 6 && value.length <= 20,
      text: "Between 6 and 20 characters",
    },
    { met: value.length > 0 && match, text: "Both passwords match" },
  ];

  return (
    <ul className="grid gap-1.5 pt-2 sm:grid-cols-2">
      {rules.map((rule) => (
        <li
          key={rule.text}
          className={cn(
            "flex items-center gap-1.5 text-xs",
            rule.met ? "text-teal-600" : "text-muted-foreground"
          )}
        >
          {rule.met ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Circle className="h-3.5 w-3.5 shrink-0" />
          )}
          {rule.text}
        </li>
      ))}
    </ul>
  );
};

const Settings = () => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const userId = useSelector((state: IUser) => state._id);
  const { doRequest, err } = useRequest();
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormInputs>({
    resolver: zodResolver(resetPasswordScheema),
    mode: "onTouched",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword", "");
  const confirmPassword = watch("confirmPassword", "");

  const openConfirmation = handleSubmit(() => setConfirmOpen(true));

  const submitPassword = handleSubmit(async (data) => {
    setSubmitting(true);
    await doRequest({
      url: `${userRoutes.resetPassword}/${userId}`,
      body: {
        password: data.currentPassword,
        newPassword: data.newPassword,
        conPassword: data.confirmPassword,
      },
      method: "patch",
      onSuccess: () => {
        setValue("currentPassword", "");
        setValue("newPassword", "");
        setValue("confirmPassword", "");
        clearErrors();
        toast.success("Your password has been updated successfully");
      },
    });
    setConfirmOpen(false);
    setSubmitting(false);
  });

  const resetFields = () => {
    setValue("currentPassword", "");
    setValue("newPassword", "");
    setValue("confirmPassword", "");
    clearErrors();
  };

  useEffect(() => {
    err?.map((error) => toast.error(error.message));
  }, [err]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="flex flex-1 flex-col">
        <ProfileNavbar value="Settings" />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600">
              Settings
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
              Account security
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage how you sign in to EduHub and keep your account protected.
            </p>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row">
            <motion.aside
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:w-64 lg:shrink-0"
            >
              <div className="lg:sticky lg:top-6">
                <nav
                  aria-label="Settings sections"
                  className="rounded-2xl border bg-card p-2 shadow-sm"
                >
                  <p className="px-3 pb-1.5 pt-2.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Sections
                  </p>
                  <ul className="space-y-1">
                    <li>
                      <a
                        href="#password"
                        aria-current="location"
                        className="flex items-center gap-2.5 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white shadow-sm"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Password &amp; security
                      </a>
                    </li>
                    <li>
                      <a
                        href="#tips"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <Lightbulb className="h-4 w-4" />
                        Security tips
                      </a>
                    </li>
                  </ul>

                  <div className="my-2 border-t" />

                  <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Related
                  </p>
                  <ul className="space-y-1">
                    <li>
                      <NavLink
                        to="/user/profile"
                        className="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <User className="h-4 w-4" />
                        Edit profile
                        <ChevronRight className="ml-auto h-4 w-4 opacity-50 transition-transform group-hover:translate-x-0.5" />
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/user/changeEmail"
                        className="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <Mail className="h-4 w-4" />
                        Change email
                        <ChevronRight className="ml-auto h-4 w-4 opacity-50 transition-transform group-hover:translate-x-0.5" />
                      </NavLink>
                    </li>
                  </ul>
                </nav>
              </div>
            </motion.aside>

            <div className="min-w-0 flex-1 space-y-6">
              <motion.section
                id="password"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 }}
                className="scroll-mt-24 overflow-hidden rounded-2xl border bg-card shadow-sm"
              >
                <form onSubmit={openConfirmation}>
                  <div className="border-b px-6 py-5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 ring-1 ring-teal-600/20">
                        <KeyRound className="h-4 w-4" />
                      </span>
                      <div>
                        <h2 className="text-lg font-bold">Change password</h2>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          Choose a strong password you haven't used before.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5 p-6">
                    <PasswordField
                      id="currentPassword"
                      label="Current password"
                      placeholder="Enter your current password"
                      autoComplete="current-password"
                      visible={showCurrent}
                      onToggle={() => setShowCurrent((prev) => !prev)}
                      register={register}
                      error={errors.currentPassword?.message}
                    />

                    <PasswordField
                      id="newPassword"
                      label="New password"
                      placeholder="Enter your new password"
                      autoComplete="new-password"
                      visible={showNew}
                      onToggle={() => setShowNew((prev) => !prev)}
                      register={register}
                      error={errors.newPassword?.message}
                      footer={
                        <>
                          <StrengthMeter value={newPassword} />
                          <PasswordRequirements
                            value={newPassword}
                            match={
                              newPassword.length > 0 &&
                              newPassword === confirmPassword
                            }
                          />
                        </>
                      }
                    />

                    <PasswordField
                      id="confirmPassword"
                      label="Confirm new password"
                      placeholder="Re-enter your new password"
                      autoComplete="new-password"
                      visible={showConfirm}
                      onToggle={() => setShowConfirm((prev) => !prev)}
                      register={register}
                      error={errors.confirmPassword?.message}
                      footer={
                        confirmPassword.length > 0 ? (
                          newPassword === confirmPassword ? (
                            <p className="flex items-center gap-1.5 pt-1 text-xs text-teal-600">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Passwords match
                            </p>
                          ) : (
                            <p className="flex items-center gap-1.5 pt-1 text-xs text-destructive">
                              <Circle className="h-3.5 w-3.5" />
                              Passwords don't match yet
                            </p>
                          )
                        ) : undefined
                      }
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/40 px-6 py-4">
                    <p className="text-xs text-muted-foreground">
                      All three fields are required to update your password.
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetFields}
                        disabled={submitting}
                      >
                        Reset
                      </Button>
                      <Button
                        type="button"
                        onClick={() => openConfirmation()}
                        disabled={submitting}
                        className="bg-teal-600 text-white hover:bg-teal-700"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Updating...
                          </>
                        ) : (
                          "Update password"
                        )}
                      </Button>
                    </div>
                  </div>

                  <AlertDialog
                    open={confirmOpen}
                    onOpenChange={(open) => {
                      if (!submitting) setConfirmOpen(open);
                    }}
                  >
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Update your password?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          You will use this new password the next time you sign
                          in to EduHub.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={submitPassword}
                          disabled={submitting}
                          className="cursor-pointer rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                        >
                          {submitting ? "Updating..." : "Yes, update password"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </form>
              </motion.section>

              <motion.section
                id="tips"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 }}
                className="scroll-mt-24 overflow-hidden rounded-2xl border bg-card shadow-sm"
              >
                <div className="border-b px-6 py-5">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 ring-1 ring-teal-600/20">
                      <Lightbulb className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold">Security tips</h2>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        Simple habits that keep your EduHub account safe.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-5 p-6 sm:grid-cols-2">
                  {SECURITY_TIPS.map(({ icon: Icon, title, description }) => (
                    <div key={title} className="flex gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 ring-1 ring-teal-600/20">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{title}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default React.memo(Settings);
