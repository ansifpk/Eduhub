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
import { BookOpenIcon } from "lucide-react";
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
      <div className="mx-auto w-full max-w-7xl px-4">
        {courses?.length > 0 ? (
          <>
            <div className="my-6">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
                className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4"
              >
                {courses.map((course) => (
                  <motion.div
                    variants={staggerItem}
                    whileHover={{ y: -6 }}
                    className="group flex w-full flex-col overflow-hidden rounded-xl border bg-card shadow-md transition-shadow hover:shadow-xl"
                    key={course._id}
                  >
                    <div className="m-2 overflow-hidden rounded-lg border">
                      <img
                        src={course.image.image_url}
                        alt={course.title}
                        className="h-[150px] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col space-y-2 p-3 text-sm">
                      <h6 className="line-clamp-2 font-medium leading-tight">
                        {course.title}
                      </h6>
                      <p className="text-xs text-muted-foreground">
                        Created: {course.instructorId.name} <br />
                        Category: {course.category} <br />
                        Topic: {course.subCategory} <br />
                        Price: {course.price}
                      </p>
                      <div className="mt-auto space-y-1">
                        <Button
                          type="button"
                          onClick={() =>
                            navigate(`/user/courseDetailes/${course._id}`)
                          }
                          className="w-full cursor-pointer bg-teal-500 text-sm text-white transition-colors hover:bg-teal-600"
                        >
                          View Details
                        </Button>
                        <Button
                          type="button"
                          onClick={() => course.students.some((student) => student._id == userId) || plans.some((sub) => sub.subscriptionId.instructorId._id == course.instructorId._id) ? navigate(`/user/playCourse/${course._id}`) : cart?.courses.some((cour) => cour._id == course._id) ? navigate('/user/cart') : handleCart(course._id)}
                          className="w-full cursor-pointer bg-teal-500 text-sm text-white transition-colors hover:bg-teal-600"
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

      {/* pagination */}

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
                    ? "cursor-pointer rounded-md bg-teal-500 text-white transition-colors hover:bg-teal-600 hover:text-white"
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

      <Footer />
    </>
  );
};

export default React.memo(Courses);
