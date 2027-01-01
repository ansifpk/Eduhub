import React, { useEffect, useState } from "react";
import { SearchIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import useRequest from "@/hooks/useRequest";
import instructorRoutes from "@/service/endPoints/instructorEndPoints";
import type { ICategory } from "@/@types/categoryType";
import type { ICourse } from "@/@types/courseType";
import userRoutes from "@/service/endPoints/userEndPoints";
import toast from "react-hot-toast";

interface Props {
  handleCourse: (courses: ICourse[]) => void;
  handlePage: (page: number) => void;
  page:number
}

const FilterHeader: React.FC<Props> = ({
  handleCourse,
  handlePage,
  page
}) => {
  const [topics, setTopics] = useState<string[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [category, setCategory] = useState("");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState("");
  const [search, setSearch] = useState("");
  const { doRequest, err } = useRequest();

  useEffect(() => {
    doRequest({
      url: instructorRoutes.getCategoryies,
      method: "get",
      body: {},
      onSuccess: (data) => {
        setCategories(data);
      },
    });
  }, [search]);

  useEffect(() => {
    doRequest({
      url:`${userRoutes.getCourses}?category=${category}&&page=${page}&&search=${search}&&topic=${topic}&&level=${level}&&sort=${sort}`,
      method: "get",
      body: {},
      onSuccess: (data) => {
        handleCourse(data.courses);
        handlePage(data.pages);
      },
    });
  }, [search,category,topic,level,sort,page]);
  
  useEffect(()=>{
     err?.map((err)=>toast.error(err.message));
  },[err])

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-teal-950 via-slate-950 to-emerald-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.30),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.20),transparent_50%)]" />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
          Catalog
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-white md:text-4xl">
          Explore Courses
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
          Search by keyword, then narrow results by category, topic, level and
          sort order.
        </p>

        <div className="mt-8 flex w-full flex-col gap-4 md:w-3/4">
          <div className="relative">
            <SearchIcon
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              id="search"
              onChange={(e)=>setSearch(e.target.value)}
              placeholder="Search courses here..."
              className="h-12 w-full rounded-full border border-input bg-background pl-11 pr-4 text-sm shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Select
            onValueChange={(value) => {
              setCategory(value);
              if(value == "All") {
                setTopic("")
                return  setTopics([])
              }
              categories.filter((val)=>{
                if(val.title == value){
                    setTopics(val.topics)
                    return;
                }
              })
            }}
          >
            <SelectTrigger className="h-11 w-full border-input bg-background text-sm shadow-sm">
              <SelectValue placeholder="Select a Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Categories</SelectLabel>
                <SelectItem value={"All"}>All</SelectItem>
                {categories?.map((value: ICategory) => (
                  <SelectItem key={value._id} value={value.title}>
                    {value.title}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select onValueChange={(value) => setTopic(value)}>
            <SelectTrigger className="h-11 w-full border-input bg-background text-sm shadow-sm">
              <SelectValue placeholder="Select a Topic..." />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Topic</SelectLabel>
                {topics?.length > 0 ? (
                  <>
                    <SelectItem value={"All"}>All</SelectItem>
                    {topics.map((val, index) => (
                      <SelectItem key={index} value={val}>
                        {val}
                      </SelectItem>
                    ))}
                  </>
                ) : (
                  <SelectLabel>No Topics available</SelectLabel>
                )}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select onValueChange={(value) => setLevel(value)}>
            <SelectTrigger className="h-11 w-full border-input bg-background text-sm shadow-sm">
              <SelectValue placeholder="Select Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Level</SelectLabel>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Beginner">Beginner</SelectItem>
                <SelectItem value="Intermediat">Intermediat</SelectItem>
                <SelectItem value="Advance">Advance</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select onValueChange={(value) => setSort(value)}>
            <SelectTrigger className="h-11 w-full border-input bg-background text-sm shadow-sm">
              <SelectValue placeholder="Sort " />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Sort</SelectLabel>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Price Low to High">
                  Price Low to High
                </SelectItem>
                <SelectItem value="Price High to Low">
                  Price High to Low
                </SelectItem>
                <SelectItem value="Old">Old</SelectItem>
                <SelectItem value="New">New</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          </div>
        </div>
      </div>
    </section>
  );
};

export default React.memo(FilterHeader);
