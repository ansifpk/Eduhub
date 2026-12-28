import { motion } from "framer-motion";
import type { ReactNode } from "react";
import RevealLeft from "./RevealLeft";
import RevealRight from "./RevealRight";
import { ArrowRightCircleIcon } from "lucide-react";
import { Button } from "../ui/button";
import StarBorder from "../StarBorder";
import Forteachers from "../../assets/home-page/teacher-home.jpg";

/* ------------------------------------------------------------------ */
/*  Reusable reveal primitives                                         */
/* ------------------------------------------------------------------ */

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/** Fade + slide up from below (default direction). */
function RevealUp({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.6, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

/** Fade + slide in from the left. Useful for alternating layouts. */

/** Simple scale + fade — good for cards or images. */
function RevealScale({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Staggered group — animates children one after another              */
/* ------------------------------------------------------------------ */

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
}

function StaggerGroup({ children, className }: StaggerGroupProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.2 }}
      variants={staggerContainer}
    >
      {children}
    </motion.div>
  );
}

function StaggerItem({ children, className }: StaggerGroupProps) {
  return (
    <motion.div className={className} variants={staggerItem}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Example page: multiple sections, mixed reveal styles               */
/* ------------------------------------------------------------------ */

const features = [
  { title: "Fast", body: "Animations run off the main thread where possible." },
  { title: "Declarative", body: "Describe the end state, not the animation steps." },
  { title: "Composable", body: "Reveal primitives combine like any other component." },
  { title: "Accessible", body: "Respects prefers-reduced-motion out of the box." },
];

const Ex = () => {
  return (
    <div
        style={{
          backgroundImage: `url(${Forteachers})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
        className=" flex items-center justify-center  text-center min-h-screen"
      >
        <div className="flex flex-col space-y-5 items-center justify-center-safe">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-bold text-5xl text-white"
          >
            Learn Without Limits with EduHub
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className=" text-white"
          >
            Access expert-led courses in tech, business, design, languages, and more. Learn at your own pace, on any device, and build skills that move your career forward
          </motion.p>
          <RevealUp delay={.2}>

            <StarBorder as="button" thickness={3} color="red" speed="2s">
              <Button
                type="button"
                className={"text-white w-50 cursor-pointer text-center"}
              >
                Explore Courses{" "}
                <ArrowRightCircleIcon className="animate-pulse " />
              </Button>
            </StarBorder>
          </RevealUp>
        </div>
      </div>
  );
};

export default Ex;