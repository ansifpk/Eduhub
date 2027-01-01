import type { IUser } from "@/@types/userType";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import {
  changeEmailSchema,
  type ChageEmailFormInputs,
} from "@/util/schemas/changeEmailScheema";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "../../components/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { otpScheema, type OtpFormInputs } from "@/util/schemas/otpScheema";
import { Button } from "../../components/ui/button";
import { changeEmail } from "@/redux/authSlice";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";

const ChangeEmail = () => {
  const [second, setSecond] = useState(59);
  const [minutes, setMinute] = useState(1);
  const [loading, setLoading] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [email,setEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const userId = useSelector((state: IUser) => state._id);
  const { doRequest, err } = useRequest();
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ChageEmailFormInputs>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: {
      email: "",
    },
  });
  const {
    handleSubmit: otpHandleSubmit,
    setValue,
    formState: { errors: otpErrors },
  } = useForm<OtpFormInputs>({
    resolver: zodResolver(otpScheema),
  });

  useEffect(() => {
    const intervel = setInterval(() => {
      if (second > 0) {
        setSecond(second - 1);
      }
      if (second === 0) {
        if (minutes === 0) {
          clearInterval(intervel);
        } else {
          setSecond(59);
          setMinute(minutes - 1);
        }
      }
    }, 1000);
    return () => {
      clearInterval(intervel);
    };
  }, [second]);

  const handleEmail = async (data: ChageEmailFormInputs) => {
    setLoading(true);
    doRequest({
      url: `${userRoutes.changeEmailVeryfy}/${userId}`,
      body: { email: data.email },
      method: "post",
      onSuccess: () => {
        setLoading(false);
        setSecond(59);
        setMinute(1);
        setEmail(data.email)
        setOtpOpen(true);
      },
    });
  };
  const updateEmail = (data:OtpFormInputs) => {
      setLoading(true);
     
      doRequest({
        url:`${userRoutes.changeEmail}/${userId}`,
        body:{email:watch("email"),otp:data.otp},
        method:"patch",
        onSuccess:(response)=>{
          setOtpOpen(false);
          setLoading(false);
          dispatch(changeEmail(response.user.email))
          toast.success("Email changed successfully")
          return navigate("/user/profile");
        }
      })
  };

  const resentOTP = async () => {
    setResendLoading(true)
     await doRequest({
      url:userRoutes.resentOtp,
      method:"post",
      body:{email:email},
      onSuccess:()=>{
        setResendLoading(false)
        setSecond(59);
        setMinute(1);
        toast.success("Resnt OTP Sent to Your Mail")
      }
    })
  };

  useEffect(() => {
    setLoading(false);
    setResendLoading(false);
    err?.map((err) => toast.error(err.message));
  }, [err]);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-6"
        >
          <Card className="overflow-hidden p-0 shadow-xl">
            <div className="relative bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950 px-8 py-8 text-center">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 50% 0%, rgba(45,212,191,0.3), transparent 65%)",
                }}
              ></div>
              <div className="relative">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20">
                  <i className="bi bi-envelope-at text-2xl text-teal-300"></i>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
                  EduHub
                </p>
                <h1 className="mt-1 text-2xl font-bold text-white">
                  Change your email
                </h1>
                <p className="mt-1.5 text-sm text-white/70">
                  Enter your new email and we will send you an OTP to verify it.
                </p>
              </div>
            </div>
            <CardContent className="grid p-0 md:grid-cols-1">
              <form onSubmit={handleSubmit(handleEmail)} className="p-6 md:p-8">
                <div className="flex flex-col space-y-3">
                  <div className="grid gap-3">
                    <label
                      htmlFor="email"
                      className={`text-sm font-medium ${
                        errors.email
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    >
                      {errors.email ? errors.email.message : "Email"}
                    </label>
                    <input
                      {...register("email")}
                      id="email"
                      type="text"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                </div>
              </form>
              <div className="flex gap-3 border-t bg-muted/40 px-6 py-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={() => handleSubmit(handleEmail)()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading ? true : false}
                >
                  {loading ? (
                    <>
                      <span>Loading...</span>
                      <Loader2 className="ml-3 h-5 w-5 animate-spin" />
                    </>
                  ) : (
                    "Confirm"
                  )}
                </button>
              </div>
            </CardContent>
          </Card>

          <Dialog
            open={otpOpen}
            onOpenChange={() => {
              if (otpOpen) {
                setValue("otp", "");
              }
              setOtpOpen(!otpOpen);
            }}
          >
            <form>
              <DialogContent className="sm:max-w-[425px] rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="sr-only">
                    Verify your email
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Enter the one-time code sent to your email address.
                  </DialogDescription>
                </DialogHeader>
                <Card className="border-0 shadow-none">
                  <CardHeader className="text-center">
                    <p className="text-xs font-semibold uppercase tracking-widest text-teal-600">
                      Verification
                    </p>
                    <CardTitle className="text-xl font-bold">
                      Verify Your Email
                    </CardTitle>
                    <CardDescription>
                      Enter the OTP that was sent to your email address.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={otpHandleSubmit(updateEmail)}>
                      <div className="grid gap-6">
                        <div className="grid gap-6">
                          <div className="grid items-center justify-center gap-3 text-center">
                            <label
                              htmlFor="email"
                              className="text-sm font-medium text-muted-foreground"
                            >
                              OTP
                            </label>
                            {otpErrors.otp && (
                              <p className="text-sm text-destructive">
                                {otpErrors.otp.message}
                              </p>
                            )}
                            <InputOTP
                              onChange={(value) => setValue("otp", value)}
                              maxLength={6}
                              pattern={REGEXP_ONLY_DIGITS}
                            >
                              <InputOTPGroup>
                                <InputOTPSlot
                                  className="h-11 w-10 first:rounded-l-lg last:rounded-r-lg"
                                  index={0}
                                />
                                <InputOTPSlot
                                  className="h-11 w-10 first:rounded-l-lg last:rounded-r-lg"
                                  index={1}
                                />
                              </InputOTPGroup>
                              <InputOTPSeparator />
                              <InputOTPGroup>
                                <InputOTPSlot
                                  className="h-11 w-10 first:rounded-l-lg last:rounded-r-lg"
                                  index={2}
                                />
                                <InputOTPSlot
                                  className="h-11 w-10 first:rounded-l-lg last:rounded-r-lg"
                                  index={3}
                                />
                              </InputOTPGroup>
                              <InputOTPSeparator />
                              <InputOTPGroup>
                                <InputOTPSlot
                                  className="h-11 w-10 first:rounded-l-lg last:rounded-r-lg"
                                  index={4}
                                />
                                <InputOTPSlot
                                  className="h-11 w-10 first:rounded-l-lg last:rounded-r-lg"
                                  index={5}
                                />
                              </InputOTPGroup>
                            </InputOTP>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Time Remaining:{" "}
                                <span className="font-semibold tabular-nums text-foreground">
                                  {minutes! < 10 ? `0${minutes}` : minutes}:
                                  {second! < 10 ? `0${second}` : second}
                                </span>
                              </p>
                            </div>
                            {minutes == 0 && second == 0 && (
                              <Button
                                type="button"
                                disabled={resendLoading}
                                onClick={resentOTP}
                                className="w-full cursor-pointer border border-destructive/40 bg-background text-destructive hover:bg-destructive hover:text-white"
                              >
                                {resendLoading ? (
                                  <>
                                    Loading...
                                    <i className="bi bi-arrow-repeat animate-spin"></i>
                                  </>
                                ) : (
                                  `Resend OTP ${resendLoading}`
                                )}
                              </Button>
                            )}
                            <Button
                              type="submit"
                              disabled={
                                loading || (minutes == 0 && second == 0)
                              }
                              className="w-full cursor-pointer bg-teal-600 text-white hover:bg-teal-700"
                            >
                              {loading ? (
                                <>
                                  Loading...
                                  <i className="bi bi-arrow-repeat animate-spin"></i>
                                </>
                              ) : (
                                `Verify`
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </DialogContent>
            </form>
          </Dialog>
        </motion.div>
      </div>
    </div>
  );
};

export default React.memo(ChangeEmail);
