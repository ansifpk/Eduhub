import Header from "../../components/user/Header";
import ProfileNavbar from "../../components/user/ProfileNavbar";
import Footer from "../../components/user/Footer";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import useRequest from "@/hooks/useRequest";
import userRoutes from "@/service/endPoints/userEndPoints";
import { useDispatch, useSelector } from "react-redux";
import type { IUser } from "@/@types/userType";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  profileSchema,
  type ProfileFormInputs,
} from "@/util/schemas/profileScheema";
import { changeImage, profileUpdated } from "@/redux/authSlice";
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
import { useNavigate } from "react-router-dom";
import { Camera, Loader2, Mail, Pencil } from "lucide-react";
import { motion } from "motion/react";

const Profile = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
  const userId = useSelector((state: IUser) => state._id);
  const { doRequest, err } = useRequest();
  const navigate = useNavigate();
  const [user, setUser] = useState("");
  const [edit, setEdit] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState({
    id: "" as string,
    avatar_url: "" as string | File,
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormInputs>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      aboutMe: "",
      thumbnail: "",
    },
  });
  useEffect(() => {
    doRequest({
      url: `${userRoutes.profile}?userId=${userId}`,
      method: "get",
      body: {},
      onSuccess: (response) => {
        setUser(response.userData.email);
        setValue("name", response.userData.name);
        setValue("aboutMe", response.userData.about || "");
        setValue("thumbnail", response.userData.thumbnail || "");
        setImage({
          id: response.userData.avatar.id,
          avatar_url: response.userData.avatar.avatar_url,
        });
      },
    });
  }, [userId, edit]);

  const changeProfile = async (file: File) => {
    const formData = new FormData();
    formData.append("profileImage", file);
    setImageLoading(true);
    doRequest({
      url: `${userRoutes.profileImage}/${userId}`,
      method: "patch",
      body: formData,
      onSuccess: (res) => {
        dispatch(changeImage(res.image));
        setImageLoading(false);
        setFileToBase(file);
        toast.success("Successfully updated your profile...");
      },
    });
  };

  const setFileToBase = async (file: File): Promise<void> => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setImage((prev) => ({
          ...prev,
          avatar_url: reader.result as string,
        }));
      }
    };
  };

  const handleEdit = (data: ProfileFormInputs) => {
    setLoading(true)
    doRequest({
      url: `${userRoutes.editUser}/${userId}`,
      body: {
        name: data.name,
        thumbnail: data.thumbnail,
        aboutMe: data.aboutMe,
      },
      method: "patch",
      onSuccess: (response) => {
        setEdit(!edit);
        setLoading(false)
        toast.success("Profile updated succesffuly");
        dispatch(profileUpdated(response.user.name));
      },
    });
  };

  const handleButtonClick = () => {
    fileInputRef!.current!.click();
  };

  useEffect(() => {
    setLoading(false);
    setImageLoading(false);
    err?.map((err) => toast.error(err.message));
  }, [err]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="flex flex-1 flex-col">
        <ProfileNavbar value="Profile" />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600">
              Account
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
              Profile settings
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your personal information and how others see you on EduHub.
            </p>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row">
            <motion.aside
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:w-80 lg:shrink-0"
            >
              <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                <div className="relative h-24 bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950">
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 20% 0%, rgba(45,212,191,0.3), transparent 60%)",
                    }}
                  ></div>
                </div>
                <div className="flex flex-col items-center px-6 pb-6">
                  <div className="relative -mt-12 h-28 w-28 overflow-hidden rounded-full border-4 border-card bg-muted ring-4 ring-teal-500/30">
                    <Avatar className="h-full w-full">
                      <AvatarImage src={image.avatar_url as string} />
                      <AvatarFallback>
                        <i className="bi bi-person-circle text-6xl"></i>
                      </AvatarFallback>
                    </Avatar>
                    {imageLoading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Loader2 className="h-6 w-6 animate-spin text-white" />
                      </div>
                    )}
                  </div>
                  <p className="mt-4 line-clamp-1 max-w-full text-sm font-semibold">
                    {user}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {edit ? "Editing profile" : "Viewing profile"}
                  </p>

                  <div className="mt-4 flex w-full flex-col gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files) {
                          if (e.target.files[0]) {
                            const val = e.target.files[0];
                            changeProfile(val);
                          }
                        }
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={handleButtonClick}
                      disabled={imageLoading}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent ${
                        imageLoading ? "opacity-60" : "cursor-pointer"
                      }`}
                    >
                      <Camera className="h-4 w-4" />
                      Change photo
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/user/changeEmail")}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent"
                    >
                      <Mail className="h-4 w-4" />
                      Change email
                    </button>
                  </div>
                </div>
              </div>
            </motion.aside>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="min-w-0 flex-1"
            >
              <form
                onSubmit={handleSubmit(handleEdit)}
                className="overflow-hidden rounded-2xl border bg-card shadow-sm"
              >
                <div className="border-b px-6 py-5">
                  <h2 className="text-lg font-bold">Personal information</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Keep your details accurate so others can recognize you.
                  </p>
                </div>

                <div className="space-y-5 p-6">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="name" className="text-sm font-medium">
                        Name
                      </label>
                      <input
                        id="name"
                        {...register("name")}
                        readOnly={!edit}
                        className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring read-only:cursor-default read-only:bg-muted/40"
                      />
                      {errors.name && (
                        <p className="text-sm text-destructive">
                          {errors.name.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="email" className="text-sm font-medium">
                        Email
                      </label>
                      <input
                        id="email"
                        defaultValue={user}
                        readOnly
                        className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-muted-foreground transition-colors read-only:cursor-default read-only:bg-muted/40"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="thumbnail" className="text-sm font-medium">
                      Thumbnail
                    </label>
                    <textarea
                      id="thumbnail"
                      {...register("thumbnail")}
                      readOnly={!edit}
                      className="flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring read-only:cursor-default read-only:bg-muted/40"
                    />
                    {errors.thumbnail && (
                      <p className="text-sm text-destructive">
                        {errors.thumbnail.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="aboutMe" className="text-sm font-medium">
                      About Me
                    </label>
                    <textarea
                      id="aboutMe"
                      {...register("aboutMe")}
                      readOnly={!edit}
                      className="flex h-[150px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring read-only:cursor-default read-only:bg-muted/40"
                    />
                    {errors.aboutMe && (
                      <p className="text-sm text-destructive">
                        {errors.aboutMe.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t bg-muted/40 px-6 py-4">
                  <button
                    onClick={() => setEdit(!edit)}
                    type="button"
                    className={`inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent ${
                      edit ? "hidden" : "block"
                    }`}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  {edit && (
                    <button
                      onClick={() => {
                        setEdit(!edit);
                        setValue("name", "");
                        setValue("aboutMe", "");
                        setValue("thumbnail", "");
                      }}
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent"
                    >
                      Cancel
                    </button>
                  )}

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button
                        disabled={loading}
                        className={`ml-auto inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${
                          loading
                            ? "bg-teal-600/60"
                            : "cursor-pointer bg-teal-600 hover:bg-teal-700"
                        } ${edit ? "block" : "hidden"}`}
                        type="button"
                      >
                        {loading ? (
                          <>
                            <span>Loading...</span>
                            <Loader2 className="ml-3 h-5 w-5 animate-spin" />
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
                          This action cannot be undone. This will permanently
                          save this information to our database.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleSubmit(handleEdit)()}
                          className="cursor-pointer rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                        >
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </form>
            </motion.div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default React.memo(Profile);
