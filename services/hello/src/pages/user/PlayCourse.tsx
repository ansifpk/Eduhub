import type { ICourse } from "@/@types/courseType";
import type { IInstructorRating } from "@/@types/instructorRatingType";
import type { ILecture } from "@/@types/lectureType";
import type { IRating } from "@/@types/ratingType";
import type { IReport } from "@/@types/report";
import type { IUser } from "@/@types/userType";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../components/ui/accordion";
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
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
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
import { ScrollArea } from "../../components/ui/scroll-area";
import { Separator } from "../../components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import {
  ratingScheema,
  type RatingFormInputs,
} from "@/util/schemas/ratingScheema";
import {
  reportScheema,
  type reportScheemaFormInputs,
} from "@/util/schemas/reportScheema";
import { zodResolver } from "@hookform/resolvers/zod";
import moment from "moment";
import { motion } from "motion/react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

const labels: { [index: string]: string } = {
  1: "Useless",
  2: "Poor",
  3: "Ok",
  4: "Good",
  5: "Excellent",
};

const PlayCourse = () => {
  const [course, setCourse] = useState<ICourse>();
  const [chapter, setChapter] = useState<string | File>("");
  const [ratingId, setRatingId] = useState("");
  const [editAlertOpen, setEditAlertOpen] = useState(false);
  const [reportAlertOpen, setReportAlertOpen] = useState(false);
  const [seeMoreEditAlertOpen, setSeeMoreEditAlertOpen] = useState(false);
  const [addOpenAlert, setAddOpenAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lecture, setLecture] = useState<ILecture>();
  const [reports, setReports] = useState<IReport[]>([]);
  const [ratings, setRatings] = useState<IRating[]>([]);
  const [instructorRatings, setInstructorRatings] = useState<
    IInstructorRating[]
  >([]);

  const { courseId } = useParams();
  const userId = useSelector((state: IUser) => state._id);
  const navigate = useNavigate();
  const { doRequest, err } = useRequest();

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

  const {
    register: registerReport,
    handleSubmit: handleSubmitReport,
    setValue: setValueReport,
    formState: { errors: reportErrors },
  } = useForm<reportScheemaFormInputs>({
    resolver: zodResolver(reportScheema),
    defaultValues: {
      report: "",
    },
  });

  useEffect(() => {
    doRequest({
      url: `${userRoutes.courseDeatiles}/${courseId}`,
      method: "get",
      body: {},
      onSuccess: async (res) => {
        setCourse(res.course);
        setLecture(res.course.sections.sections[0].lectures[0]);
        setChapter(
          res.course.sections.sections[0].lectures[0].content.video_url
        );
        doRequest({
          url: `${userRoutes.report}/${userId}/${courseId}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setReports(response.reports);
          },
        });
        doRequest({
          url: `${userRoutes.instructorRating}/${res.course.instructorId._id}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setInstructorRatings(response.ratings);
          },
        });
        doRequest({
          url: `${userRoutes.ratingCourse}/${courseId}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setRatings(response.rating);
          },
        });
      },
    });
  }, [courseId]);

  const handleRating = (data: RatingFormInputs) => {
    setLoading(true);
    doRequest({
      url: userRoutes.ratingCourse,
      method: "post",
      body: { review: data.rating, stars: data.star, courseId, userId },
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.ratingCourse}/${courseId}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setLoading(false);
            setAddOpenAlert(false);
            setValue("star", 1);
            setValue("rating", "");
            toast.success("Successfully added your review ");
            setRatings(response.rating);
          },
        });
      },
    });
  };
  const editRating = (data: RatingFormInputs) => {
    setLoading(true);
    doRequest({
      url: `${userRoutes.ratingCourse}/${ratingId}`,
      method: "patch",
      body: { review: data.rating, stars: data.star },
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.ratingCourse}/${courseId}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setLoading(false);
            toast.success("Review updated successfully...");
            setRatings(response.rating);
            setValue("star", 1);
            setValue("rating", "");
            setEditAlertOpen(false);
            setSeeMoreEditAlertOpen(false);
          },
        });
      },
    });
  };

  const handleDeleteRating = (ratingId: string) => {
    setLoading(true);
    doRequest({
      url: `${userRoutes.ratingCourse}/${ratingId}`,
      method: "delete",
      body: {},
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.ratingCourse}/${courseId}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setLoading(false);
            setRatings(response.rating);
            toast.success("Review deleted successfully..");
          },
        });
      },
    });
  };

  const handleReport = async (data: reportScheemaFormInputs, url: string) => {
    setLoading(true);
    doRequest({
      url: `${userRoutes.report}/${userId}`,
      body: { content: url, courseId, report: data.report },
      method: "post",
      onSuccess: () => {
        doRequest({
          url: `${userRoutes.report}/${userId}/${courseId}`,
          method: "get",
          body: {},
          onSuccess: (response) => {
            setReports(response.reports);
            setLoading(false);
            setValueReport("report", "");
            setReportAlertOpen(false);
            toast.success("reported successfully");
          },
        });
      },
    });
  };

  useEffect(() => {
    setLoading(false);
    err?.map((err) => toast.error(err.message));
  }, [err]);

  return (
    <div>
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 md:flex-row md:justify-center">
        <div className="w-full min-w-0 md:w-[650px]">
          <div className="flex items-center gap-3 px-3 pt-3">
            <button
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-input bg-background transition-colors hover:bg-accent"
              onClick={() => navigate(-1)}
            >
              <i className="bi bi-arrow-left"></i>
            </button>
            <div className="flex w-full items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2 shadow-sm">
              <div className="min-w-0">
                <h3 className="line-clamp-1 text-sm font-semibold">
                  {course?.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {course?.sections.sections.length} contents
                </p>
              </div>
              <Dialog
                open={reportAlertOpen}
                onOpenChange={() => {
                  if (reportAlertOpen) {
                    setValueReport("report", "");
                  }
                  setReportAlertOpen(!reportAlertOpen);
                }}
              >
                {reports.find((rep) => rep.userId._id == userId) ? (
                  ""
                ) : (
                  <DialogTrigger asChild>
                    <button
                      onClick={() => setReportAlertOpen(true)}
                      className="mr-5 cursor-pointer rounded-md border border-destructive/40 bg-background px-3 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive hover:text-white"
                    >
                      Report
                    </button>
                  </DialogTrigger>
                )}

                <DialogContent className="sm:max-w-[425px]">
                  <AlertDialogHeader>
                    <DialogTitle>Report</DialogTitle>
                    <DialogDescription>
                      Your reporting the video {lecture?.title}. of course{" "}
                      {course?.title}
                    </DialogDescription>
                  </AlertDialogHeader>
                  <textarea
                    className="h-30 w-full rounded-lg border border-input bg-background p-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring"
                    {...registerReport("report")}
                    placeholder="Type your message"
                  />
                  {reportErrors.report && (
                    <p className="text-red-500 text-sm">
                      {reportErrors.report.message}
                    </p>
                  )}
                  <div className="text-center">
                    <button
                      disabled={loading}
                      onClick={() =>
                        handleSubmitReport((data) =>
                          handleReport(
                            data,
                            lecture?.content.video_url as string
                          )
                        )()
                      }
                      type="button"
                      className="cursor-pointer rounded-md bg-destructive px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-destructive/90"
                    >
                      {loading ? (
                        <>
                          Loading...
                          <span className="animate-spin inline-block text-lg">
                            <i className="bi bi-arrow-repeat"></i>
                          </span>
                        </>
                      ) : (
                        <>Report</>
                      )}
                    </button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <div className="m-2">
            <div className="overflow-hidden rounded-xl border bg-black shadow-sm">
              {chapter ? (
                <video
                  src={chapter as string}
                  autoPlay
                  controls
                  muted={false}
                  controlsList="nodownload"
                  className="aspect-video w-full"
                />
              ) : (
                <p className="p-10 text-center text-sm text-white/70">
                  Video not available
                </p>
              )}
            </div>

            <div className="mt-4 w-full md:hidden">
              <div className="rounded-xl border bg-card shadow-sm">
                <div className="m-3 space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Course contents</p>

                  {course &&
                    course.sections.sections.map((section, index) => (
                      <Accordion
                        key={index}
                        type="multiple"
                        className="w-full rounded-lg border px-3"
                      >
                        <AccordionItem value={`Section - ${index + 1}`}>
                          <AccordionTrigger className="cursor-pointer">
                            <span className="font-bold px-4">
                              {section.sectionTitle}
                            </span>
                          </AccordionTrigger>
                          {section.lectures.map((lecture, ind) => (
                            <AccordionContent
                              key={ind}
                              onClick={() => {
                                setLecture(lecture);
                                setChapter(lecture.content.video_url);
                              }}
                              className="mx-1 my-1 flex cursor-pointer items-center justify-between rounded-md px-2 py-2 transition-colors hover:bg-muted"
                            >
                              <div className="cursor-pointer flex gap-2">
                                <span>{lecture.title}</span>
                                {chapter == lecture.content.video_url && (
                                  <i className="bi bi-play-circle-fill text-teal-600"></i>
                                )}
                              </div>
                              <div>{lecture.duration}</div>
                            </AccordionContent>
                          ))}
                        </AccordionItem>
                      </Accordion>
                    ))}
                </div>
              </div>
            </div>

            <div className="m-2">
          <Tabs defaultValue="Description" className="w-full">
            <TabsList className="grid w-full grid-cols-3 gap-1 rounded-full bg-muted p-1">
                  <TabsTrigger value="Description">Description</TabsTrigger>
                  <TabsTrigger value="Reviews&ratings">
                    Reviews & ratings
                  </TabsTrigger>
                  <TabsTrigger value="Instructor">Instructor</TabsTrigger>
                </TabsList>
                <TabsContent value="Description">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="space-y-2">
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-bold">
                            {course?.title}
                          </h3>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Last updated {course?.createdAt.slice(0, 10)}
                          </p>
                        </div>
                        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                          {course?.description}
                        </p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          <div className="rounded-lg border bg-muted/40 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Category
                            </p>
                            <p className="mt-1 text-sm font-semibold">
                              {course?.category}
                            </p>
                          </div>
                          <div className="rounded-lg border bg-muted/40 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Topic
                            </p>
                            <p className="mt-1 text-sm font-semibold">
                              {course?.subCategory}
                            </p>
                          </div>
                          <div className="rounded-lg border bg-muted/40 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Price
                            </p>
                            <p className="mt-1 text-sm font-semibold">
                              {course?.price}
                            </p>
                          </div>
                          <div className="rounded-lg border bg-muted/40 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Level
                            </p>
                            <p className="mt-1 text-sm font-semibold">
                              {course?.level}
                            </p>
                          </div>
                        </div>
                      </div>
                        <div>
                          <h3 className="text-base font-bold">Tests</h3>
                          <div>
                            {course?.test ? (
                              course.test?.students.some(
                                (val) => val.user == userId
                              ) ? (
                                <div className="flex h-[200px] w-[150px] flex-col gap-2">
                                  <div className="h-[150px] w-full rounded-xl border bg-card shadow-sm">
                                    <h4 className="font-medium text-sm text-center">
                                      Your Score
                                    </h4>
                                    <div className="flex h-full w-full items-center justify-center">
                                      <h1 className="text-4xl font-extrabold text-teal-600">
                                        {
                                          course.test.students.find(
                                            (val) => val.user == userId
                                          )?.score
                                        }
                                      </h1>
                                    </div>
                                  </div>
                                  <button
                                    disabled
                                    className="w-full rounded-md bg-teal-600/60 p-2 text-xs font-semibold text-white"
                                  >
                                    Test Attended
                                  </button>
                                </div>
                              ) : (
                                <div className="flex flex-col w-[150px] h-[200px] gap-2">
                                  <img
                                    className="h-[200px] w-full rounded-xl border object-cover shadow-sm"
                                    src={course.image.image_url}
                                  />
                                  <button
                                    className="w-full cursor-pointer rounded-md bg-teal-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                                    onClick={() =>
                                      navigate(
                                        `/user/assesmentTest/${course.test._id}`
                                      )
                                    }
                                  >
                                    Go to test
                                  </button>
                                </div>
                              )
                            ) : (
                              <p className="text-sm text-muted-foreground">No Tests Available for this Course.</p>
                            )}
                          </div>
                        </div>
                    </div>
                  </motion.div>
                </TabsContent>
                <TabsContent value="Reviews&ratings">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="space-y-2">
                      <div>
                        <h3 className="my-3 text-base font-bold">Reviews & Ratings</h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {ratings.length > 0 ? (
                            ratings.map((val: IRating, index) => (
                              <div
                                className="rounded-xl border bg-card shadow-sm"
                                key={index}
                              >
                                <div className="m-3">
                                  <div className="flex items-center justify-between">
                                    <div className="flex justify-center gap-3 items-center">
                                      <Avatar>
                                        <AvatarImage
                                          src={val.userId.avatar.avatar_url}
                                          alt="user profile"
                                        />
                                        <AvatarFallback>
                                          <i className="bi bi-person-circle text-2xl"></i>
                                        </AvatarFallback>
                                      </Avatar>
                                      <p className="text-foreground font-medium">
                                        {val.userId.name}
                                      </p>
                                    </div>
                                    <div className="flex gap-2">
                                      <Dialog
                                        open={editAlertOpen}
                                        onOpenChange={() => {
                                          setEditAlertOpen(!editAlertOpen);
                                          setValue("rating", val.review);
                                          setValue("star", val.stars);
                                        }}
                                      >
                                        <form>
                                          <DialogTrigger asChild>
                                            {val.userId._id == userId && (
                                              <i
                                                onClick={() => {
                                                  setRatingId(val._id);
                                                }}
                                                className="bi bi-pencil-square"
                                              ></i>
                                            )}
                                          </DialogTrigger>
                                          <DialogContent className="sm:max-w-[425px]">
                                            <DialogHeader>
                                              <DialogTitle>
                                                Edit Your Rating
                                              </DialogTitle>
                                              <DialogDescription></DialogDescription>
                                            </DialogHeader>
                                            <div>
                                              {[...Array(5)].map((_, index) => {
                                                const star = watch("star");
                                                return (
                                                  <i
                                                    {...register("star")}
                                                    key={index}
                                                    onMouseEnter={() =>
                                                      setValue(
                                                        "star",
                                                        index + 1
                                                      )
                                                    }
                                                    className={`bi ${
                                                      index + 1 <= star
                                                        ? "bi-star-fill"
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
                                            <div className="grid gap-4">
                                              <label htmlFor="rating">
                                                Enter your message
                                              </label>
                                              <textarea
                                                className="w-full rounded-lg border border-input bg-background p-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring"
                                                {...register("rating")}
                                                id="rating"
                                                name="rating"
                                                placeholder="Enter your review here"
                                              />
                                              {errors.rating && (
                                                <p className="text-red-500 text-sm">
                                                  {errors.rating.message}
                                                </p>
                                              )}
                                            </div>

                                            <DialogFooter>
                                              <DialogClose
                                                onClick={() =>
                                                  setEditAlertOpen(
                                                    !editAlertOpen
                                                  )
                                                }
                                                className="rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                                              >
                                                Cancel
                                              </DialogClose>
                                              <AlertDialog>
                                                <AlertDialogTrigger
                                                  className={`rounded text-white px-2 py-2 font-semibold ${
                                                    loading
                                                      ? "bg-teal-600/60"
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
                                                      <span className="animate-spin inline-block text-lg">
                                                        <i className="bi bi-arrow-repeat"></i>
                                                      </span>
                                                    </>
                                                  ) : (
                                                    <>Save changes </>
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
                                                      account and remove your
                                                      data from our servers.
                                                    </AlertDialogDescription>
                                                  </AlertDialogHeader>
                                                  <AlertDialogFooter>
                                                    <AlertDialogCancel className="rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 hover:text-white">
                                                      Cancel
                                                    </AlertDialogCancel>
                                                    <AlertDialogAction
                                                      className="rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                                                      onClick={() =>
                                                        handleSubmit(
                                                          editRating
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
                                        {val.userId._id == userId &&
                                          (loading ? (
                                            <i
                                              className={`bi bi-trash-fill`}
                                            ></i>
                                          ) : (
                                            <AlertDialogTrigger asChild>
                                              <i
                                                className={`bi bi-trash-fill cursor-pointer`}
                                              ></i>
                                            </AlertDialogTrigger>
                                          ))}
                                        <AlertDialogContent>
                                          <AlertDialogHeader>
                                            <AlertDialogTitle>
                                              Are you absolutely sure?
                                            </AlertDialogTitle>
                                            <AlertDialogDescription>
                                              This action cannot be undone. This
                                              will permanently delete this
                                              review and remove data from our
                                              servers.
                                            </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                            <AlertDialogAction
                                              className="bg-teal-600 hover:bg-teal-700"
                                              type="button"
                                            >
                                              Cancel
                                            </AlertDialogAction>
                                            <AlertDialogAction
                                              onClick={() =>
                                                handleDeleteRating(val._id)
                                              }
                                              type="button"
                                              className="bg-teal-600 hover:bg-teal-700"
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
                                      <i className="bi bi-star-fill text-yellow-500">
                                        {" "}
                                        {val.stars} {labels[`${val.stars}`]}
                                      </i>
                                    </div>
                                    {val.review}
                                  </div>
                                  <p className="text-foreground font-medium text-xs">
                                    {" "}
                                    {moment(val.updatedAt).calendar()}
                                  </p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="col-span-full rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No ratings for this course</div>
                          )}
                        </div>
                        <div className="flex justify-between ">
                          <Dialog>
                            <DialogTrigger className="text-teal-600 underline cursor-pointer font-semibold transition-colors hover:text-teal-700">
                              {ratings.length > 0 && " See more..."}
                            </DialogTrigger>

                            <DialogTitle>
                              <DialogDescription></DialogDescription>
                              <DialogContent className="sm:max-w-[900px]">
                                <div>
                                  <h3 className="my-3 text-base font-bold">Reviews & Ratings</h3>
                                  <ScrollArea className="h-[400px] w-full rounded-xl border bg-card p-4">
                                    <div className="grid gap-3 sm:grid-cols-2">
                                      {ratings.map((rating) => (
                                        <div
                                          key={rating._id}
                                          className="rounded-xl border bg-card shadow-sm"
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
                                                        <i
                                                          onClick={() => {
                                                            setRatingId(
                                                              rating._id
                                                            );
                                                          }}
                                                          className="bi bi-pencil-square"
                                                        ></i>
                                                      )}
                                                    </DialogTrigger>
                                                    <DialogContent className="sm:max-w-[425px]">
                                                      <DialogHeader>
                                                        <DialogTitle>
                                                          Edit Your Rating
                                                        </DialogTitle>
                                                        <DialogDescription></DialogDescription>
                                                      </DialogHeader>
                                                      <div>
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
                                                                className={`bi ${
                                                                  index + 1 <=
                                                                  star
                                                                    ? "bi-star-fill"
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
                                                          className="rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                                                        >
                                                          Cancel
                                                        </DialogClose>
                                                        <AlertDialog>
                                                          <AlertDialogTrigger
                                                            className={`rounded text-white px-2 py-2 font-semibold ${
                                                              loading
                                                                ? "bg-teal-600/60"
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
                                                                delete your
                                                                account and
                                                                remove your data
                                                                from our
                                                                servers.
                                                              </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                              <AlertDialogCancel className="rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 hover:text-white">
                                                                Cancel
                                                              </AlertDialogCancel>
                                                              <AlertDialogAction
                                                                className="rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                                                                onClick={() =>
                                                                  handleSubmit(
                                                                    editRating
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
                                                      userId &&
                                                      (loading ? (
                                                        <i
                                                          className={`bi bi-trash-fill`}
                                                        ></i>
                                                      ) : (
                                                        <AlertDialogTrigger
                                                          asChild
                                                        >
                                                          <i
                                                            className={`bi bi-trash-fill cursor-pointer`}
                                                          ></i>
                                                        </AlertDialogTrigger>
                                                      ))}
                                                  </AlertDialogTrigger>
                                                  <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                      <AlertDialogTitle>
                                                        Are you absolutely sure?
                                                      </AlertDialogTitle>
                                                      <AlertDialogDescription>
                                                        This action cannot be
                                                        undone. This will
                                                        permanently delete this
                                                        review and remove data
                                                        from our servers.
                                                      </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                      <AlertDialogAction
                                                        className="bg-teal-600 hover:bg-teal-700"
                                                        type="button"
                                                      >
                                                        Cancel
                                                      </AlertDialogAction>
                                                      <AlertDialogAction
                                                        onClick={() =>
                                                          handleDeleteRating(
                                                            rating._id
                                                          )
                                                        }
                                                        type="button"
                                                        className="bg-teal-600 hover:bg-teal-700"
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

                          <Dialog
                            open={addOpenAlert}
                            onOpenChange={() => {
                              setValue("rating", "");
                              setValue("star", 1);
                              setAddOpenAlert(!addOpenAlert);
                            }}
                          >
                            <form>
                              <DialogTrigger className="text-teal-600 cursor-pointer underline font-semibold transition-colors hover:text-teal-700">
                                {!ratings.find(
                                  (rat) => rat.userId._id == userId
                                ) && "Rate this course"}
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                  <DialogTitle>
                                    {" "}
                                    How would you Rate this course?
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
                                            onMouseEnter={() =>
                                              setValue("star", index + 1)
                                            }
                                            className={`bi ${
                                              index + 1 <= star
                                                ? "bi-star-fill"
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
                                    <label htmlFor="rating">Your Message</label>
                                    <textarea
                                      {...register("rating")}
                                      className="h-50 w-full rounded-lg border border-input bg-background p-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring"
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
                                      className="cursor-pointer rounded-md border border-input bg-background px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-accent"
                                    >
                                      Cancel
                                    </button>
                                  </DialogClose>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <button
                                        type="button"
                                        disabled={loading}
                                        className={`rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 ${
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
                                          This action cannot be undone. This
                                          will permanently save data from our
                                          servers.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel className="cursor-pointer rounded-md border border-input bg-background px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-accent">
                                          Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() => {
                                            handleSubmit(handleRating)();
                                          }}
                                          className="cursor-pointer rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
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
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </TabsContent>
                <TabsContent value="Instructor">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="space-y-2">
                      <div>
                        <p className="font-medium text-lg">Instructor info</p>
                        <div className="flex flex-col items-start gap-5 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center">
                          <Avatar
                            onClick={() =>
                              navigate(
                                `/user/instructorProfile/${course?.instructorId._id}`
                              )
                            }
                            className="h-24 w-24 shrink-0 cursor-pointer overflow-hidden rounded-full ring-4 ring-teal-500/30 md:h-40 md:w-40"
                          >
                            <AvatarImage
                              src={course?.instructorId.avatar.avatar_url}
                            />
                            <AvatarFallback>
                              <i className="bi bi-person-circle text-5xl"></i>
                            </AvatarFallback>
                          </Avatar>

                          <div className="min-w-0 flex-1">
                            <div className="space-y-2 overflow-hidden break-words">
                              <div className="text-lg font-bold text-foreground">
                                {course?.instructorId.name}
                              </div>
                              <span className="inline-block rounded-full bg-teal-600 px-3 py-1 text-xs font-semibold text-white">
                                Instructor
                              </span>
                              <div className="flex items-center gap-2 pt-1">
                                <i className="bi bi-star-fill text-yellow-500"></i>
                                <p className="text-sm font-medium text-muted-foreground">
                                  {instructorRatings.length} instructor Ratings
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
        <div className="hidden md:block">
          <Separator orientation="vertical" className="bg-border" />
        </div>
        <div className="hidden w-full md:block md:mt-4 md:w-[400px]">
          <div className="rounded-xl border bg-card shadow-sm">
            <div className="m-3 space-y-2">
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Course contents</p>

              {course &&
                course.sections.sections.map((section, index) => (
                  <Accordion
                    key={index}
                    type="multiple"
                    className="w-full rounded-lg border px-3"
                  >
                    <AccordionItem value={`Section - ${index + 1}`}>
                      <AccordionTrigger className="cursor-pointer">
                        <span className="font-bold px-4">
                          {section.sectionTitle}
                        </span>
                      </AccordionTrigger>
                      {section.lectures.map((lecture, ind) => (
                        <AccordionContent
                          key={ind}
                          onClick={() => {
                            setLecture(lecture);
                            setChapter(lecture.content.video_url);
                          }}
                          className="mx-1 my-1 flex cursor-pointer items-center justify-between rounded-md px-2 py-2 transition-colors hover:bg-muted"
                        >
                          <div className="cursor-pointer flex gap-2">
                            <span>{lecture.title}</span>
                            {chapter == lecture.content.video_url && (
                              <i className="bi bi-play-circle-fill text-teal-600"></i>
                            )}
                          </div>
                          <div>{lecture.duration}</div>
                        </AccordionContent>
                      ))}
                    </AccordionItem>
                  </Accordion>
                ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default React.memo(PlayCourse);
