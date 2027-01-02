import React from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "../../components/ui/input-otp";
import useRequest from "@/hooks/useRequest";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { otpScheema, type OtpFormInputs } from "@/util/schemas/otpScheema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import userRoutes from "@/service/endPoints/userEndPoints";
import { Button } from "../../components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  Clock,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

interface Props {
  email: string;
  handlePage: (page: number) => void;
}

const STEPS = [
  { label: "Verify your email", hint: "We send a code to your inbox" },
  { label: "Enter the code", hint: "6-digit verification code" },
  { label: "Set new password", hint: "Choose a strong password" },
];

const CURRENT_STEP = 1; // zero-based index of this screen

const VerifyOtp: React.FC<Props> = ({ email, handlePage }) => {
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [second, setSecond] = useState(59);
  const [minutes, setMinute] = useState(1);
  const { doRequest, err } = useRequest();

  const {
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OtpFormInputs>({
    resolver: zodResolver(otpScheema),
  });

  const onSubmit = async (data: OtpFormInputs) => {
    setLoading(true);

    doRequest({
      url: userRoutes.verifyPassOtp,
      body: { email: email, otp: data.otp },
      method: "post",
      onSuccess: () => {
        handlePage(3);
        toast.success("Email verified successfully");
        setLoading(false);
      },
    });
  };

  useEffect(() => {
    const intervel = setInterval(() => {
      if (second > 0) {
        setSecond(second - 1);
      }
      if (second === 0) {
        if (minutes === 0) {
          clearInterval(intervel);
        } else {
          setSecond(59);
          setMinute(minutes - 1);
        }
      }
    }, 1000);
    return () => {
      clearInterval(intervel);
    };
  }, [second]);

  const resentOTP = async () => {
    setResendLoading(true);
    await doRequest({
      url: userRoutes.resentOtp,
      method: "post",
      body: { email: email },
      onSuccess: () => {
        setResendLoading(false);
        setSecond(59);
        setMinute(1);
        toast.success("Resnt OTP Sent to Your Mail");
      },
    });
  };

  useEffect(() => {
    setLoading(false);
    err?.map((err) => toast.error(err.message));
  }, [err]);

  const isExpired = minutes === 0 && second === 0;
  const pad = (value: number) => (value < 10 ? `0${value}` : value);

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* decorative background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-teal-500/12 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid w-full max-w-3xl overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-2"
      >
        {/* ── Brand / steps panel ─────────────────────────────── */}
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950 p-8 text-white md:flex">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 15% 0%, rgba(45,212,191,0.28), transparent 60%)",
            }}
          ></div>

          <div className="relative">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-sm font-black text-white shadow-lg shadow-teal-500/20">
                E
              </span>
              <span className="text-lg font-bold tracking-tight">EduHub</span>
            </div>

            <h2 className="mt-8 text-2xl font-extrabold tracking-tight">
              Reset your password
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-teal-100/80">
              For your security, we need to verify it's you before you choose a
              new password.
            </p>

            <ol className="mt-8 space-y-5">
              {STEPS.map((step, index) => {
                const isDone = index < CURRENT_STEP;
                const isCurrent = index === CURRENT_STEP;
                return (
                  <li key={step.label} className="flex items-start gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isDone
                          ? "bg-teal-500 text-slate-950"
                          : isCurrent
                            ? "bg-white/10 text-white ring-2 ring-teal-400"
                            : "bg-white/5 text-white/40 ring-1 ring-white/15"
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          isCurrent
                            ? "text-white"
                            : isDone
                              ? "text-teal-100/90"
                              : "text-white/40"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p
                        className={`text-xs ${
                          isCurrent ? "text-teal-200/70" : "text-white/40"
                        }`}
                      >
                        {step.hint}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <p className="relative text-xs text-teal-100/60">
            The code expires after 2 minutes to keep your account secure.
          </p>
        </div>

        {/* ── OTP form panel ──────────────────────────────────── */}
        <div className="flex flex-col justify-center p-6 sm:p-8">
          {/* mobile brand */}
          <div className="mb-6 flex items-center gap-2.5 md:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-400 to-emerald-600 text-xs font-black text-white">
              E
            </span>
            <span className="text-base font-bold tracking-tight">EduHub</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-teal-100">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-widest text-teal-600 uppercase">
                Step 2 of 3
              </p>
              <h1 className="text-xl font-extrabold tracking-tight">
                Verify your email
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Enter the 6-digit verification code we sent to:
          </p>
          <div className="mt-2.5 inline-flex max-w-full items-center gap-2 self-start rounded-full border bg-muted/60 px-3.5 py-1.5">
            <Mail className="h-3.5 w-3.5 shrink-0 text-teal-600" />
            <span className="truncate text-xs font-semibold">{email}</span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <InputOTP
                  onChange={(value) => setValue("otp", value)}
                  maxLength={6}
                  pattern={REGEXP_ONLY_DIGITS}
                  aria-label="Verification code"
                  autoFocus
                  containerClassName="gap-2"
                >
                  <InputOTPGroup>
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="h-11 w-11 border-border text-base first:rounded-l-lg last:rounded-r-lg data-[active=true]:border-teal-500 data-[active=true]:ring-teal-500/20"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
                {errors.otp && (
                  <p className="text-sm text-destructive">
                    {errors.otp.message}
                  </p>
                )}
              </div>

              {/* countdown */}
              <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock
                    className={`h-3.5 w-3.5 ${
                      isExpired ? "text-destructive" : ""
                    }`}
                  />
                  {isExpired ? "Code expired" : "Code expires in"}
                </span>
                <span
                  className={`font-mono text-sm font-bold tabular-nums ${
                    isExpired ? "text-destructive" : "text-foreground"
                  }`}
                >
                  {pad(minutes)}:{pad(second)}
                </span>
              </div>

              {/* resend — only once the code has expired */}
              {isExpired && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={resendLoading}
                  onClick={resentOTP}
                  className="w-full cursor-pointer"
                >
                  {resendLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Resend code
                    </>
                  )}
                </Button>
              )}

              <Button
                type="submit"
                disabled={loading || isExpired}
                className="h-11 w-full cursor-pointer bg-teal-600 text-white hover:bg-teal-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Verify code
                  </>
                )}
              </Button>

              <span className="block text-center text-sm">
                <Link
                  to={"/signIn"}
                  className="inline-flex items-center gap-1.5 font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Login
                </Link>
              </span>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default React.memo(VerifyOtp);
