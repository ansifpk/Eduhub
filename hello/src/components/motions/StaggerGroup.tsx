import type { ReactNode } from "react";
import { motion } from "framer-motion";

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
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {steps.map((f) => (
              <StaggerItem key={f.title}>
                <div style={{ padding: "1.5rem", borderRadius: 12, background: "#161a21", border: "1px solid #262b34" }}>
                  <h3 style={{ margin: "0 0 0.5rem" }}>{f.title}</h3>
                  <p style={{ margin: 0, color: "#8b93a1" }}>{f.body}</p>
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