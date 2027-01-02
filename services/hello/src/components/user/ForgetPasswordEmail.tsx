import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import {
  forgetPasswordScheema,
  type ForgetPasswordFormInputs,
} from "@/util/schemas/forgetPasswordScheema";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

interface Props {
  handlePage: (page: number) => void;
  handleEmail: (email: string) => void;
}

const STEPS = ["Email", "Verify code", "New password"];

const ForgetPasswordEmail: React.FC<Props> = ({ handlePage, handleEmail }) => {
  const [loading, setLoading] = useState(false);
  const { doRequest, err } = useRequest();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgetPasswordFormInputs>({
    resolver: zodResolver(forgetPasswordScheema),
  });

  const handleForget = (data: ForgetPasswordFormInputs) => {
    setLoading(true);
    doRequest({
      url: userRoutes.verifyEmail,
      method: "post",
      body: { email: data.email },
      onSuccess: () => {
        setLoading(false);
        toast.success("We've sent a verification code to your email");
        handlePage(2);
        handleEmail(data.email);
      },
    });
  };

  useEffect(() => {
    setLoading(false);
    err?.map((err) => toast.error(err.message));
  }, [err]);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-xl"
      >
        {/* brand bar */}
        <div className="flex items-center gap-2 border-b bg-muted/40 px-7 py-3">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-teal-600 text-white">
            <GraduationCap className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-bold tracking-tight">EduHub</span>
        </div>

        {/* gradient header */}
        <div className="relative bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950 px-8 py-7">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 0%, rgba(45,212,191,0.25), transparent 65%)",
            }}
          ></div>
          <div className="relative flex flex-col items-center text-center">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-teal-500/15 ring-1 ring-teal-400/30">
              <KeyRound className="h-5 w-5 text-teal-300" />
            </span>
            <p className="mt-3.5 text-xs font-semibold uppercase tracking-widest text-teal-300">
              Account recovery
            </p>
            <h1 className="mt-1 text-xl font-bold text-white">
              Forgot your password?
            </h1>
            <p className="mt-1.5 text-sm text-white/70">
              We'll help you get back into your account.
            </p>
          </div>
        </div>

        {/* body */}
        <div className="px-7 py-6">
          {/* step progress */}
          <div className="flex gap-2" aria-label="Progress">
            {STEPS.map((step, index) => (
              <div
                key={step}
                className="flex-1"
                aria-current={index === 0 ? "step" : undefined}
              >
                <div
                  className={cn(
                    "h-1 rounded-full",
                    index === 0 ? "bg-teal-600" : "bg-muted"
                  )}
                />
                <p
                  className={cn(
                    "mt-1.5 text-[11px] font-medium",
                    index === 0 ? "text-teal-600" : "text-muted-foreground"
                  )}
                >
                  {index + 1}. {step}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-sm text-muted-foreground">
            Enter the email address tied to your account and we'll send you a
            6-digit verification code.
          </p>

          <form
            onSubmit={handleSubmit(handleForget)}
            noValidate
            className="mt-5 space-y-4"
          >
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  disabled={loading}
                  aria-invalid={errors.email ? true : undefined}
                  className={cn(
                    "h-10 pl-9",
                    errors.email && "border-destructive"
                  )}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-10 w-full bg-teal-600 text-white hover:bg-teal-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending code...
                </>
              ) : (
                <>
                  Send reset code
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-5 border-t pt-4 text-center">
            <Link
              to="/signIn"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default React.memo(ForgetPasswordEmail);
