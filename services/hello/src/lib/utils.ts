import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

 const testimonials = [
  {
    quote:
      "The lessons were clear and easy to follow. I finished my web development course in six weeks and built my first real project.",
    name: "Anjali Menon",
    role: "Web Development Student",
  },
  {
    quote:
      "Being able to pause and rewind lessons made a huge difference. I could study after work at my own pace.",
    name: "Rahul Nair",
    role: "Software Engineer, Data Science Course",
  },
  {
    quote:
      "The certificate helped my resume stand out. I added it to my LinkedIn profile and started getting more interview calls.",
    name: "Priya Sharma",
    role: "Digital Marketing Executive",
  },
  {
    quote:
      "The community is so helpful. Whenever I got stuck, someone answered my question within hours.",
    name: "Arjun Krishnan",
    role: "UI/UX Design Student",
  },
];

export default testimonials;