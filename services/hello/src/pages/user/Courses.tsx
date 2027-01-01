import type { ICart } from "@/@types/cartType";
import type { ICourse } from "@/@types/courseType";
import type { IUserSubscribe } from "@/@types/userSubscribe";
import type { IUser } from "@/@types/userType";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../components/ui/pagination";
import FilterHeader from "../../components/user/FilterHeader";
import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import { BookOpenIcon, UsersIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@/components/motions/StaggerGroup";




const Courses = () => {
  const [courses, setCurses] = useState<ICourse[]>([]);
  const [cart, setCart] = useState<ICart>();
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const userId = useSelector((state: IUser) => state._id);
  const [plans, setPlans] = useState<IUserSubscribe[]>([]);
  const navigate = useNavigate();
  const { doRequest, err } = useRequest();

  const handleCourse = useCallback(
    (courses: ICourse[]) => {
      setCurses(courses);
    },
    [setCurses]
  );
  const handlePage = useCallback(
    (page: number) => {
      setTotalPage(page);
    },
    [setTotalPage, setPage]
  );

  useEffect(() => {
    if (userId) {
      doRequest({
        url: `${userRoutes.Cart}/${userId}`,
        method: "get",
        body: {},
        onSuccess: (data) => {
          setCart(data.cart);
        }
      });

      doRequest({
        url: `${userRoutes.subscribe}/${userId}`,
        method: "get",
        body: {},
        onSuccess: (data) => {
          setPlans(data.plans);
        }
      })
    }

  }, [userId]);

  const handleCart = (courseId: string) => {
    doRequest({
      url: `${userRoutes.addToCart}?courseId=${courseId}`,
      method: "post",
      body: { userId },
      onSuccess: (data) => {
        setCart(data.cart);
        toast.success("Item Added to cart");
      }
    })
  }

  useEffect(() => {
    err?.map((err) => toast.error(err.message))
  }, [err]);

  return (
    <>
      <Header />
      <FilterHeader handleCourse={handleCourse} handlePage={handlePage} page={page} />
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b py-5">
          <h2 className="text-xl font-bold text-foreground">All courses</h2>
          {totalPage > 0 && (
            <p className="text-sm text-muted-foreground">
              Page{" "}
              <span className="font-semibold text-foreground">{page}</span> of{" "}
              <span className="font-semibold text-foreground">{totalPage}</span>
            </p>
          )}
        </div>
        {courses?.length > 0 ? (
          <>
            <div className="my-6">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {courses.map((course) => (
                  <motion.div
                    variants={staggerItem}
                    whileHover={{ y: -6 }}
                    className="group flex w-full flex-col overflow-hidden rounded-xl border bg-card shadow-md transition-shadow hover:shadow-xl"
                    key={course._id}
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={course.image.image_url}
                        alt={course.title}
                        loading="lazy"
                        className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                        {course.level}
                      </span>
                      <span className="absolute right-2 top-2 max-w-[9rem] truncate rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        {course.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-2.5 p-4 text-sm">
                      <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Avatar className="h-5 w-5">
                          <AvatarImage
                            src={course.instructorId?.avatar?.avatar_url}
                            alt={course.instructorId?.name}
                          />
                          <AvatarFallback className="text-[9px]">
                            <i className="bi bi-person"></i>
                          </AvatarFallback>
                        </Avatar>
                        <span className="line-clamp-1">
                          {course.instructorId.name}
                        </span>
                      </div>
                      <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <UsersIcon
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          {course.students.length} students
                        </span>
                        <span className="text-base font-extrabold text-teal-600 dark:text-teal-400">
                          {course.price}/-
                        </span>
                      </div>
                      <div className="space-y-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            navigate(`/user/courseDetailes/${course._id}`)
                          }
                          className="w-full cursor-pointer border-teal-600 font-semibold text-teal-700 transition-colors hover:bg-teal-50 hover:text-teal-800 dark:border-teal-700 dark:text-teal-400 dark:hover:bg-teal-950"
                        >
                          View Details
                        </Button>
                        <Button
                          type="button"
                          onClick={() => course.students.some((student) => student._id == userId) || plans.some((sub) => sub.subscriptionId.instructorId._id == course.instructorId._id) ? navigate(`/user/playCourse/${course._id}`) : cart?.courses.some((cour) => cour._id == course._id) ? navigate('/user/cart') : handleCart(course._id)}
                          className="w-full cursor-pointer bg-teal-600 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                        >
                          {course.students.some((student) => student._id == userId) || plans.some((sub) => sub.subscriptionId.instructorId._id == course.instructorId._id) ? "Go To Class" : cart?.courses.some((cour) => cour._id == course._id) ? "Go To Cart" : "Add To Cart"}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-5 flex items-center-safe justify-center"
          >
            <Card className="flex w-full max-w-md flex-col items-center rounded-xl border bg-card py-10 text-center shadow-sm">
              <CardContent className="flex flex-col items-center gap-2">
                <BookOpenIcon className="h-10 w-10 text-teal-500" aria-hidden="true" />
                <p className="font-medium">No courses available</p>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your filters or check back later.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {totalPage > 1 && (
        <Pagination className="my-6">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                className={page > 1 ? "cursor-pointer" : "pointer-events-none opacity-50"}
                onClick={() => setPage((prev) => (prev > 1 ? prev - 1 : prev))}
              />
            </PaginationItem>
            {Array.from({ length: totalPage }).map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  className={
                    page == i + 1
                      ? "cursor-pointer rounded-md bg-teal-600 text-white transition-colors hover:bg-teal-700 hover:text-white"
                      : "cursor-pointer transition-colors"
                  }
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                className={page < totalPage ? "cursor-pointer" : "pointer-events-none opacity-50"}
                onClick={() =>
                  setPage((prev) => (prev < totalPage ? prev + 1 : prev))
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <Footer />
    </>
  );
};

export default React.memo(Courses);
