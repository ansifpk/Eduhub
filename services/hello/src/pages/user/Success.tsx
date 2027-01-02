import React from "react";
import { NavLink } from "react-router-dom";
import { motion } from "motion/react";
import { BookOpen, Library, Play, Search, Unlock } from "lucide-react";

const NEXT_STEPS = [
  {
    icon: Unlock,
    title: "Course unlocked",
    description: "Full access is available on your account right now.",
  },
  {
    icon: Library,
    title: "Saved to your library",
    description: "Find it anytime under your purchased courses.",
  },
  {
    icon: Play,
    title: "Start learning",
    description: "Jump straight into the first lesson whenever you're ready.",
  },
];

const Success = () => {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md overflow-hidden rounded-2xl border bg-card text-center shadow-xl"
      >
        <div className="relative bg-linear-to-br from-teal-950 via-slate-950 to-emerald-950 px-8 py-8">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 0%, rgba(45,212,191,0.25), transparent 65%)",
            }}
          ></div>
          <div className="relative flex flex-col items-center">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-500/30">
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full ring-1 ring-emerald-400/50"
                initial={{ scale: 1, opacity: 0.7 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              />
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="relative h-10 w-10 text-emerald-400"
                aria-hidden="true"
              >
                <motion.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
                />
              </svg>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-teal-300">
              Checkout
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              Payment successful
            </h1>
            <p className="mt-1.5 text-sm text-white/70">
              Your purchase went through — the course is unlocked and ready for
              you.
            </p>
          </div>
        </div>

        <ul className="space-y-4 px-8 py-6 text-left">
          {NEXT_STEPS.map(({ icon: Icon, title, description }, index) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.35 + index * 0.12 }}
              className="flex gap-3"
            >
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 ring-1 ring-teal-600/20">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {description}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>

        <div className="flex flex-col gap-3 border-t px-8 py-6">
          <NavLink
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            to="/user/profile/course"
          >
            <BookOpen className="h-4 w-4" />
            See your courses
          </NavLink>
          <NavLink
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-accent"
            to="/user/courses"
          >
            <Search className="h-4 w-4" />
            Browse more courses
          </NavLink>
        </div>
      </motion.div>
    </div>
  );
};

export default React.memo(Success);
