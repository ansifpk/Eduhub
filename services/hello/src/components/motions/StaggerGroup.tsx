import type { ReactNode } from "react";
import { motion } from "motion/react";

export const staggerItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};
export interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
}

const steps = [
  {
    title: "Create Your Free Account",
    body: "Sign up in less than a minute.",
  },
  {
    title: "Choose Your Course",
    body: "Browse by topic, level, or goal.",
  },
  {
    title: "Learn at Your Own Pace",
    body: "Watch lessons, complete quizzes, and track your progress.",
  },
  {
    title: "Get Certified",
    body: "Finish your course and showcase your new skills.",
  },
];


function StaggerGroup() {
  return (
    
    <motion.div
      className="feature-grid "
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.2 }}
      variants={staggerContainer}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {steps.map((f) => (
              <StaggerItem key={f.title}>
                <div className="h-full rounded-xl border border-[#262b34] bg-[#161a21] p-6 transition-shadow hover:shadow-lg">
                  <h3 className="mb-2 font-semibold">{f.title}</h3>
                  <p className="text-sm text-[#8b93a1]">{f.body}</p>
                </div>
              </StaggerItem>
            ))}
          </div>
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

export default StaggerGroup