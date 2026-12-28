import type { RevealProps } from "@/@types/RevealProps";
import { motion } from "framer-motion";



/** Fade + slide up from below (default direction). */
const RevealUp =  ({ children, delay = 0, className }: RevealProps) => {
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

export default RevealUp