import Footer from "../../components/user/Footer";
import useRequest from "@/hooks/useRequest";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { IUser } from "@/@types/userType";
import userRoutes from "@/service/endPoints/userEndPoints";
import { loadStripe } from "@stripe/stripe-js";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import type { ICourse } from "@/@types/courseType";
import { Button } from "../../components/ui/button";
import { Separator } from "../../components/ui/separator";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import {
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

import { motion, AnimatePresence } from "motion/react";
import Header from "../../components/user/Header";

export type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

const Cart = () => {
  const [cart, setCart] = useState<any>();
  const [discount, setDiscount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const couponRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const userId = useSelector((state: IUser) => state._id);
  const { doRequest, err } = useRequest();

  // table
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 3,
  });
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  const columns = useMemo<ColumnDef<ICourse>[]>(
    () => [
      {
        header: "Product",
        accessorKey: "title",
      },
      {
        header: "Price",
        accessorKey: "price",
      },
      {
        header: "Action",
        cell: ({ row }: any) => {
          return (
            <button
              type="button"
              aria-label="Remove item"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-input bg-background text-muted-foreground transition-colors hover:border-destructive hover:bg-destructive hover:text-white"
              onClick={() => handleCart(row.original._id)}
            >
              <i className="bi bi-x-lg text-xs"></i>
            </button>
          );
        },
      },
    ],
    []
  );

  useEffect(() => {
    doRequest({
      url: `${userRoutes.Cart}/${userId}`,
      method: "get",
      body: {},
      onSuccess: (response) => {
        setCart(response.cart);
        setCartTotal(response.cartTotal);
      },
    });
  }, [userId]);

  const table = useReactTable({
    data: cart?.courses ?? [],
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    state: {
      sorting,
      pagination,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  // table

  const handleCart = async (courseId: string) => {
    doRequest({
      url: `${userRoutes.addToCart}?courseId=${courseId}`,
      method: "post",
      body: { userId },
      onSuccess: (data) => {
        toast.success("item removed from your cart!");
        const total = data.cart.courses.reduce(
          (acc: number, cur: ICourse) => (acc += cur.price),
          0
        );
        setCart(data.cart);
        setCartTotal(total);
        return;
      },
    });
  };

  const applyCoupon = async () => {
    if (couponRef.current!.value.length == 0) {
      return toast.error("Please enter a coupon code!");
    }

    await doRequest({
      url: `${userRoutes.coupons}/${couponRef.current!.value}/${userId}`,
      method: "get",
      body: {},
      onSuccess: (response) => {
       
        setDiscount(Math.floor((cartTotal * response.coupons.offer) / 100));
        toast.success("Coupon applyied sucessfully");
      },
    });
  };

  const deleteCoupon = () => {
    toast.success("Coupon removed sucessfully");
    setDiscount(0);
    couponRef.current!.value = "";
  };

  const handleOrder = async () => {
    try {
      const stripe = await loadStripe(import.meta.env.VITE_PUBLISH_SECRET);
      await doRequest({
        url: userRoutes.stripePurchase,
        body: {
          course: cart?.courses!,
          userId,
          couponCode: discount > 0 ? couponRef.current!.value : "",
        },
        method: "post",
        onSuccess: async (data) => {
          await stripe?.redirectToCheckout({
            sessionId: data.id,
          });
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
    <div className="min-h-screen bg-background">
      <Header />
      {!cart || cart?.courses?.length == 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex h-[75vh] flex-col items-center justify-center gap-4 px-4 text-center"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <i className="bi bi-cart-x text-4xl text-muted-foreground"></i>
          </div>
          <h2 className="text-2xl font-bold">No items in your cart</h2>
          <p className="text-sm text-muted-foreground">
            Browse the catalog and add something you love.
          </p>
          <button
            onClick={() => navigate("/user/courses")}
            className="mt-2 cursor-pointer rounded-lg bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
          >
            Go to course page
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-start">
        
            {/* items area  */}
            <div className="w-full">
              <div className="flex items-center gap-3 py-4">
                <div className="relative w-full max-w-md">
                  <i className="bi bi-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></i>
                  <Input
                    type="search"
                    placeholder="Search courses..."
                    value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
                    onChange={(event) =>
                      table.getColumn("title")?.setFilterValue(event.target.value)
                    }
                    className="rounded-lg pl-9"
                  />
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <Table className="w-full">
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                          return (
                            <TableHead key={header.id} className="h-11 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                            </TableHead>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <AnimatePresence mode="sync">
                    {table.getRowModel().rows.length > 0 ? (
                      table.getRowModel().rows.map((row) => (
                        <motion.tr
                          key={row.original._id.toString()}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{
                            opacity: 0,
                            x: -100,
                            backgroundColor: "#fee2e2",
                            transition: { duration: 0.3 },
                          }}
                          transition={{
                            layout: { duration: 0.3 },
                          }}
                          className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted h-20"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id}>
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </TableCell>
                          ))}
                        </motion.tr>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.length}
                          className="h-24 text-center"
                        >
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                          >
                            <p className="text-muted-foreground text-lg mb-4">
                              Cart is Empty!
                            </p>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => navigate("/user/courses")}
                              className="cursor-pointer rounded-lg bg-teal-600 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                            >
                              Go to course page
                            </motion.button>
                          </motion.div>
                        </TableCell>
                      </TableRow>
                    )}
                  </AnimatePresence>
                </Table>
              </div>
              <div className="flex items-center justify-end space-x-2 py-4">
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>

            {/* price area  */}

            <Card className="mx-auto w-full max-w-sm rounded-2xl border bg-card shadow-sm md:mx-0 md:sticky md:top-24">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold">Cart Total</CardTitle>
                <CardDescription>Review your order before checkout.</CardDescription>
                <Separator className="mt-4" />
              </CardHeader>
              <CardContent>
                <form>
                  <div className="flex flex-col gap-4">
                    <div className="flex w-full items-center justify-between text-sm">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="font-semibold">{discount}</span>
                    </div>
                    <Separator />
                    <div className="flex w-full items-center justify-between text-sm">
                      <span className="text-muted-foreground">Sub Total</span>
                      <span className="font-semibold">{cartTotal}</span>
                    </div>
                    <Separator />
                    <div className="flex w-full items-center justify-between">
                      <span className="font-semibold">Total</span>
                      <span className="text-lg font-bold text-teal-600">{cartTotal - discount}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center gap-2">
                      <Input
                        id="Coupon"
                        type="text"
                        placeholder="Enter coupon code"
                        required
                        className="rounded-lg"
                      />
                      <Button
                        onClick={() =>
                          discount ? deleteCoupon() : applyCoupon()
                        }
                        className="shrink-0 rounded-lg bg-teal-600 px-4 font-semibold text-white transition-colors hover:bg-teal-700"
                      >
                        {discount ? "Remove" : "Apply"}
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
              <CardFooter className="flex-col gap-2">
                <button
                  onClick={handleOrder}
                  className="w-full cursor-pointer rounded-lg bg-teal-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  Proceed to checkout
                </button>
              </CardFooter>
            </Card>
          </div>
        </motion.div>
      )}

      <Footer />
    </div>
  );
};

export default Cart;
