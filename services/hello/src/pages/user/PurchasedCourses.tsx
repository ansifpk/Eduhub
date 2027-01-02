import type { ICourse } from "@/@types/courseType";
import type { IRating } from "@/@types/ratingType";
import type { ISection } from "@/@types/sectionType";
import type { IUser } from "@/@types/userType";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { motion } from "motion/react";
import {
  ArrowRight,
  Ban,
  BookOpen,
  CircleCheckBig,
  GraduationCap,
  Layers,
  Play,
  Search,
  Star,
  type LucideIcon,
} from "lucide-react";

import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

type SortKey = "newest" | "oldest" | "az";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "oldest", label: "Oldest" },
  { key: "az", label: "A–Z" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const getSections = (course: ICourse): ISection["sections"] =>
  course.sections?.sections ?? [];

const getReviews = (course: ICourse): IRating[] => course.courseReviews ?? [];

const getSectionCount = (course: ICourse) => getSections(course).length;

const getLectureCount = (course: ICourse) =>
  getSections(course).reduce(
    (total, section) => total + (section.lectures?.length ?? 0),
    0,
  );

const getRating = (course: ICourse) => {
  const reviews = getReviews(course);
  if (reviews.length === 0) return { average: 0, count: 0 };
  const total = reviews.reduce(
    (sum, review) => sum + (Number(review.stars) || 0),
    0,
  );
  return { average: total / reviews.length, count: reviews.length };
};

const matchesQuery = (course: ICourse, needle: string) =>
  [
    course.title,
    course.category,
    course.description,
    course.instructorId?.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(needle);

const sortBy = (courses: ICourse[], sort: SortKey) =>
  [...courses].sort((a, b) => {
    if (sort === "az") return a.title.localeCompare(b.title);
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();
    return sort === "oldest" ? aTime - bTime : bTime - aTime;
  });

/* ------------------------------------------------------------------ */
/*  Course card                                                        */
/* ------------------------------------------------------------------ */

const CourseCard = ({ course }: { course: ICourse }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const navigate = useNavigate();

  const lectures = getLectureCount(course);
  const sections = getSectionCount(course);
  const { average, count } = getRating(course);

  return (
    <motion.article
      variants={staggerItem}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      {/* Thumbnail */}
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-teal-500 to-emerald-600">
        {imageFailed ? (
          <div className="flex h-full w-full items-center justify-center text-white/80">
            <GraduationCap className="size-12" strokeWidth={1.5} />
          </div>
        ) : (
          <img
            src={course.image?.image_url}
            alt={course.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/25"
        />

        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          {course.level}
        </span>
        <span className="absolute right-3 top-3 max-w-[9rem] truncate rounded-full bg-teal-600 px-2.5 py-1 text-[10px] font-semibold text-white">
          {course.category}
        </span>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 shadow-sm">
          <CircleCheckBig className="size-3" />
          Purchased
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {count > 0 ? average.toFixed(1) : "New"}
            <span className="font-normal text-muted-foreground">({count})</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Play className="size-3.5" />
            {lectures} {lectures === 1 ? "lecture" : "lectures"}
          </span>
        </div>

        <h3 className="line-clamp-2 text-base font-semibold leading-snug">
          {course.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar className="size-6">
              <AvatarImage
                src={course.instructorId?.avatar?.avatar_url}
                alt={course.instructorId?.name ?? "Instructor"}
              />
              <AvatarFallback className="bg-teal-100 text-[10px] font-bold text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
                {(course.instructorId?.name ?? "?").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="line-clamp-1">{course.instructorId?.name}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <Layers className="size-3.5" />
            {sections} {sections === 1 ? "section" : "sections"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-border p-3">
        <Button
          type="button"
          onClick={() => navigate(`/user/playCourse/${course._id}`)}
          className="bg-teal-600 font-semibold text-white hover:bg-teal-500"
        >
          <Play className="size-4" />
          Start learning
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(`/user/courseDetailes/${course._id}`)}
          className="px-4 font-semibold"
        >
          Details
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </motion.article>
  );
};

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

const CoursesSkeleton = () => (
  <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      >
        <Skeleton className="h-44 w-full rounded-none" />
        <div className="space-y-3 p-4">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <div className="flex justify-between pt-2">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-border p-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const PurchasedCourses = () => {
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [retryKey, setRetryKey] = useState(0);

  const userId = useSelector((state: IUser) => state._id);
  const navigate = useNavigate();
  const { doRequest, err } = useRequest();

  /* ----------------------------- data ----------------------------- */
  useEffect(() => {
    let mounted = true;

    const fetchCourses = async () => {
      setLoading(true);
      await doRequest({
        url: `${userRoutes.puchasedCourses}/${userId}`,
        method: "get",
        body: {},
        onSuccess: (res) => {
          if (mounted) setCourses(res?.course ?? []);
        },
      });
      if (mounted) setLoading(false);
    };

    fetchCourses();

    return () => {
      mounted = false;
    };
  }, [userId, retryKey]);

  useEffect(() => {
    err?.map((error) => toast.error(error.message));
  }, [err]);

  /* --------------------------- derived ---------------------------- */
  const needle = query.trim().toLowerCase();
  const visibleCourses = sortBy(
    courses.filter(
      (course) => !needle || matchesQuery(course, needle),
    ),
    sort,
  );

  const totalLectures = courses.reduce(
    (total, course) => total + getLectureCount(course),
    0,
  );
  const totalSections = courses.reduce(
    (total, course) => total + getSectionCount(course),
    0,
  );
  const reviews = courses.flatMap(getReviews);
  const overallRating = reviews.length
    ? reviews.reduce((sum, review) => sum + (Number(review.stars) || 0), 0) /
      reviews.length
    : 0;

  const statCards: {
    label: string;
    value: string | number;
    icon: LucideIcon;
    iconClass: string;
  }[] = [
    {
      label: "Courses",
      value: courses.length,
      icon: BookOpen,
      iconClass:
        "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
    },
    {
      label: "Lectures",
      value: totalLectures,
      icon: Play,
      iconClass:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
    },
    {
      label: "Sections",
      value: totalSections,
      icon: Layers,
      iconClass:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    },
    {
      label: "Avg. rating",
      value: reviews.length ? overallRating.toFixed(1) : "—",
      icon: Star,
      iconClass:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    },
  ];

  /* ---------------------------- render ---------------------------- */
  return (
    <div>
      <Header />
      <div className="w-full">
        <ProfileNavbar value="Courses" />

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
                  <BookOpen className="size-3.5" />
                  My learning
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Your purchased courses
                </h1>
                <p className="mt-2 text-sm text-white/80 sm:text-base">
                  Everything you own, in one place — jump back into a lesson
                  whenever you are ready.
                </p>
                {courses.length > 0 && (
                  <p className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                    <CircleCheckBig className="size-4" />
                    {courses.length}{" "}
                    {courses.length === 1 ? "course" : "courses"} enrolled
                  </p>
                )}
              </div>

              <GraduationCap
                className="hidden size-28 shrink-0 text-white/25 sm:block"
                strokeWidth={1.25}
              />
            </div>
          </section>

          {/* ---------------------- Loading ------------------------ */}
          {loading && <CoursesSkeleton />}

          {/* ------------------------ Error ------------------------ */}
          {!loading && err && courses.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="rounded-2xl bg-rose-50 p-4 text-rose-500 dark:bg-rose-500/10">
                <Ban className="size-6" />
              </span>
              <div>
                <h2 className="text-base font-semibold">
                  We couldn&apos;t load your courses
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
          {!loading && !err && courses.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="rounded-2xl bg-teal-50 p-4 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                <GraduationCap className="size-7" />
              </span>
              <div>
                <h2 className="text-lg font-semibold">
                  You haven&apos;t purchased any courses yet
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Browse the catalogue and grab your first course — it will
                  show up right here.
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
          {!loading && courses.length > 0 && (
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
                    All courses
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {visibleCourses.length} of {courses.length}{" "}
                    {courses.length === 1 ? "course" : "courses"}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search title, instructor, topic"
                      aria-label="Search your courses"
                      className="h-10 rounded-full pl-9 pr-4"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {SORTS.map((item) => {
                      const isActive = sort === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setSort(item.key)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                            isActive
                              ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                              : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
                          )}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* -------------------- No matches -------------------- */}
          {!loading && courses.length > 0 && visibleCourses.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="rounded-2xl bg-muted p-4 text-muted-foreground">
                <Search className="size-6" />
              </span>
              <div>
                <h2 className="text-base font-semibold">
                  No courses match your search
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different keyword to find what you are looking for.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setSort("newest");
                }}
              >
                Clear search
              </Button>
            </div>
          )}

          {/* -------------------- Course grid -------------------- */}
          {!loading && visibleCourses.length > 0 && (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
            >
              {visibleCourses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </motion.div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default React.memo(PurchasedCourses);
