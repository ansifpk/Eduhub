import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  BookOpen,
  GraduationCap,
  Layers,
  Library,
  Play,
  Search,
  Users,
} from "lucide-react";

import type { ICourse } from "@/@types/courseType";
import type { IUser } from "@/@types/userType";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

type SortKey = "recent" | "oldest" | "az" | "za" | "price";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "recent", label: "Recently added" },
  { key: "oldest", label: "Oldest first" },
  { key: "az", label: "Title A – Z" },
  { key: "za", label: "Title Z – A" },
  { key: "price", label: "Price: high to low" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

const getStudentCount = (course: ICourse) =>
  Array.isArray(course.students) ? course.students.length : 0;

const instructorName = (course: ICourse) => course.instructorId?.name ?? "";

const sortCourses = (courses: ICourse[], sort: SortKey) =>
  [...courses].sort((a, b) => {
    switch (sort) {
      case "az":
        return a.title.localeCompare(b.title);
      case "za":
        return b.title.localeCompare(a.title);
      case "price":
        return b.price - a.price;
      case "oldest":
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

/* ------------------------------------------------------------------ */
/*  Course card                                                        */
/* ------------------------------------------------------------------ */

interface CourseCardProps {
  course: ICourse;
}

const CourseCard = ({ course }: CourseCardProps) => {
  const navigate = useNavigate();
  const instructor = course.instructorId;
  const avatarUrl = instructor?.avatar?.avatar_url;
  const learners = getStudentCount(course);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-teal-500 via-teal-600 to-cyan-700">
        <span className="absolute inset-0 flex items-center justify-center">
          <BookOpen className="size-10 text-white/70" />
        </span>
        {course.image?.image_url && (
          <img
            src={course.image.image_url}
            alt={course.title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        )}

        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {course.level}
        </span>
        {course.subscription && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-amber-950">
            <BadgeCheck className="size-3" />
            In plan
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
          <span className="truncate">{course.category}</span>
          {course.subCategory && (
            <>
              <span aria-hidden className="text-muted-foreground">
                •
              </span>
              <span className="truncate text-muted-foreground">
                {course.subCategory}
              </span>
            </>
          )}
        </div>

        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug">
          {course.title}
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {course.description}
        </p>

        {/* Instructor + audience */}
        <div className="mt-auto flex items-center gap-2.5 pt-1">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={instructor?.name ?? "Instructor"}
              loading="lazy"
              className="size-7 shrink-0 rounded-full object-cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[10px] font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-400">
              {getInitials(instructor?.name ?? "?")}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium">
              {instructor?.name ?? "Unknown instructor"}
            </p>
            <p className="text-[11px] text-muted-foreground">Instructor</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
            <Users className="size-3.5" />
            {learners}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            onClick={() => navigate(`/user/playCourse/${course._id}`)}
            className="flex-1 bg-teal-600 text-white hover:bg-teal-500"
          >
            <Play className="size-4" />
            Continue
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/user/courseDetailes/${course._id}`)}
            className="flex-1"
          >
            Details
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

const CourseSkeleton = () => (
  <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      >
        <Skeleton className="aspect-video w-full rounded-none" />
        <div className="space-y-3 p-4 sm:p-5">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-9 flex-1 rounded-md" />
            <Skeleton className="h-9 flex-1 rounded-md" />
          </div>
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
  const [level, setLevel] = useState("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [retryKey, setRetryKey] = useState(0);

  const userId = useSelector((state: IUser) => state._id);
  const navigate = useNavigate();
  const { doRequest, err } = useRequest();

  /* ----------------------------- data ----------------------------- */
  useEffect(() => {
    let mounted = true;

    if (!userId) {
      setLoading(false);
      return;
    }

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
  const categories = new Set(
    courses.map((course) => course.category).filter(Boolean),
  ).size;
  const inPlan = courses.filter((course) => course.subscription).length;
  const totalLearners = courses.reduce(
    (sum, course) => sum + getStudentCount(course),
    0,
  );

  const levels = Array.from(
    new Set(courses.map((course) => course.level).filter(Boolean)),
  );

  const needle = query.trim().toLowerCase();
  const visibleCourses = sortCourses(
    courses.filter((course) => {
      if (level !== "all" && course.level !== level) return false;
      if (!needle) return true;
      return (
        course.title.toLowerCase().includes(needle) ||
        course.description.toLowerCase().includes(needle) ||
        course.category.toLowerCase().includes(needle) ||
        instructorName(course).toLowerCase().includes(needle)
      );
    }),
    sort,
  );

  const statCards: {
    label: string;
    value: number;
    icon: typeof BookOpen;
    iconClass: string;
  }[] = [
    {
      label: "Total courses",
      value: courses.length,
      icon: BookOpen,
      iconClass:
        "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
    },
    {
      label: "Categories",
      value: categories,
      icon: Layers,
      iconClass:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    },
    {
      label: "In your plan",
      value: inPlan,
      icon: BadgeCheck,
      iconClass:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    },
    {
      label: "Learners enrolled",
      value: totalLearners,
      icon: Users,
      iconClass: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
    },
  ];

  const clearFilters = () => {
    setQuery("");
    setLevel("all");
  };

  /* ---------------------------- render ---------------------------- */
  return (
    <div>
      <Header />
      <div className="w-full">
        <ProfileNavbar value="Courses" />

        <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          {/* ------------------------- Hero ------------------------- */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-teal-700 to-cyan-800 px-6 py-8 text-white sm:px-10 sm:py-10">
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
                  <Library className="size-3.5" />
                  My learning
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Your course library
                </h1>
                <p className="mt-2 text-sm text-white/80 sm:text-base">
                  Every course you own lives here — jump back into a lesson
                  whenever you&apos;re ready.
                </p>
                {!loading && courses.length > 0 && (
                  <p className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                    <BookOpen className="size-4" />
                    {courses.length} {courses.length === 1 ? "course" : "courses"}
                    {" · "}
                    {categories} {categories === 1 ? "category" : "categories"}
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
          {loading && <CourseSkeleton />}

          {/* ------------------------ Error ------------------------ */}
          {!loading && err && courses.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="rounded-2xl bg-rose-50 p-4 text-rose-500 dark:bg-rose-500/10">
                <Library className="size-6" />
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
                  You haven&apos;t enrolled in any course yet
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Browse the catalogue and grab a course — it will show up here
                  right after checkout.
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

              <section className="mt-8 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold tracking-tight">
                    Your courses
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {visibleCourses.length} of {courses.length}{" "}
                    {courses.length === 1 ? "course" : "courses"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {["all", ...levels].map((item) => {
                      const isActive = level === item;
                      const count =
                        item === "all"
                          ? courses.length
                          : courses.filter((course) => course.level === item)
                              .length;
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setLevel(item)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                            isActive
                              ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                              : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
                          )}
                        >
                          {item === "all" ? "All levels" : item}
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

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search your courses"
                      aria-label="Search your courses"
                      className="rounded-full pl-9 pr-4"
                    />
                  </div>

                  <Select
                    value={sort}
                    onValueChange={(value) => setSort(value as SortKey)}
                  >
                    <SelectTrigger
                      aria-label="Sort courses"
                      className="w-full rounded-full sm:w-56"
                    >
                      <ArrowUpDown className="size-4" />
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_OPTIONS.map((option) => (
                        <SelectItem key={option.key} value={option.key}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                  No courses match your filters
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different keyword, or clear the filters to see your
                  whole library again.
                </p>
              </div>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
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
                <motion.div
                  key={course._id}
                  variants={staggerItem}
                  className="h-full"
                >
                  <CourseCard course={course} />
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

export default PurchasedCourses;
