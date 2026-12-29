import React, { useState } from 'react'
import { motion, AnimatePresence } from "framer-motion";
import type { AccordionProps } from '@/@types/AccortionProps';


const faqData = [
  {
    question: "Is EduHub free to use?",
    answer:
      "Yes, you can create a free account and access selected courses at no cost. Premium courses and features are available with a paid plan.",
  },
  {
    question: "Do I get a certificate?",
    answer:
      "Yes, you'll receive a certificate of completion after finishing a course.",
  },
  {
    question: "Can I learn at my own pace?",
    answer:
      "Absolutely. All courses are self-paced, so you decide when and how much to study.",
  },
  {
    question: "What devices can I use?",
    answer: "EduHub works on desktop, tablet, and mobile browsers.",
  },
  {
    question: "Can I cancel my subscription anytime?",
    answer: "Yes, you can cancel at any time from your account settings.",
  },
  {
    question: "What if I get stuck?",
    answer:
      "You can ask questions in course discussions or contact our support team.",
  },
];

function FaqPage({ items = faqData, allowMultiple = false }: AccordionProps) {

   const [openIndexes, setOpenIndexes] = useState<Set<number>>(new Set());
  
    function toggle(index: number) {
      setOpenIndexes((prev) => {
        const next = new Set<number>(allowMultiple ? prev : []);
        if (prev.has(index)) {
          if (allowMultiple) next.delete(index);
        } else {
          next.add(index);
        }
        return next;
      });
    }

  return (
     <div className="mx-auto my-5 overflow-hidden rounded-xl w-1/2">
      <h2 className="mb-4 text-xl px-5 font-bold">FAQ</h2>
      {items.map((item, index) => (
        <div key={item.question} className="border-b border-zinc-200 last:border-b-0">
          <button
            onClick={() => toggle(index)}
            aria-expanded={openIndexes.has(index)}
            className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-zinc-900 hover:bg-zinc-50 transition-colors"
          >
            <span>{item.question}</span>
            <motion.span
              animate={{ rotate: openIndexes.has(index) ? 180 : 0 }}
              transition={{ duration: 0.25 }}
              className="text-zinc-400"
            >
              ▾
            </motion.span>
          </button>

          <AnimatePresence initial={false}>
            {openIndexes.has(index) && (
              <motion.div
                key="content"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-4 text-sm leading-relaxed text-zinc-600">
                  {item.answer}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      ))}
    </div>
  )
}

export default FaqPage