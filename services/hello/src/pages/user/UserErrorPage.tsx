import React from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "motion/react"

const UserErrorPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md overflow-hidden rounded-2xl border bg-card text-center shadow-xl"
      >
        <div className="relative bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950 px-8 py-8">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 0%, rgba(45,212,191,0.25), transparent 65%)",
            }}
          ></div>
          <div className="relative flex flex-col items-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
              Error
            </p>
            <h1 className="mt-1 text-7xl font-extrabold leading-none tracking-tight text-white">
              404
            </h1>
            <p className="mt-3 text-lg font-semibold text-white">
              Page not found
            </p>
            <p className="mt-1.5 text-sm text-white/70">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 px-8 py-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
          >
            Go back
          </button>
          <NavLink
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-accent"
            to={"/"}
          >
            Back to home
          </NavLink>
        </div>
      </motion.div>
    </div>
  )
}

export default React.memo(UserErrorPage)
