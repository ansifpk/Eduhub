import React from "react"
import { NavLink } from "react-router-dom"
import { motion } from "motion/react"

const Faile = () => {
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
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500/15 ring-1 ring-red-500/30">
              <i className="bi bi-x-lg text-4xl text-red-400"></i>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-teal-300">
              Checkout
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              Payment failed
            </h1>
            <p className="mt-1.5 text-sm text-white/70">
              We couldn't complete your course purchase. You haven't been
              charged.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 px-8 py-6">
          <NavLink
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            to={"/user/profile/course"}
          >
            See your orders
          </NavLink>
          <NavLink
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-accent"
            to={"/user/courses"}
          >
            Browse courses
          </NavLink>
        </div>
      </motion.div>
    </div>
  )
}

export default React.memo(Faile)
