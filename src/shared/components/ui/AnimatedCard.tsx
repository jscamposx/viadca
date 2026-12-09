import { motion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";
import { SUAVE } from "./easings";

const VARIANTES = {
  "fade-up": {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
  },
  "slide-left": {
    initial: { opacity: 0, x: -30 },
    animate: { opacity: 1, x: 0 },
  },
  "slide-right": {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
  },
};

export type AnimatedCardProps = HTMLMotionProps<"div"> & {
  delay?: number;
  variant?: keyof typeof VARIANTES;
};

const AnimatedCard = ({
  children,
  className = "",
  delay = 0,
  variant = "fade-up",
  ...props
}: AnimatedCardProps) => {
  const elegida = VARIANTES[variant] ?? VARIANTES["fade-up"];

  return (
    <motion.div
      className={className}
      initial={elegida.initial}
      animate={elegida.animate}
      transition={{ duration: 0.5, delay, ease: SUAVE }}
      whileHover={{
        y: -2,
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
        transition: { duration: 0.3 },
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedCard;
