import React from "react";
import { NavLink } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  CreditCard,
  RotateCcw,
  ShieldCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";

const REASONS: { icon: LucideIcon; text: string }[] = [
  {
    icon: CreditCard,
    text: "Your bank declined the transaction or flagged it as unusual",
  },
  {
    icon: ShieldCheck,
    text: "The card is expired, out of funds, or not supported for online payments",
  },
  {
    icon: RotateCcw,
    text: "A daily limit or security hold blocked the payment",
  },
];

const SubscriptionFaile = () => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* decorative background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-red-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border bg-card shadow-sm"
      >
        {/* top accent strip */}
        <div className="h-1.5 w-full bg-linear-to-r from-red-500 via-rose-500 to-red-600" />

        <div className="flex flex-col items-center px-6 py-8 text-center sm:px-10">
          {/* failure icon */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 18,
              delay: 0.15,
            }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/70"
          >
            <XCircle className="h-10 w-10 text-red-600" />
          </motion.div>

          <p className="mt-5 text-xs font-semibold tracking-widest text-red-600 uppercase">
            Payment failed
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Your subscription wasn't completed
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            We couldn't process the payment for your subscription.{" "}
            <span className="font-medium text-foreground">
              No money was deducted
            </span>{" "}
            — your card has not been charged.
          </p>

          {/* common causes */}
          <div className="mt-6 w-full rounded-xl border bg-muted/40 p-4 text-left">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              This usually happens when
            </p>
            <ul className="mt-3 space-y-2.5">
              {REASONS.map((reason, index) => (
                <motion.li
                  key={reason.text}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.25 + index * 0.1 }}
                  className="flex items-start gap-2.5 text-sm"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <reason.icon className="h-3 w-3" />
                  </span>
                  <span className="leading-snug text-muted-foreground">
                    {reason.text}
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* actions */}
          <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <NavLink
              to="/user/profile/plan"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700"
            >
              <RotateCcw className="h-4 w-4" />
              Try again
            </NavLink>
            <NavLink
              to="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </NavLink>
          </div>
        </div>

        {/* refund note */}
        <div className="border-t bg-muted/40 px-6 py-3.5 text-center">
          <p className="text-xs text-muted-foreground">
            If an amount was deducted, it will be reversed to your account
            within 5–7 business days.
          </p>
        </div>
      </motion.div>

      <p className="relative mt-6 text-xs text-muted-foreground">
        Need help?{" "}
        <NavLink
          to="/user/profile"
          className="font-medium text-teal-600 underline-offset-2 hover:underline"
        >
          Contact support from your profile
        </NavLink>
      </p>
    </div>
  );
};

export default React.memo(SubscriptionFaile);
