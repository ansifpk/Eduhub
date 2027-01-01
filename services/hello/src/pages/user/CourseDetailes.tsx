import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { ScrollArea } from "../../components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../components/ui/sheet";
import moment from "moment";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { useEffect, useRef, useState } from "react";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import type { ICourse } from "@/@types/courseType";
import type { IRating } from "@/@types/ratingType";
import { useSelector } from "react-redux";
import type { IUser } from "@/@types/userType";
import type { IUserSubscribe } from "@/@types/userSubscribe";
import type { ICart } from "@/@types/cartType";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import type { IUserProfile } from "@/@types/userProfile";
import type { ISubcription } from "@/@types/subscriptionType";
import { loadStripe } from "@stripe/stripe-js";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  GlobeIcon,
  UsersIcon,
  BookOpenIcon,
  BadgeCheckIcon,
  PlayCircleIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@/components/motions/StaggerGroup";
import { useForm } from "react-hook-form";
import {
  ratingScheema,
  type RatingFormInputs,
} from "@/util/schemas/ratingScheema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "../../components/ui/separator";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "../../components/ui/card";
const stripe = await loadStripe(import.meta.env.VITE_PUBLISH_SECRET);


const CourseDetailes = () => {
  const [course, setCourse] = useState<ICourse>();
  const [instructor, setInstructor] = useState<IUserProfile>();
  const [star, setStar] = useState<number>(0);
  const [avarageRating, setAvarageRating] = useState<number>(0);
  const [editAlert, setEditAlert] = useState(false);
  const [addAlert, setAddAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ratings, setRatings] = useState<IRating[]>([]);
  const [subscriptions, setSubscriptions] = useState<ISubcription[]>([]);
  const { doRequest, err } = useRequest();
  const { _id } = useParams();
  const userId = useSelector((state: IUser) => state._id);
  const [plans, setPlans] = useState<IUserSubscribe[]>([]);
  const [cart, setCart] = useState<ICart>();
  const navigate = useNavigate();
  const ratingRef = useRef<HTMLTextAreaElement>(null);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RatingFormInputs>({
    resolver: zodResolver(ratingScheema),
    defaultValues: {
      rating: "",
      star: 1,
    },
  });

  useEffect(() => {
    doRequest({
      url: `${userRoutes.courseDeatiles}/${_id}`,
      method: "get",
      body: {},
      onSuccess: (data) => {
        setCourse(data.course);
        doRequest({
          url: `${userRoutes.subscriptions}/${data.course.instructorId._id}`,
          method: "get",
          body: {},
          onSuccess: (subscriptions) => {
            setSubscriptions(subscriptions.subscriptions);
          },
        });
        doRequest({
          url: `${userRoutes.profile}?userId=${data.course.instructorId._id}`,
          method: "get",
          body: {},
          onSuccess: (data) => {
            setInstructor(data.userData);
          },
        });
      },
    });

    doRequest({
      url: `${userRoutes.ratingCourse}/${_id}`,
      method: "get",
      body: {},
      onSuccess: (data) => {
        setRatings(data.rating);
        setAvarageRating(data.averageRating)
      },
    });
    doRequest({
      url: `${userRoutes.subscribe}/${userId}`,
      method: "get",
      body: {},
      onSuccess: (data) => {
        setPlans(data.plans);
      },
    });
    doRequest({
      url: `${userRoutes.Cart}/${userId}`,
      method: "get",
      body: {},
      onSuccess: (data) => {
        setCart(data.cart);
      },
    });
  }, [_id]);

  const handleRating = (data: RatingFormInputs) => {
    setLoading(true);
    doRequest({
      url: userRoutes.ratingCourse,
      method: "post",
      body: { review: data.rating, stars: data.star, courseId: _id, userId },
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.ratingCourse}/${_id}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setLoading(false);
            setAddAlert(false);
            setValue("star", 1);
            setValue("rating", "");
            toast.success("Successfully added your review ");
            setRatings(response.rating);
            setAvarageRating(response.averageRating)
          },
        });
      },
    });
  };

  const handleEditRatings = (ratingId: string) => {
    doRequest({
      url: `${userRoutes.ratingCourse}/${ratingId}`,
      method: "patch",
      body: { review: ratingRef.current!.value, stars: star },
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.ratingCourse}/${_id}`,
          method: "get",
          body: {},
          onSuccess: (data) => {
            toast.success("Review updated successfully...");
            setRatings(data.rating);
            setAvarageRating(data.averageRating)
            setEditAlert(!editAlert);
          },
        });
      },
    });
  };
  const handleCart = (courseId: string) => {
    doRequest({
      url: `${userRoutes.addToCart}?courseId=${courseId}`,
      method: "post",
      body: { userId },
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.Cart}/${userId}`,
          method: "get",
          body: {},
          onSuccess: (data) => {
            setCart(data.cart);
            toast.success("Item Added to cart");
          },
        });
      },
    });
  };

  const subscribe = async (subscriptionId: string) => {
    doRequest({
      url: `${userRoutes.subscriptions}/${subscriptionId}`,
      body: { userId },
      method: "post",
      onSuccess: async (response) => {
        await stripe?.redirectToCheckout({
          sessionId: response.sessionId,
        });
      },
    });
  };

  const handleDeleteRating = (ratingId: string) => {
    doRequest({
      url: `${userRoutes.ratingCourse}/${ratingId}`,
      method: "delete",
      body: {},
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.ratingCourse}/${_id}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setRatings(response.rating);
            setAvarageRating(response.averageRating)
            toast.success("Review deleted successfully..");
          },
        });
      },
    });
  };

  useEffect(() => {
    err?.map((err) => toast.error(err.message));
  }, [err]);

  return (
    <>
      <Header />
     
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.30),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.20),transparent_50%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[minmax(0,1fr)_340px] md:items-center md:py-16">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="min-w-0"
          >
            <motion.nav
              variants={staggerItem}
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-white/60"
            >
              <button
                type="button"
                onClick={() => navigate("/")}
                className="cursor-pointer transition-colors hover:text-teal-300"
              >
                Home
              </button>
              <ChevronRightIcon className="h-3 w-3" aria-hidden="true" />
              <button
                type="button"
                onClick={() => navigate("/user/courses")}
                className="cursor-pointer transition-colors hover:text-teal-300"
              >
                Courses
              </button>
              <ChevronRightIcon className="h-3 w-3" aria-hidden="true" />
              <span className="text-teal-300">{course?.category}</span>
            </motion.nav>

            <motion.h1
              variants={staggerItem}
              className="mt-4 text-2xl font-extrabold leading-tight text-white md:text-4xl"
            >
              {course?.title}
            </motion.h1>

            <motion.p
              variants={staggerItem}
              className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base"
            >
              {course?.thumbnail}
            </motion.p>

            <motion.div
              variants={staggerItem}
              className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/70 md:text-sm"
            >
              <span className="flex items-center gap-2">
                <Avatar className="h-6 w-6 border border-white/20">
                  <AvatarImage
                    src={course?.instructorId?.avatar?.avatar_url}
                    alt={course?.instructorId?.name}
                  />
                  <AvatarFallback className="bg-white/10 text-white">
                    <i className="bi bi-person"></i>
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium text-white">
                  {course?.instructorId?.name}
                </span>
              </span>
              <span className="flex items-center gap-1 font-semibold text-amber-400">
                <i className="bi bi-star-fill" aria-hidden="true"></i>
                {avarageRating.toFixed(1)}
              </span>
              <span>{course?.students?.length} students</span>
              <span className="flex items-center gap-1">
                <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Updated {moment(course?.createdAt).calendar()}
              </span>
              <span className="flex items-center gap-1">
                <GlobeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                English
              </span>
            </motion.div>

            <motion.div
              variants={staggerItem}
              className="mt-6 flex flex-wrap gap-2"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
                <BadgeCheckIcon
                  className="h-3.5 w-3.5 text-teal-300"
                  aria-hidden="true"
                />
                {course?.level ?? "All levels"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
                <BookOpenIcon
                  className="h-3.5 w-3.5 text-teal-300"
                  aria-hidden="true"
                />
                Lifetime access
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
                <PlayCircleIcon
                  className="h-3.5 w-3.5 text-teal-300"
                  aria-hidden="true"
                />
                Self paced
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3 }}
            className="hidden md:block"
          >
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-2 shadow-2xl ring-1 ring-white/10 backdrop-blur">
              <img
                className="aspect-video w-full rounded-xl object-cover"
                src={course?.image?.image_url}
                alt={course?.title}
              />
              <div className="flex items-center justify-between px-3 py-3">
                <span className="text-lg font-bold text-white">
                  {course?.price}/-
                </span>
                <span className="rounded-full bg-teal-500/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-teal-300">
                  Premium
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="border-b bg-card"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-base font-extrabold text-foreground">
              {avarageRating.toFixed(1)}
            </span>
            <span className="flex gap-0.5 text-xs text-amber-400">
              {[...Array(5)].map((_, starIndex) => (
                <i key={starIndex} className="bi bi-star-fill"></i>
              ))}
            </span>
            <span className="text-xs text-muted-foreground">rating</span>
          </div>

          <Separator orientation="vertical" className="h-8" />

          <div className="flex items-center gap-2">
            <UsersIcon className="h-4 w-4 text-teal-600" aria-hidden="true" />
            <span className="font-semibold text-foreground">
              {course?.students?.length}
            </span>
            <span className="text-xs text-muted-foreground">students</span>
          </div>

          <Separator orientation="vertical" className="h-8" />

          <div className="flex items-center gap-2">
            <BookOpenIcon
              className="h-4 w-4 text-teal-600"
              aria-hidden="true"
            />
            <span className="font-semibold text-foreground">
              {course?.sections?.sections.length}
            </span>
            <span className="text-xs text-muted-foreground">sections</span>
          </div>

          <Separator orientation="vertical" className="h-8" />

          <div className="flex items-center gap-2">
            <span className="rounded-md bg-teal-500/10 px-2 py-0.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
              {course?.level ?? "All levels"}
            </span>
            <span className="text-xs text-muted-foreground">level</span>
          </div>
        </div>
      </motion.section>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mx-auto block w-full max-w-sm lg:hidden"
        >
          <Card className="w-full border-0 border-none">
          <CardContent className="border-0">
            <img
              className="h-56 w-full rounded-lg object-cover"
              src={course?.image?.image_url}
              alt={course?.title}
              loading="lazy"
            />
            <p>
              <span className="text-xl font-bold text-teal-600 dark:text-teal-400">{course?.price}/- </span>
            </p>
          </CardContent>
          <CardFooter className="flex-col gap-2 border-0">
            <Button
              onClick={() =>
                course?.students.some((student) => student._id == userId) ||
                plans.some(
                  (sub) =>
                    sub.subscriptionId.instructorId._id ==
                    course?.instructorId._id
                )
                  ? navigate(`/user/playCourse/${course?._id}`)
                  : cart?.courses.some((cour) => cour._id == course?._id)
                  ? navigate("/user/cart")
                  : handleCart(course?._id!)
              }
              className="w-full cursor-pointer rounded-md bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
            >
              {course?.students.some((student) => student._id == userId) ||
              plans.some(
                (sub) =>
                  sub.subscriptionId.instructorId._id ==
                  course?.instructorId._id
              )
                ? "Go To Class"
                : cart?.courses.some((cour) => cour._id == course?._id)
                ? `Go To Cart`
                : "Add To Cart"}
            </Button>
            {plans.some(
              (sub) =>
                sub.subscriptionId.instructorId._id == course?.instructorId._id
            ) ? (
              <></>
            ) : (
              <>
                {subscriptions.length > 0 && (
                  <>
                    <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                      <span className="bg-card text-muted-foreground relative z-10 px-2">
                        Or
                      </span>
                    </div>
                    <article className="space-y-5">
                      <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">Boost your conversion rate</h2>
                      <p className="line-clamp-3 text-xs text-muted-foreground">
                        Get this course, plus all the courses of this
                        instructor, with This Plan.
                      </p>

                      <Sheet key={"bottom"}>
                        <SheetTrigger asChild>
                          <Button
                            className="bg-teal-500 w-full
                           transition-colors
                  rounded text-white text-xs font-semibold cursor-pointer hover:bg-teal-700 hover:text-white"
                          >
                            Subscribe
                          </Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="h-screen">
                          <SheetHeader>
                            <SheetTitle> Instructor Subscriptions</SheetTitle>
                            <SheetDescription></SheetDescription>
                          </SheetHeader>
                          <div className="mx-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                            {subscriptions.map((value) => (
                              <div
                                key={value._id}
                                className={
                                  "relative rounded-3xl border border-white/10 bg-gradient-to-br from-teal-600 to-teal-700 p-8 text-white shadow-xl sm:p-10"
                                }
                              >
                                <h3
                                  id={value._id}
                                  className={
                                    "text-base/7 font-semibold text-white"
                                  }
                                >
                                  {value.plan == "Monthly"
                                    ? `Monthly Plan`
                                    : `Yearly Plan.`}
                                </h3>
                                <p className="mt-4 flex items-baseline gap-x-2">
                                  <span
                                    className={
                                      "text-white text-5xl font-semibold tracking-tight"
                                    }
                                  >
                                    {value.price}
                                  </span>
                                  <span className={"text-white text-base"}>
                                    /
                                    {value.plan == "Monthly"
                                      ? `monthly`
                                      : `yearly`}
                                  </span>
                                </p>

                                <ul
                                  role="list"
                                  className={
                                    "mt-8 space-y-3 text-sm/6 sm:mt-10 text-white"
                                  }
                                >
                                  {value.description.map((feature) => (
                                    <li key={feature} className="flex gap-x-3">
                                      <CheckIcon
                                        aria-hidden="true"
                                        className={
                                          "h-5 w-5 flex-none text-teal-200"
                                        }
                                      />
                                      {feature}
                                    </li>
                                  ))}
                                </ul>
                                <a
                                  onClick={() => subscribe(value._id)}
                                  className={
                                    "mt-8 block cursor-pointer rounded-md bg-white px-3.5 py-2.5 text-center text-sm font-semibold text-teal-700 shadow-xs transition-colors hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:mt-10"
                                  }
                                >
                                  Start Subscription
                                </a>
                              </div>
                            ))}
                          </div>
                        </SheetContent>
                      </Sheet>
                      <p className="text-xs text-muted-foreground text-center">
                        Cancel anytime
                      </p>
                    </article>
                  </>
                )}
              </>
            )}
          </CardFooter>
          </Card>
        </motion.div>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_360px]">
         
        <div className="min-w-0">
          <Tabs defaultValue="Course Content">
            <TabsList className="h-auto w-full justify-start gap-6 overflow-x-auto border-b border-border bg-transparent p-0">
              {[
                "Course Content",
                "Detailes",
                "Review & Ratings",
                "Instructor",
              ].map((tab) => (
                <TabsTrigger
                  key={tab}
                  className="relative shrink-0 flex-none rounded-none border-0 border-b-2 border-transparent px-1 pb-3 pt-0 text-muted-foreground data-[state=active]:border-teal-600 data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
                  value={tab}
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="Course Content" className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-bold text-foreground">
                  Course content
                </h3>
                <p className="text-xs text-muted-foreground">
                  {course?.sections?.sections.length} sections Â·{" "}
                  {course?.sections?.sections.reduce(
                    (total, section) => total + section.lectures.length,
                    0
                  )}{" "}
                  lectures
                </p>
              </div>
              <div className="mt-4 overflow-hidden rounded-xl border bg-card">
                <Accordion type="single" collapsible>
                  {course?.sections?.sections.map((section, index) => (
                    <AccordionItem
                      key={section?.sectionTitle + index}
                      value={`section-${index}`}
                    >
                      <AccordionTrigger className="cursor-pointer px-4 py-3.5 text-left text-sm hover:no-underline">
                        <span className="flex w-full items-center justify-between gap-3">
                          <span className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-md bg-teal-500/10 text-[11px] font-bold text-teal-600">
                              {index + 1}
                            </span>
                            <span className="font-medium">
                              {section?.sectionTitle}
                            </span>
                          </span>
                          <span className="text-xs font-normal text-muted-foreground">
                            {section?.lectures.length} lectures
                          </span>
                        </span>
                      </AccordionTrigger>
                      {section?.lectures.map((lecture, idx) => (
                        <AccordionContent
                          key={lecture.title + index + idx}
                          className="flex items-center justify-between gap-3 border-t bg-muted/30 px-4 py-2.5 text-sm"
                        >
                          <span className="flex items-center gap-2.5">
                            <PlayCircleIcon
                              className="h-4 w-4 flex-none text-teal-600"
                              aria-hidden="true"
                            />
                            {lecture?.title}
                          </span>
                          <span className="flex-none text-xs text-muted-foreground">
                            {lecture?.duration}
                          </span>
                        </AccordionContent>
                      ))}
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </TabsContent>
            <TabsContent
              className="mt-4 whitespace-normal leading-relaxed"
              value="Detailes"
            >
              <h3 className="mb-3 text-xl font-bold text-foreground">
                About this course
              </h3>
              <div className="rounded-xl border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
                <p className="font-medium text-foreground">
                  {course?.thumbnail}
                </p>
                <p className="mt-2">{course?.description}</p>
              </div>
            </TabsContent>
            <TabsContent value="Review & Ratings" className="mt-4">
              <div className="mb-5 flex flex-wrap items-center gap-6 rounded-xl border bg-card p-5">
                <div className="text-center">
                  <p className="text-4xl font-extrabold text-foreground">
                    {avarageRating.toFixed(1)}
                  </p>
                  <div className="mt-1 flex justify-center gap-0.5 text-xs text-amber-400">
                    {[...Array(5)].map((_, summaryIndex) => (
                      <i key={summaryIndex} className="bi bi-star-fill"></i>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    course rating
                  </p>
                </div>
                <Separator orientation="vertical" className="h-16" />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {ratings.length}{" "}
                    {ratings.length === 1 ? "review" : "reviews"}
                  </p>
                  <p className="mt-1 max-w-md text-xs text-muted-foreground">
                    See what other learners are saying about this course.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {ratings?.length > 0 ? (
                  <>
                    {ratings?.map((rating) => (
                      <motion.div
                        key={rating?._id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="space-y-2 rounded-xl border bg-card p-4 shadow-sm"
                      >
                        <div className="flex justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage
                                src={rating?.userId?.avatar?.avatar_url}
                                alt="userImage"
                              />
                              <AvatarFallback>
                                {" "}
                                <i className="bi bi-person-circle"></i>
                              </AvatarFallback>
                            </Avatar>
                            <strong className="text-sm font-medium">
                              {rating?.userId?.name}
                            </strong>
                          </div>
                          {rating?.userId?._id == userId && (
                            <div className="flex gap-5">
                              <Dialog
                                open={editAlert}
                                onOpenChange={() => {
                                  if (editAlert) {
                                  }
                                  setEditAlert(!editAlert);
                                }}
                              >
                                <form>
                                  <DialogTrigger
                                    onClick={() => setStar(rating?.stars)}
                                    asChild
                                  >
                                    <i className="bi bi-pencil-square cursor-pointer transition-colors hover:text-teal-600"></i>
                                  </DialogTrigger>
                                  <DialogContent className="sm:max-w-[425px] ">
                                    <DialogHeader>
                                      <DialogTitle className="text-sm">
                                        Edit Rating
                                      </DialogTitle>
                                      <DialogDescription> </DialogDescription>
                                    </DialogHeader>
                                    <div className="flex">
                                      {[1, 2, 3, 4, 5].map((_, index) => {
                                        return (
                                          <i
                                            key={index}
                                            onMouseEnter={() =>
                                              setStar(index + 1)
                                            }
                                            className={`bi ${
                                              index + 1 <= star
                                                ? "bi-star-fill"
                                                : "bi-star"
                                            }`}
                                          ></i>
                                        );
                                      })}
                                    </div>
                                    <textarea
                                      id="ratingEdit"
                                      name="ratingEdit"
                                      ref={ratingRef}
                                      className="h-20 w-full rounded-lg border border-input bg-background p-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                                      placeholder="Edit Review..."
                                      defaultValue={rating?.review}
                                    />

                                    <DialogFooter>
                                      <DialogClose asChild>
                                        <AlertDialog>
                                          <AlertDialogTrigger asChild>
                                            <button className="cursor-pointer rounded-md bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700">
                                              Save changes
                                            </button>
                                          </AlertDialogTrigger>
                                          <AlertDialogContent>
                                            <AlertDialogHeader>
                                              <AlertDialogTitle>
                                                Are you absolutely sure?
                                              </AlertDialogTitle>
                                              <AlertDialogDescription>
                                                This action cannot be undone.
                                                This will permanently Save your
                                                Rating to our servers.
                                              </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                              <AlertDialogCancel className="text-white bg-teal-600 hover:bg-teal-700 hover:text-white">
                                                Cancel
                                              </AlertDialogCancel>
                                              <AlertDialogAction
                                                onClick={() =>
                                                  handleEditRatings(rating._id)
                                                }
                                                className="bg-teal-600 hover:bg-teal-700"
                                              >
                                                Continue
                                              </AlertDialogAction>
                                            </AlertDialogFooter>
                                          </AlertDialogContent>
                                        </AlertDialog>
                                      </DialogClose>
                                    </DialogFooter>
                                  </DialogContent>
                                </form>
                              </Dialog>

                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <i className="bi bi-trash-fill cursor-pointer transition-colors hover:text-red-600"></i>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Are you absolutely sure?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This action cannot be undone. This will
                                      permanently delete your Rating from our
                                      servers.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="text-white bg-teal-600 hover:bg-teal-700 hover:text-white">
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleDeleteRating(rating._id)
                                      }
                                      className="bg-teal-600 hover:bg-teal-700"
                                    >
                                      Continue
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center ">
                          <i className="bi bi-star-fill text-xs"></i>
                          <strong className="text-sm font-medium">
                            {rating.stars}
                          </strong>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {rating.review}
                        </div>
                      </motion.div>
                    ))}
                  </>
                ) : (
                  <p className="col-span-full py-8 text-center text-muted-foreground">
                    No ratings available for this course.
                  </p>
                )}
              </div>

              <Sheet>
                {ratings.length > 4 && (
                  <SheetTrigger className="text-end w-full">
                    <p className="text-sm font-medium text-teal-600 hover:underline">
                      View more...
                    </p>
                  </SheetTrigger>
                )}

                <SheetContent side="top" className="w-full h-screen">
                  <SheetHeader>
                    <SheetTitle className="text-lg font-extrabold">
                      Rating and reviews of {course?.title}
                    </SheetTitle>
                    <SheetDescription asChild>
                      <ScrollArea className=" rounded-md border h-screen">
                        <div className="grid grid-cols-3 gap-5 p-4">
                          {ratings.map((value) => (
                            <div
                              key={value._id}
                              className="space-y-2 rounded-xl border bg-card p-4 shadow-sm"
                            >
                              <div className="flex justify-between">
                                <div className="flex items-center gap-3">
                                  <Avatar>
                                    <AvatarImage
                                      src={value.userId.avatar.avatar_url}
                                      alt="userImage"
                                    />
                                    <AvatarFallback>
                                      {" "}
                                      <i className="bi bi-person-circle"></i>
                                    </AvatarFallback>
                                  </Avatar>

                                  <strong className="text-sm font-medium">
                                    {value.userId.name}
                                  </strong>
                                </div>
                                <div className="flex gap-5">
                                  <Dialog>
                                    <form>
                                      <DialogTrigger asChild>
                                        <i className="bi bi-pencil-square cursor-pointer transition-colors hover:text-teal-600"></i>
                                      </DialogTrigger>
                                      <DialogContent className="sm:max-w-[425px] ">
                                        <DialogHeader>
                                          <DialogTitle className="text-sm">
                                            Edit Rating
                                          </DialogTitle>
                                          <DialogDescription>
                                            {" "}
                                          </DialogDescription>
                                        </DialogHeader>

                                        <textarea
                                          id="username-1"
                                          name="username "
                                          className="h-20 w-full rounded-lg border border-input bg-background p-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                                          placeholder="Edit Review..."
                                        />

                                        <DialogFooter>
                                          <DialogClose asChild>
                                            <button className="cursor-pointer rounded-md bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700">
                                              Save changes
                                            </button>
                                          </DialogClose>
                                        </DialogFooter>
                                      </DialogContent>
                                    </form>
                                  </Dialog>

                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <i className="bi bi-trash-fill cursor-pointer transition-colors hover:text-red-600"></i>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Are you absolutely sure?
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                          This action cannot be undone. This
                                          will permanently delete your Rating
                                          from our servers.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel className="text-white bg-teal-600 hover:bg-teal-700 hover:text-white">
                                          Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction className="bg-teal-600 hover:bg-teal-700">
                                          Continue
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>
                              <div className="flex items-center ">
                                <i className="bi bi-star-fill text-xs"></i>
                                <strong className="text-sm font-medium">
                                  {value.stars}
                                </strong>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {value.review}
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </SheetDescription>
                  </SheetHeader>
                </SheetContent>
              </Sheet>

              <Dialog
                open={addAlert}
                onOpenChange={() => {
                  setValue("rating", "");
                  setValue("star", 1);
                  setAddAlert(!addAlert);
                }}
              >
                <form>
                  <DialogTrigger className="cursor-pointer font-semibold text-teal-600 underline transition-colors hover:text-teal-700">
                    {course?.students.some(
                      (student) => student._id == userId
                    ) ||
                    plans.some(
                      (sub) =>
                        sub.subscriptionId.instructorId._id ==
                        course?.instructorId._id
                    )
                      ? !ratings.find((rat) => rat.userId._id == userId)
                        ? "Rate this course"
                        : ""
                      : ""}
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>
                        {" "}
                        How whould you Rate this course?
                      </DialogTitle>
                      <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <div className="text-center">
                      <form className="w-full flex flex-col space-y-2">
                        <div>
                          {[...Array(5)].map((_, index) => {
                            const star = watch("star");
                            return (
                              <i
                                {...register("star")}
                                key={index}
                                onMouseEnter={() => setValue("star", index + 1)}
                                className={`bi ${
                                  index + 1 <= star ? "bi-star-fill" : "bi-star"
                                }`}
                              ></i>
                            );
                          })}
                          {errors.star && (
                            <p className="text-red-500 text-sm">
                              {errors.star.message}
                            </p>
                          )}
                        </div>
                        <label htmlFor="rating">Your Message</label>
                        <textarea
                          {...register("rating")}
                          className="h-50 w-full rounded-lg border border-input bg-background p-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                          placeholder="Type your message here."
                          id="rating"
                        />
                        {errors.rating && (
                          <p className="text-red-500 text-sm">
                            {errors.rating.message}
                          </p>
                        )}
                      </form>
                    </div>
                    <DialogFooter>
                      <DialogClose asChild>
                        <button
                          onClick={() => {
                            setValue("rating", "");
                            setValue("star", 1);
                          }}
                          className="bg-teal-600 hover:bg-teal-700 border px-2 py-1 text-white rounded cursor-pointer font-semibold"
                        >
                          Cancel
                        </button>
                      </DialogClose>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button
                            type="button"
                            disabled={loading}
                            className={`bg-teal-600 hover:bg-teal-700 border px-2 py-1 text-white rounded ${
                              loading ? "" : "cursor-pointer"
                            } font-semibold`}
                          >
                            {loading ? (
                              <>
                                Loading...
                                <span className="animate-spin inline-block text-lg">
                                  <i className="bi bi-arrow-repeat"></i>
                                </span>
                              </>
                            ) : (
                              "Save"
                            )}
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Are you absolutely sure?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will
                              permanently save data from our servers.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-teal-600 hover:bg-teal-700 text-white rounded cursor-pointer hover:text-white">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => {
                                handleSubmit(handleRating)();
                              }}
                              className="bg-teal-600 hover:bg-teal-700 text-white rounded cursor-pointer"
                            >
                              Continue
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </DialogFooter>
                  </DialogContent>
                </form>
              </Dialog>
            </TabsContent>
            <TabsContent value="Instructor" className="mt-4">
              <div className="overflow-hidden rounded-xl border bg-card">
                <div className="flex flex-wrap items-center gap-5 bg-gradient-to-r from-teal-600/10 via-emerald-600/5 to-transparent px-6 py-6">
                  <Avatar className="h-20 w-20 border-2 border-white shadow-lg ring-2 ring-teal-500/30">
                    <AvatarImage
                      src={instructor?.avatar.avatar_url}
                      alt={instructor?.name}
                    />
                    <AvatarFallback className="bg-muted text-3xl">
                      <i className="bi bi-person-circle"></i>
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-bold text-foreground">
                        {instructor?.name}
                      </h3>
                      <BadgeCheckIcon
                        className="h-5 w-5 text-teal-600"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Instructor Â· EduHub
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/user/instructorProfile/${instructor?._id}`)
                      }
                      className="mt-2 cursor-pointer text-sm font-semibold text-teal-600 transition-colors hover:text-teal-700 hover:underline"
                    >
                      View profile
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 border-t px-6 py-5 sm:grid-cols-3">
                  <div className="rounded-lg bg-muted/40 p-4 text-center">
                    <p className="text-lg font-bold text-foreground">
                      {course?.students?.length}
                    </p>
                    <p className="text-xs text-muted-foreground">students</p>
                  </div>
                  <div className="rounded-lg bg-muted/40 p-4 text-center">
                    <p className="text-lg font-bold text-foreground">
                      {avarageRating.toFixed(1)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      avg. rating
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted/40 p-4 text-center">
                    <p className="text-lg font-bold text-foreground">
                      {course?.sections?.sections.length}
                    </p>
                    <p className="text-xs text-muted-foreground">sections</p>
                  </div>
                </div>

                <div className="border-t px-6 py-5">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    About the instructor
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {instructor?.about}
                  </p>
                  
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          className="hidden self-start lg:sticky lg:top-24 lg:block"
        >
          <div className="overflow-hidden rounded-2xl border bg-card shadow-xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-4">
              <span className="text-2xl font-extrabold text-white">
                {course?.price}/-
              </span>
              <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
                Premium
              </span>
            </div>
            <div className="flex flex-col gap-2.5 p-5">
              <Button
                onClick={() =>
                  course?.students.some((student) => student._id == userId) ||
                  plans.some(
                    (sub) =>
                      sub.subscriptionId.instructorId._id ==
                      course?.instructorId._id
                  )
                    ? navigate(`/user/playCourse/${course?._id}`)
                    : cart?.courses.some((cour) => cour._id == course?._id)
                    ? navigate("/user/cart")
                    : handleCart(course?._id!)
                }
                className="w-full cursor-pointer rounded-md bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
              >
                {course?.students.some((student) => student._id == userId) ||
                plans.some(
                  (sub) =>
                    sub.subscriptionId.instructorId._id ==
                    course?.instructorId._id
                )
                  ? "Go To Class"
                  : cart?.courses.some((cour) => cour._id == course?._id)
                  ? `Go To Cart`
                  : "Add To Cart"}
              </Button>
            {plans.some(
              (sub) =>
                sub.subscriptionId.instructorId._id == course?.instructorId._id
            ) ? (
              <></>
            ) : (
              <>
                {subscriptions.length > 0 && (
                  <>
                    <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                      <span className="bg-card text-muted-foreground relative z-10 px-2">
                        Or
                      </span>
                    </div>
                    <article className="space-y-5">
                      <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">Boost your conversion rate</h2>
                      <p className="line-clamp-3 text-xs text-muted-foreground">
                        Get this course, plus all the courses of this
                        instructor, with This Plan.
                      </p>

                      <Sheet key={"bottom"}>
                        <SheetTrigger asChild>
                          <Button
                            className="bg-teal-500 w-full
                            transition-colors
                  rounded text-white text-xs font-semibold cursor-pointer hover:bg-teal-700 hover:text-white"
                          >
                            Subscribe
                          </Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="h-screen">
                          <SheetHeader>
                            <SheetTitle> Instructor Subscriptions</SheetTitle>
                            <SheetDescription></SheetDescription>
                          </SheetHeader>
                          <div className="mx-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                            {subscriptions.map((value) => (
                              <div
                                key={value._id}
                                className={
                                  "relative rounded-3xl border border-white/10 bg-gradient-to-br from-teal-600 to-teal-700 p-8 text-white shadow-xl sm:p-10"
                                }
                              >
                                <h3
                                  id={value._id}
                                  className={
                                    "text-base/7 font-semibold text-white"
                                  }
                                >
                                  {value.plan == "Monthly"
                                    ? `Monthly Plan`
                                    : `Yearly Plan.`}
                                </h3>
                                <p className="mt-4 flex items-baseline gap-x-2">
                                  <span
                                    className={
                                      "text-white text-5xl font-semibold tracking-tight"
                                    }
                                  >
                                    {value.price}
                                  </span>
                                  <span className={"text-white text-base"}>
                                    /
                                    {value.plan == "Monthly"
                                      ? `monthly`
                                      : `yearly`}
                                  </span>
                                </p>

                                <ul
                                  role="list"
                                  className={
                                    "mt-8 space-y-3 text-sm/6 sm:mt-10 text-white"
                                  }
                                >
                                  {value.description.map((feature) => (
                                    <li key={feature} className="flex gap-x-3">
                                      <CheckIcon
                                        aria-hidden="true"
                                        className={
                                          "h-5 w-5 flex-none text-teal-200"
                                        }
                                      />
                                      {feature}
                                    </li>
                                  ))}
                                </ul>
                                <a
                                  onClick={() => subscribe(value._id)}
                                  className={
                                    "mt-8 block cursor-pointer rounded-md bg-white px-3.5 py-2.5 text-center text-sm font-semibold text-teal-700 shadow-xs transition-colors hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:mt-10"
                                  }
                                >
                                  Start Subscription
                                </a>
                              </div>
                            ))}
                          </div>
                        </SheetContent>
                      </Sheet>
                      <p className="text-xs text-muted-foreground text-center">
                        Cancel anytime
                      </p>
                    </article>
                  </>
                )}
              </>
            )}
            </div>
          </div>
        </motion.aside>

      </div>
      <Footer />
    </>
  );
};

export default CourseDetailes;
