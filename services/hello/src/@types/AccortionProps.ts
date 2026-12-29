export interface AccordionFaqItem {
  question: string;
  answer: string;
}

export interface AccordionItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
}

export interface AccordionProps {
  items?: AccordionFaqItem[];
  allowMultiple?: boolean;
}