import type { ICart } from "@/@types/cartType";
import type { ICourse } from "@/@types/courseType";
import type { IInstructorRating } from "@/@types/instructorRatingType";
import type { ISubcription } from "@/@types/subscriptionType";
import type { IUserSubscribe } from "@/@types/userSubscribe";
import type { IUser } from "@/@types/userType";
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { ScrollArea, ScrollBar } from "../../components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import moment from "moment";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  ratingScheema,
  type RatingFormInputs,
} from "@/util/schemas/ratingScheema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loadStripe } from "@stripe/stripe-js";
import type { IUserProfile } from "@/@types/userProfile";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@/components/motions/StaggerGroup";
import { CheckIcon, Send, UsersIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
const stripe = await loadStripe(import.meta.env.VITE_PUBLISH_SECRET);

const labels: { [index: string]: string } = {
  0.5: "Useless",
  1: "Useless+",
  1.5: "Poor",
  2: "Poor+",
  2.5: "Ok",
  3: "Ok+",
  3.5: "Good",
  4: "Good+",
  4.5: "Excellent",
  5: "Excellent+",
};

const InstructorProfile = () => {
  const { err, doRequest } = useRequest();
  const { instructorId } = useParams();
  const userId = useSelector((state: IUser) => state._id);
  const [user, setUser] = useState<IUserProfile>();
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [cart, setCart] = useState<ICart>();
  const [reviews, setReviews] = useState<IInstructorRating[]>([]);
  const [subscriptions, setSubscriptions] = useState<ISubcription[]>([]);
  const [plans, setPlans] = useState<IUserSubscribe[]>([]);
  const navigate = useNavigate();
  const [editAlertOpen, setEditAlertOpen] = useState(false);
  const [seeMoreEditAlertOpen, setSeeMoreEditAlertOpen] = useState(false);
  const [seeMoreAlertOpen, setSeeMoreAlertOpen] = useState(false);
  const [addOpenAlert, setAddOpenAlert] = useState(false);
  const [loading, setLoading] = useState(false);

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
      url: `${userRoutes.profile}?userId=${instructorId}`,
      method: "get",
      body: {},
      onSuccess: (res) => {
        setUser(res.userData);
      },
    });

    doRequest({
      url: `${userRoutes.fetchCourses}/${instructorId}`,
      method: "get",
      body: {},
      onSuccess: (res) => {
        setCourses(res.courses);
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
    doRequest({
      url: `${userRoutes.instructorRating}/${instructorId}`,
      method: "get",
      body: {},
      onSuccess: (res) => {
        setReviews(res.ratings);
      },
    });
    doRequest({
      url: `${userRoutes.subscriptions}/${instructorId}`,
      method: "get",
      body: {},
      onSuccess: (res) => {
        setSubscriptions(res.subscriptions);
      },
    });
    doRequest({
      url: `${userRoutes.subscribe}/${userId}`,
      method: "get",
      body: {},
      onSuccess: (res) => {
        setPlans(res.plans);
      },
    });
  }, [instructorId]);
  useEffect(() => {
    err?.map((err) => toast.error(err.message));
  }, [err]);

  const handleCart = (_id: string) => {};

  const handleAddReport = (data: RatingFormInputs) => {
    setLoading(true);
    doRequest({
      url: `${userRoutes.instructorRating}`,
      method: "post",
      body: { instructorId, userId, review: data.rating, stars: data.star },
      onSuccess: async () => {
        doRequest({
          url: `${userRoutes.instructorRating}/${instructorId}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setValue("star", 1);
            setValue("rating", "");
            setLoading(false);
            setReviews(response.ratings);
            setAddOpenAlert(false);
            return toast.success("instrutcor rated succesfuly...");
          },
        });
      },
    });
  };

  const editRating = (data: RatingFormInputs, ratingId: string) => {
    setLoading(true);
    doRequest({
      url: userRoutes.instructorRating,
      body: { ratingId, review: data.rating, stars: data.star },
      method: "patch",
      onSuccess: async () => {
        await doRequest({
          url: `${userRoutes.instructorRating}/${instructorId}`,
          method: "get",
          body: {},
          onSuccess: (ratings) => {
            setReviews(ratings.ratings);
            setValue("rating", "");
            setValue("star", 1);
            setLoading(false);
            setEditAlertOpen(false);
            setSeeMoreEditAlertOpen(false);
            return toast.success("Review edit successfully..");
          },
        });
      },
    });
  };

  const handleDeleteRating = (ratingId: string) => {
    doRequest({
      url: `${userRoutes.instructorRating}/${ratingId}`,
      method: "delete",
      body: {},
      onSuccess: async () => {
        doRequest({
          url: `${userRoutes.instructorRating}/${instructorId}`,
          method: "get",
          body: {},
          onSuccess: (ratings) => {
            setReviews(ratings.ratings);
            toast.success("Review deleted successfully..");
          },
        });
      },
    });
  };

  const goToDetailes = async (customerId: string) => {
    await doRequest({
      url: `${userRoutes.customer}/${customerId}`,
      method: "get",
      body: {},
      onSuccess: (response) => {
        return (window.location.href = response.url);
      },
    });
  };

  const subscribe = async (subscriptionId: string) => {
    await doRequest({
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
  
    const createMessageWithUser = async (recipientId: string) => {
      try {
        
        await doRequest({
          url: userRoutes.chat,
          method: "post",
          body: { userId, recipientId, role: "userToInstructor" },
          onSuccess: (response) => {
            console.log(response,"respnse")
            return navigate(`/user/profile/message?chatId=${response.chat._id}`);
          },
        });
      } catch (error) {
        console.error(error);
      }
    };

  useEffect(() => {
    err?.map((err) => toast.error(err.message));
  }, [err]);

  return (
    <div>
      <Header />
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.30),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.20),transparent_50%)]" />
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-4 py-12 md:flex-row md:py-16"
        >
          <motion.div variants={staggerItem} className="shrink-0">
            <Avatar className="h-28 w-28 ring-4 ring-teal-400/40 md:h-36 md:w-36">
              <AvatarImage src={user?.avatar.avatar_url} />
              <AvatarFallback className="bg-teal-900 text-2xl font-semibold text-teal-200">
                CN
              </AvatarFallback>
            </Avatar>
          </motion.div>
          <motion.div
            variants={staggerItem}
            className="w-full rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl md:p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Instructor
            </p>
            <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">
              {user?.name}
            </h1>
            <div className="mt-3 text-sm leading-relaxed">
              <span className="font-semibold">About me : </span>
              {user?.about}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-sm font-medium">
              <i className="bi bi-star-fill text-yellow-500"></i>
              2 instructor Ratings
            </div>
            <div className="mt-4 flex items-center gap-2 font-semibold text-primary">
              Message
              <Send
                className="h-4 w-4 cursor-pointer text-primary"
                onClick={() => createMessageWithUser(user?._id!)}
              />
            </div>
          </motion.div>
        </motion.div>
      </section>
      <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-8">
        <div>
          <Tabs defaultValue="Courses" className="w-full">
            <TabsList className="grid w-full grid-cols-3 gap-1 rounded-full bg-muted p-1">
              <TabsTrigger value="Courses">Courses</TabsTrigger>
              <TabsTrigger value="Reviews">Reviews</TabsTrigger>
              <TabsTrigger value="Subscriptions">Subscriptions</TabsTrigger>
            </TabsList>
            <TabsContent value="Courses">
              <div className="px-1">
                <div>
                  <ScrollArea className="rounded-xl border bg-card/60">
                    <div className="relative flex">
                      <div className="flex gap-4 px-4 py-4">
                        {courses.map((course) => (
                          <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.35 }}
                            className="group flex w-[260px] flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-xl"
                            key={course._id}
                          >
                            <div className="relative overflow-hidden">
                              <img
                                src={course.image.image_url}
                                alt={course.title}
                                loading="lazy"
                                className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                                {course.level}
                              </span>
                            </div>
                            <div className="flex flex-1 flex-col gap-2 p-4 text-sm">
                              <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
                                {course.title}
                              </h3>
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <UsersIcon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  {course.students.length} students
                                </span>
                                <span className="text-sm font-extrabold text-teal-600 dark:text-teal-400">
                                  {course.price}/-
                                </span>
                              </div>
                              <div className="flex flex-col gap-2">
                                <button
                                  onClick={() =>
                                    navigate(
                                      `/user/courseDetailes/${course._id}`
                                    )
                                  }
                                  className="w-full cursor-pointer rounded-md border border-teal-600 bg-background py-2 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-50 dark:border-teal-700 dark:text-teal-400 dark:hover:bg-teal-950"
                                >
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    course.students.some(
                                      (student) => student._id == userId
                                    ) ||
                                    plans.some(
                                      (sub) =>
                                        sub.subscriptionId.instructorId._id ==
                                        course.instructorId._id
                                    )
                                      ? navigate(
                                          `/user/playCourse/${course._id}`
                                        )
                                      : cart?.courses.some(
                                          (cour) => cour._id == course._id
                                        )
                                      ? navigate("/user/cart")
                                      : handleCart(course._id)
                                  }
                                  className="w-full cursor-pointer rounded-md bg-teal-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                                >
                                  {course.students.some(
                                    (student) => student._id == userId
                                  ) ||
                                  plans.some(
                                    (sub) =>
                                      sub.subscriptionId.instructorId._id ==
                                      course.instructorId._id
                                  )
                                    ? "Go To Class"
                                    : cart?.courses.some(
                                        (cour) => cour._id == course._id
                                      )
                                    ? "Go To Cart"
                                    : "Add To Cart"}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="Reviews">
              <div className="mx-3">
                <div>
                  <ScrollArea className="h-[380px] w-full rounded-xl border bg-card">
                    <div className="m-3">
                      <h3 className="my-3 text-base font-bold">Reviews</h3>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {reviews.length > 0 ? (
                          reviews.slice(0, 4).map((reviw) => (
                            <div className="rounded-xl border bg-card shadow-sm" key={reviw._id}>
                              <div className="m-3">
                                <div className="flex  justify-between items-center">
                                  <div className="flex gap-3">
                                    <Avatar>
                                      <AvatarImage
                                        src={reviw?.userId.avatar.avatar_url}
                                        alt="instrutcor profile"
                                      />
                                      <AvatarFallback>
                                        <i className="bi bi-person-circle text-2xl"></i>
                                      </AvatarFallback>
                                    </Avatar>
                                    <p className="text-foreground font-medium">
                                      {reviw.userId.name}
                                    </p>
                                  </div>
                                  <div className="flex gap-2">
                                    <Dialog
                                      open={editAlertOpen}
                                      onOpenChange={() => {
                                        if (editAlertOpen) {
                                          setValue("rating", "");
                                          setValue("star", 1);
                                        }
                                        setEditAlertOpen(!editAlertOpen);
                                      }}
                                    >
                                      <DialogTrigger asChild>
                                        {reviw.userId._id == userId && (
                                          <i
                                            onClick={() => {
                                              setEditAlertOpen(true);
                                              setValue("rating", reviw.review);
                                              setValue("star", reviw.stars);
                                            }}
                                            className="bi bi-pencil-square cursor-pointer"
                                          ></i>
                                        )}
                                      </DialogTrigger>

                                      <DialogContent className="sm:max-w-[425px]">
                                        <AlertDialogHeader>
                                          <DialogTitle>Edit Rating</DialogTitle>
                                          <DialogDescription>
                                            edit your rating
                                          </DialogDescription>
                                        </AlertDialogHeader>
                                        <div className="text-center">
                                          {[...Array(5)].map((_, index) => {
                                            const star = watch("star");
                                            return (
                                              <i
                                                {...register("star")}
                                                key={index}
                                                onMouseEnter={() =>
                                                  setValue("star", index + 1)
                                                }
                                                className={`bi text-amber-400 ${
                                                  index + 1 <= star
                                                    ? "bi-star-fill animate-pulse"
                                                    : "bi-star"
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
                                        <textarea
                                          className="h-30 w-full rounded-lg border border-input bg-background p-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring"
                                          {...register("rating")}
                                          placeholder="Type your mesage"
                                        />
                                        {errors.rating && (
                                          <p className="text-red-500 text-sm">
                                            {errors.rating.message}
                                          </p>
                                        )}
                                        <div className="text-center">
                                          <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                              <Button
                                                disabled={loading}
                                                type="button"
                                                className="bg-teal-600 hover:bg-teal-700 rounded text-white font-semibold cursor-pointer"
                                              >
                                                {loading ? (
                                                  <>
                                                    Loading...
                                                    <span className="animate-spin inline-block text-lg">
                                                      <i className="bi bi-arrow-repeat"></i>
                                                    </span>
                                                  </>
                                                ) : (
                                                  <>Save</>
                                                )}
                                              </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                              <AlertDialogHeader>
                                                <AlertDialogTitle>
                                                  Are you absolutely sure?
                                                </AlertDialogTitle>
                                                <AlertDialogDescription>
                                                  This action cannot be undone.
                                                  This will permanently save
                                                  your data from our servers.
                                                </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                <AlertDialogCancel className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white cursor-pointer">
                                                  Cancel
                                                </AlertDialogCancel>
                                                <AlertDialogAction
                                                  onClick={() =>
                                                    handleSubmit((data) =>
                                                      editRating(
                                                        data,
                                                        reviw._id
                                                      )
                                                    )()
                                                  }
                                                  className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white cursor-pointer"
                                                >
                                                  Continue
                                                </AlertDialogAction>
                                              </AlertDialogFooter>
                                            </AlertDialogContent>
                                          </AlertDialog>
                                        </div>
                                      </DialogContent>
                                    </Dialog>

                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        {reviw.userId._id == userId && (
                                          <i className="bi bi-trash-fill cursor-pointer"></i>
                                        )}
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                          <AlertDialogTitle>
                                            Are you absolutely sure?
                                          </AlertDialogTitle>
                                          <AlertDialogDescription>
                                            This action cannot be undone. This
                                            will permanently delete this review
                                            and remove data from our servers.
                                          </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                          <AlertDialogAction
                                            className="bg-teal-600 hover:bg-teal-700 cursor-pointer"
                                            type="button"
                                          >
                                            Cancel
                                          </AlertDialogAction>
                                          <AlertDialogAction
                                            onClick={() =>
                                              handleDeleteRating(reviw._id)
                                            }
                                            type="button"
                                            className="bg-teal-600 hover:bg-teal-700 cursor-pointer"
                                          >
                                            Continue
                                          </AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                    </AlertDialog>
                                  </div>
                                </div>
                                <div className="text-sm my-2">
                                  <div>
                                    {reviw.stars}
                                    <i className="bi bi-star-fill text-yellow-500 animate-pulse"></i>{" "}
                                    {labels[`${reviw.stars}`]}
                                  </div>
                                  {reviw.review}
                                </div>
                                <p className="text-foreground font-medium text-xs">
                                  {" "}
                                  {moment(reviw.updatedAt).calendar()}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="border">
                            <div className="m-3 text-sm italic text-muted-foreground">No reviews yet</div>
                          </div>
                        )}
                      </div>
                      <div className="flex justify-between mt-2">
                        <span className="text-teal-600 underline font-semibold ">
                          <Dialog
                            open={seeMoreAlertOpen}
                            onOpenChange={setSeeMoreAlertOpen}
                          >
                            <DialogTrigger className="text-teal-700 underline cursor-pointer font-semibold">
                              {reviews.length > 0 && " See more..."}
                            </DialogTrigger>

                            <DialogTitle>
                              <DialogDescription></DialogDescription>
                              <DialogContent className="sm:max-w-[900px]">
                                <div>
                                  <h3 className="my-3 text-base font-bold">Reviews & Ratings</h3>
                                  <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                                    <div className="grid gap-3 sm:grid-cols-2">
                                      {reviews.map((rating) => (
                                        <div
                                          key={rating._id}
                                          className="border"
                                        >
                                          <div className="m-3">
                                            <div className="flex justify-between">
                                              <div className="flex  gap-3 items-center">
                                                <Avatar>
                                                  <AvatarImage
                                                    src={
                                                      rating.userId.avatar
                                                        .avatar_url
                                                    }
                                                    alt="instrutcor profile"
                                                  />
                                                  <AvatarFallback>
                                                    {" "}
                                                    <i className="bi bi-person-circle text-2xl"></i>
                                                  </AvatarFallback>
                                                </Avatar>
                                                <p className="text-foreground font-medium">
                                                  {rating.userId.name}
                                                </p>
                                              </div>
                                              <div className="flex gap-2">
                                                <Dialog
                                                  open={seeMoreEditAlertOpen}
                                                  onOpenChange={() => {
                                                    setSeeMoreEditAlertOpen(
                                                      !seeMoreEditAlertOpen
                                                    );
                                                    if (seeMoreEditAlertOpen) {
                                                      setValue("rating", "");
                                                      setValue("star", 1);
                                                    }
                                                    setValue(
                                                      "rating",
                                                      rating.review
                                                    );
                                                    setValue(
                                                      "star",
                                                      rating.stars
                                                    );
                                                  }}
                                                >
                                                  <form>
                                                    <DialogTrigger asChild>
                                                      {rating.userId._id ==
                                                        userId && (
                                                        <i className="bi bi-pencil-square cursor-pointer"></i>
                                                      )}
                                                    </DialogTrigger>
                                                    <DialogContent className="sm:max-w-[425px]">
                                                      <DialogHeader>
                                                        <DialogTitle>
                                                          Edit Your Rating
                                                        </DialogTitle>
                                                        <DialogDescription></DialogDescription>
                                                      </DialogHeader>
                                                      <div className="text-center">
                                                        {[...Array(5)].map(
                                                          (_, index) => {
                                                            const star =
                                                              watch("star");
                                                            return (
                                                              <i
                                                                {...register(
                                                                  "star"
                                                                )}
                                                                key={index}
                                                                onMouseEnter={() =>
                                                                  setValue(
                                                                    "star",
                                                                    index + 1
                                                                  )
                                                                }
                                                                className={`bi text-amber-600  ${
                                                                  index + 1 <=
                                                                  star
                                                                    ? "bi-star-fill animate-pulse"
                                                                    : "bi-star"
                                                                }`}
                                                              ></i>
                                                            );
                                                          }
                                                        )}
                                                        {errors.star && (
                                                          <p className="text-red-500 text-sm">
                                                            {
                                                              errors.star
                                                                .message
                                                            }
                                                          </p>
                                                        )}
                                                      </div>
                                                      <div className="grid gap-4">
                                                        <label htmlFor="rating">
                                                          Enter your message
                                                        </label>
                                                        <textarea
                                                          className="w-full rounded-lg border border-input bg-background p-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring"
                                                          {...register(
                                                            "rating"
                                                          )}
                                                          id="rating"
                                                          name="rating"
                                                          placeholder="Enter your review here"
                                                        />
                                                        {errors.rating && (
                                                          <p className="text-red-500 text-sm">
                                                            {
                                                              errors.rating
                                                                .message
                                                            }
                                                          </p>
                                                        )}
                                                      </div>

                                                      <DialogFooter>
                                                        <DialogClose
                                                          onClick={() =>
                                                            setSeeMoreEditAlertOpen(
                                                              !seeMoreEditAlertOpen
                                                            )
                                                          }
                                                          className="bg-teal-600 px-2 py-2  rounded text-white cursor-pointer font-semibold hover:bg-teal-700"
                                                        >
                                                          Cancel
                                                        </DialogClose>
                                                        <AlertDialog>
                                                          <AlertDialogTrigger
                                                            className={`rounded text-white px-2 py-2  font-semibold ${
                                                              loading
                                                                ? "bg-teal-300"
                                                                : "bg-teal-600 hover:bg-teal-700 cursor-pointer"
                                                            }`}
                                                            disabled={
                                                              errors.rating ||
                                                              errors.star ||
                                                              loading
                                                                ? true
                                                                : false
                                                            }
                                                          >
                                                            {loading ? (
                                                              <>
                                                                Loading...
                                                                <span className="animate-spin inline-block">
                                                                  <i className="bi bi-arrow-repeat"></i>
                                                                </span>
                                                              </>
                                                            ) : (
                                                              <>Save changes</>
                                                            )}
                                                          </AlertDialogTrigger>
                                                          <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                              <AlertDialogTitle>
                                                                Are you
                                                                absolutely sure?
                                                              </AlertDialogTitle>
                                                              <AlertDialogDescription>
                                                                This action
                                                                cannot be
                                                                undone. This
                                                                will permanently
                                                                save your data
                                                                from our
                                                                servers.
                                                              </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                              <AlertDialogCancel className="bg-teal-600 cursor-pointer rounded text-white px-2 py-2 font-semibold hover:bg-teal-700 hover:text-white">
                                                                Cancel
                                                              </AlertDialogCancel>
                                                              <AlertDialogAction
                                                                className="bg-teal-600  cursor-pointer rounded text-white px-2 py-2 font-semibold hover:bg-teal-700"
                                                                onClick={() =>
                                                                  handleSubmit(
                                                                    (data) =>
                                                                      editRating(
                                                                        data,
                                                                        rating._id
                                                                      )
                                                                  )()
                                                                }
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

                                                <AlertDialog>
                                                  <AlertDialogTrigger asChild>
                                                    {rating.userId._id ==
                                                      userId && (
                                                      <i
                                                        className={`bi bi-trash-fill cursor-pointer`}
                                                      ></i>
                                                    )}
                                                  </AlertDialogTrigger>
                                                  <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                      <AlertDialogTitle>
                                                        Are you absolutely sure?
                                                      </AlertDialogTitle>
                                                      <AlertDialogDescription>
                                                        This action cannot be
                                                        undone. This will
                                                        permanently delete your
                                                        review from our servers.
                                                      </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                      <AlertDialogCancel className="bg-teal-600 rounded text-white px-2 py-2 font-semibold hover:bg-teal-700 hover:text-white  cursor-pointer">
                                                        Cancel
                                                      </AlertDialogCancel>
                                                      <AlertDialogAction
                                                        className="bg-teal-600 rounded text-white px-2 py-2 font-semibold hover:bg-teal-700  cursor-pointer"
                                                        onClick={() =>
                                                          handleDeleteRating(
                                                            rating._id
                                                          )
                                                        }
                                                      >
                                                        Continue
                                                      </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                  </AlertDialogContent>
                                                </AlertDialog>
                                              </div>
                                            </div>

                                            <div className="text-sm my-2">
                                              {rating.review}
                                            </div>
                                            <p className="text-foreground font-medium text-xs">
                                              {" "}
                                              {moment(
                                                rating.createdAt
                                              ).calendar()}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                </div>
                              </DialogContent>
                            </DialogTitle>
                          </Dialog>
                        </span>

                        <span className="text-teal-600 underline font-semibold ">
                          <Dialog
                            open={addOpenAlert}
                            onOpenChange={() => {
                              if (addOpenAlert) {
                                setValue("rating", "");
                                setValue("star", 1);
                              }
                              setAddOpenAlert(!addOpenAlert);
                            }}
                          >
                            {reviews.find((rev) => rev.userId._id == userId) ? (
                              ""
                            ) : (
                              <>
                                {courses.find((course) =>
                                  course.students.some(
                                    (stu) => stu._id == userId
                                  )
                                ) ||
                                plans.some(
                                  (sub) =>
                                    sub.subscriptionId.instructorId._id ==
                                    instructorId
                                ) ? (
                                  <DialogTrigger
                                    className="cursor-pointer underline"
                                    onClick={() => setAddOpenAlert(true)}
                                  >
                                    Add Review
                                  </DialogTrigger>
                                ) : (
                                  ""
                                )}
                              </>
                            )}

                            <DialogContent className="sm:max-w-[425px]">
                              <AlertDialogHeader>
                                <DialogTitle>Add Rating</DialogTitle>
                                <DialogDescription>
                                  {" "}
                                  How whould you like to reate this instructor?
                                </DialogDescription>
                              </AlertDialogHeader>
                              <div className="text-center">
                                {[...Array(5)].map((_, index) => {
                                  const star = watch("star");
                                  return (
                                    <i
                                      {...register("star")}
                                      key={index}
                                      onMouseEnter={() =>
                                        setValue("star", index + 1)
                                      }
                                      className={`bi text-amber-400 ${
                                        index + 1 <= star
                                          ? "bi-star-fill animate-pulse"
                                          : "bi-star"
                                      }`}
                                    ></i>
                                  );
                                })}
                              </div>
                              <textarea
                                className="h-30 w-full rounded-lg border border-input bg-background p-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring"
                                {...register("rating")}
                                placeholder="Type your mesage"
                              />
                              {errors.rating && (
                                <p className="text-red-500 text-sm">
                                  {errors.rating.message}
                                </p>
                              )}
                              <div className="text-center">
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <button
                                      disabled={loading}
                                      type="button"
                                      className="bg-teal-600 hover:bg-teal-700 rounded px-2 py-1 text-white font-semibold cursor-pointer"
                                    >
                                      {loading ? (
                                        <>
                                          Loading...
                                          <span className="animate-spin inline-block text-lg">
                                            <i className="bi bi-arrow-repeat"></i>
                                          </span>
                                        </>
                                      ) : (
                                        <>Add</>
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
                                        permanently save to our servers.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white cursor-pointer">
                                        Cancel
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        className="bg-teal-600 hover:bg-teal-700 cursor-pointer"
                                        onClick={() =>
                                          handleSubmit(handleAddReport)()
                                        }
                                      >
                                        Continue
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </span>
                      </div>
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="Subscriptions">
              <div className="px-1">
                <div>
                  <ScrollArea>
                    <div className="relative flex">
                      <div className="flex items-stretch gap-4 px-2 py-4">
                        {
                          subscriptions.length > 0 ? (
                             <>
                               {subscriptions.map((value) => (
                          <div
                            key={value._id}
                            className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-teal-600 via-emerald-600 to-teal-700 p-6 shadow-xl sm:p-8"
                          >
                            <h3
                              className={"text-base/7 font-semibold text-white"}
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
                                {value.plan == "Monthly" ? `monthly` : `yearly`}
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
                                      "h-6 w-5 flex-none text-teal-400"
                                    }
                                  />
                                  {feature}
                                </li>
                              ))}
                            </ul>
                            {plans.length > 0 ? (
                              (() => {
                                let customerId: string;
                                const isSubscribed = subscriptions.some((sub) =>
                                  plans.some((plan) => {
                                    if (sub._id === plan.subscriptionId._id) {
                                      customerId = plan.customerId;
                                      return true;
                                    }
                                  })
                                );
                                return isSubscribed ? (
                                  <button
                                    type="button"
                                    onClick={() => goToDetailes(customerId)}
                                    className={"mt-8 block rounded-md px-3.5 py-2.5 cursor-pointer text-center text-sm font-semibold w-full focus-visible:outline-2 focus-visible:outline-offset-2 sm:mt-10 bg-white text-teal-700 shadow-md hover:bg-teal-50 focus-visible:outline-white"}>
                                    View details
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => subscribe(value._id)}
                                    type="button"
                                    className={
                                "mt-8 block rounded-md px-3.5 py-2.5 cursor-pointer text-center text-sm font-semibold focus-visible:outline-2  w-full focus-visible:outline-offset-2 sm:mt-10 bg-white text-teal-700 shadow-md hover:bg-teal-50 focus-visible:outline-white"
                              }
                                  >
                                    Start Subscription
                                  </button>
                                );
                              })()
                            ) : (
                              <>
                                <button
                                  onClick={() => subscribe(value._id)}
                                  type="button"
                                  className={
                                "mt-8 block rounded-md w-full px-3.5 py-2.5 cursor-pointer text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 sm:mt-10 bg-white text-teal-700 shadow-md hover:bg-teal-50 focus-visible:outline-white"
                              }
                                >
                                  Start Subscription
                                </button>
                              </>
                            )}
                       
                          </div>
                        ))}
                             </>
                          ):(
                              <>
                                <p className="text-sm font-medium text-muted-foreground">
                                  No subscriptions for this instructor
                                </p>
                              </>
                          )
                        }
                      </div>
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default React.memo(InstructorProfile);
