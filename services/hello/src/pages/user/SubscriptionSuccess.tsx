import React from "react";
import { NavLink } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CreditCard,
  Settings,
  type LucideIcon,
} from "lucide-react";

const NEXT_STEPS: { icon: LucideIcon; text: string }[] = [
  {
    icon: CreditCard,
    text: "Your plan is active and all benefits apply immediately",
  },
  {
    icon: BookOpen,
    text: "Unlock every course and resource included in your subscription",
  },
  {
    icon: Settings,
    text: "Upgrade, manage, or cancel anytime from your plans page",
  },
];

const SubscriptionSuccess = () => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* decorative background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-teal-500/12 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-emerald-500/12 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border bg-card shadow-sm"
      >
        {/* top accent strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />

        <div className="flex flex-col items-center px-6 py-8 text-center sm:px-10">
          {/* success icon */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 18,
              delay: 0.15,
            }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-50 ring-8 ring-teal-50/70"
          >
            <Check className="h-10 w-10 stroke-[3] text-teal-600" />
          </motion.div>

          <p className="mt-5 text-xs font-semibold tracking-widest text-teal-600 uppercase">
            Payment successful
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Your subscription is active
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Thanks for your purchase — your plan is now live and{" "}
            <span className="font-medium text-foreground">
              all benefits are available immediately
            </span>
            .
          </p>

          {/* what happens next */}
          <div className="mt-6 w-full rounded-xl border bg-muted/40 p-4 text-left">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              What happens next
            </p>
            <ul className="mt-3 space-y-2.5">
              {NEXT_STEPS.map((step, index) => (
                <motion.li
                  key={step.text}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.25 + index * 0.1 }}
                  className="flex items-start gap-2.5 text-sm"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                    <step.icon className="h-3 w-3" />
                  </span>
                  <span className="leading-snug text-muted-foreground">
                    {step.text}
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
              View my plans
              <ArrowRight className="h-4 w-4" />
            </NavLink>
            <NavLink
              to="/user/courses"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-muted"
            >
              <BookOpen className="h-4 w-4" />
              Browse courses
            </NavLink>
          </div>
        </div>

        {/* receipt note */}
        <div className="border-t bg-muted/40 px-6 py-3.5 text-center">
          <p className="text-xs text-muted-foreground">
            A receipt has been sent to your email. Manage or cancel your
            subscription at any time.
          </p>
        </div>
      </motion.div>

      <p className="relative mt-6 text-xs text-muted-foreground">
        Need to update your payment method?{" "}
        <NavLink
          to="/user/profile/settings"
          className="font-medium text-teal-600 underline-offset-2 hover:underline"
        >
          Change it in Settings
        </NavLink>
      </p>
    </div>
  );
};

export default React.memo(SubscriptionSuccess);
