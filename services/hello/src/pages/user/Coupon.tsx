import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgePercent,
  CalendarDays,
  Check,
  CheckCheck,
  CircleCheckBig,
  Copy,
  Gift,
  Search,
  Sparkles,
  Tag,
  TicketPercent,
  Timer,
  type LucideIcon,
} from "lucide-react";

import type { ICoupon } from "@/@types/couponType";
import type { IUser } from "@/@types/userType";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  staggerContainer,
  staggerItem,
} from "@/components/motions/StaggerGroup";
import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import ProfileNavbar from "../../components/user/ProfileNavbar";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

type CouponStatus = "active" | "expired" | "used";
type StatusFilter = CouponStatus | "all";

const DAY_MS = 24 * 60 * 60 * 1000;

const STATUS_META: Record<
  CouponStatus,
  { label: string; badge: string; panel: string; dot: string }
> = {
  active: {
    label: "Active",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
    panel: "bg-gradient-to-br from-teal-500 via-teal-600 to-emerald-600",
    dot: "bg-emerald-500",
  },
  expired: {
    label: "Expired",
    badge:
      "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400",
    panel: "bg-gradient-to-br from-rose-400 to-rose-600",
    dot: "bg-rose-500",
  },
  used: {
    label: "Used",
    badge:
      "border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-500/30 dark:bg-slate-500/10 dark:text-slate-400",
    panel: "bg-gradient-to-br from-slate-400 to-slate-600",
    dot: "bg-slate-500",
  },
};

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "expired", label: "Expired" },
  { key: "used", label: "Used" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const getStatus = (coupon: ICoupon, userId: string, now: Date): CouponStatus => {
  if (coupon.users.includes(userId)) return "used";
  if (now > new Date(coupon.expiryDate)) return "expired";
  return "active";
};

const getDaysLeft = (expiryDate: string, now: Date) =>
  Math.ceil((new Date(expiryDate).getTime() - now.getTime()) / DAY_MS);

const getEndsLabel = (daysLeft: number) => {
  if (daysLeft <= 0) return "Ends today";
  if (daysLeft === 1) return "Ends in 1 day";
  return `Ends in ${daysLeft} days`;
};

const getCouponKey = (coupon: ICoupon) => coupon._id ?? coupon.couponCode;

/* ------------------------------------------------------------------ */
/*  Coupon card                                                        */
/* ------------------------------------------------------------------ */

interface CouponCardProps {
  coupon: ICoupon;
  status: CouponStatus;
  copied: boolean;
  onCopy: (coupon: ICoupon) => void;
}

const CouponCard = ({ coupon, status, copied, onCopy }: CouponCardProps) => {
  const meta = STATUS_META[status];
  const daysLeft = getDaysLeft(coupon.expiryDate, new Date());

  return (
    <article className="relative flex h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Discount panel */}
      <div
        className={cn(
          "relative flex w-28 shrink-0 flex-col items-center justify-center gap-1.5 text-white sm:w-32",
          meta.panel,
        )}
      >
        <span className="flex items-start">
          <span className="text-3xl font-extrabold leading-none tabular-nums sm:text-4xl">
            {coupon.offer}
          </span>
          <span className="text-base font-bold leading-none sm:text-lg">%</span>
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.25em] opacity-90">
          off
        </span>
        <TicketPercent className="size-5 opacity-70" />

        {/* Ticket notches */}
        <span
          aria-hidden
          className="absolute right-0 top-0 size-5 translate-x-1/2 -translate-y-1/2 rounded-full bg-card"
        />
        <span
          aria-hidden
          className="absolute bottom-0 right-0 size-5 translate-x-1/2 translate-y-1/2 rounded-full bg-card"
        />
      </div>

      {/* Details */}
      <div className="flex min-w-0 flex-1 flex-col gap-3 border-l border-dashed border-border p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-[15px] font-semibold leading-snug">
            {coupon.title}
          </h3>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
              meta.badge,
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full",
                meta.dot,
                status === "active" && "animate-pulse",
              )}
            />
            {meta.label}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {coupon.description}
        </p>

        {/* Code + copy */}
        <div className="mt-auto flex items-center justify-between gap-2 rounded-xl border border-dashed border-teal-200 bg-teal-50/60 px-3 py-2 dark:border-teal-500/30 dark:bg-teal-500/10">
          <code className="min-w-0 flex-1 break-all font-mono text-sm font-bold tracking-wide text-teal-700 dark:text-teal-400">
            {coupon.couponCode}
          </code>
          <Button
            size="sm"
            variant={status === "active" ? "default" : "outline"}
            disabled={status !== "active"}
            onClick={() => onCopy(coupon)}
            aria-label={
              copied
                ? "Coupon code copied"
                : `Copy coupon code ${coupon.couponCode}`
            }
            className={cn(
              "shrink-0 gap-1.5 px-3 text-xs font-semibold",
              status === "active" &&
                !copied &&
                "bg-teal-600 text-white hover:bg-teal-500",
              copied && "bg-emerald-600 text-white hover:bg-emerald-600",
            )}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        {/* Validity */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 shrink-0" />
            {formatDate(coupon.startingDate)} — {formatDate(coupon.expiryDate)}
          </span>
          {status === "active" && (
            <span
              className={cn(
                "font-semibold",
                daysLeft <= 1
                  ? "text-rose-500"
                  : daysLeft <= 3
                    ? "text-amber-500"
                    : "text-teal-600 dark:text-teal-400",
              )}
            >
              {getEndsLabel(daysLeft)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

const CouponSkeleton = () => (
  <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={index}
        className="flex overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      >
        <Skeleton className="w-28 shrink-0 rounded-none sm:w-32" />
        <div className="flex-1 space-y-3 p-4 sm:p-5">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-9 w-full rounded-xl" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const Coupon = () => {
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const copyTimer = useRef<number | null>(null);

  const userId = useSelector((state: IUser) => state._id);
  const navigate = useNavigate();
  const { doRequest, err } = useRequest();

  /* ----------------------------- data ----------------------------- */
  useEffect(() => {
    let mounted = true;

    const fetchCoupons = async () => {
      setLoading(true);
      await doRequest({
        url: userRoutes.coupons,
        body: {},
        method: "get",
        onSuccess: (res) => {
          if (mounted) setCoupons(res?.coupons ?? []);
        },
      });
      if (mounted) setLoading(false);
    };

    fetchCoupons();

    return () => {
      mounted = false;
    };
  }, [retryKey]);

  useEffect(() => {
    err?.map((error) => toast.error(error.message));
  }, [err]);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  /* --------------------------- derived ---------------------------- */
  const now = new Date();
  const startedCoupons = coupons.filter(
    (coupon) => now >= new Date(coupon.startingDate),
  );
  const entries = startedCoupons.map((coupon) => ({
    coupon,
    status: getStatus(coupon, userId, now),
  }));

  const countOf = (status: StatusFilter) =>
    status === "all"
      ? entries.length
      : entries.filter((entry) => entry.status === status).length;

  const maxOffer = entries.reduce(
    (max, entry) =>
      entry.status === "active"
        ? Math.max(max, Number(entry.coupon.offer) || 0)
        : max,
    0,
  );

  const needle = query.trim().toLowerCase();
  const visibleEntries = entries.filter(({ coupon, status }) => {
    if (filter !== "all" && status !== filter) return false;
    if (!needle) return true;
    return (
      coupon.title.toLowerCase().includes(needle) ||
      coupon.couponCode.toLowerCase().includes(needle) ||
      coupon.description.toLowerCase().includes(needle)
    );
  });

  const statCards: {
    label: string;
    value: number;
    icon: LucideIcon;
    iconClass: string;
  }[] = [
    {
      label: "Total coupons",
      value: entries.length,
      icon: Tag,
      iconClass:
        "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
    },
    {
      label: "Active",
      value: countOf("active"),
      icon: CircleCheckBig,
      iconClass:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    {
      label: "Redeemed",
      value: countOf("used"),
      icon: CheckCheck,
      iconClass:
        "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
    },
    {
      label: "Expired",
      value: countOf("expired"),
      icon: Timer,
      iconClass:
        "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    },
  ];

  /* --------------------------- handlers --------------------------- */
  const handleCopy = async (coupon: ICoupon) => {
    try {
      await navigator.clipboard.writeText(coupon.couponCode);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      setCopiedId(getCouponKey(coupon));
      copyTimer.current = window.setTimeout(() => setCopiedId(null), 2000);
      toast.success("Coupon code copied");
    } catch {
      toast.error("Could not copy the code");
    }
  };

  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  /* ---------------------------- render ---------------------------- */
  return (
    <div>
      <Header />
      <div className="w-full">
        <ProfileNavbar value="Coupons" />

        <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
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
                  <Sparkles className="size-3.5" />
                  Eduhub rewards
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Save more on every course
                </h1>
                <p className="mt-2 text-sm text-white/80 sm:text-base">
                  Copy an exclusive code and paste it at checkout to lock in
                  your discount before it expires.
                </p>
                {maxOffer > 0 && (
                  <p className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                    <BadgePercent className="size-4" />
                    Save up to {maxOffer}% right now
                  </p>
                )}
              </div>

              <TicketPercent
                className="hidden size-28 shrink-0 text-white/25 sm:block"
                strokeWidth={1.25}
              />
            </div>
          </section>

          {/* ---------------------- Loading ------------------------ */}
          {loading && <CouponSkeleton />}

          {/* ------------------------ Error ------------------------ */}
          {!loading && err && coupons.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="rounded-2xl bg-rose-50 p-4 text-rose-500 dark:bg-rose-500/10">
                <Timer className="size-6" />
              </span>
              <div>
                <h2 className="text-base font-semibold">
                  We couldn&apos;t load your coupons
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {err?.[0]?.message ??
                    "Something went wrong on our side. Please try again."}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => setRetryKey((key) => key + 1)}
              >
                Try again
              </Button>
            </div>
          )}

          {/* ------------------- Nothing to show ------------------- */}
          {!loading && !err && coupons.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="rounded-2xl bg-teal-50 p-4 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                <Gift className="size-7" />
              </span>
              <div>
                <h2 className="text-lg font-semibold">
                  No coupons available yet
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  We&apos;re always cooking up new deals — check back soon.
                </p>
              </div>
              <Button
                onClick={() => navigate("/user/courses")}
                className="bg-teal-600 text-white hover:bg-teal-500"
              >
                Browse courses
                <ArrowRight className="size-4" />
              </Button>
            </div>
          )}

          {/* ------------------- Stats + toolbar ------------------- */}
          {!loading && entries.length > 0 && (
            <>
              <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {statCards.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                        {stat.label}
                      </span>
                      <span className={cn("rounded-lg p-2", stat.iconClass)}>
                        <stat.icon className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-2xl font-bold tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </section>

              <section className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Your coupons
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {visibleEntries.length} of {entries.length}{" "}
                    {entries.length === 1 ? "coupon" : "coupons"}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search by title or code"
                      aria-label="Search coupons"
                      className="h-10 rounded-full pl-9 pr-4"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {FILTERS.map((item) => {
                      const isActive = filter === item.key;
                      const count = countOf(item.key);
                      return (
                        <button
                          key={item.key}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setFilter(item.key)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                            isActive
                              ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                              : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
                          )}
                        >
                          {item.label}
                          <span
                            className={cn(
                              "rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* -------------------- Coupon grid -------------------- */}
          {!loading && entries.length > 0 && visibleEntries.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="rounded-2xl bg-muted p-4 text-muted-foreground">
                <Search className="size-6" />
              </span>
              <div>
                <h2 className="text-base font-semibold">
                  No coupons match your search
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different keyword, or clear the filters to see
                  everything again.
                </p>
              </div>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          )}

          {!loading && visibleEntries.length > 0 && (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
            >
              {visibleEntries.map(({ coupon, status }) => (
                <motion.div
                  key={getCouponKey(coupon)}
                  variants={staggerItem}
                  className="h-full"
                >
                  <CouponCard
                    coupon={coupon}
                    status={status}
                    copied={copiedId === getCouponKey(coupon)}
                    onCopy={handleCopy}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default React.memo(Coupon);
