import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import { SUAVE } from "./easings";

/**
 * Los mapas van a nivel de módulo y con su tipo `Variants`: así no se
 * reconstruyen en cada render, y las cadenas de framer (`beforeChildren`,
 * `easeOut`) no se ensanchan a `string`, que es lo que las hacía
 * incompatibles con el tipo de la librería.
 */
const ANIMACIONES = {
  "fade-up": {
    initial: { opacity: 0, y: 20, scale: 0.98 },
    enter: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: SUAVE,
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      y: -20,
      scale: 1.02,
      transition: { duration: 0.3, ease: SUAVE },
    },
  },
  "slide-right": {
    initial: { opacity: 0, x: -50, scale: 0.98 },
    enter: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: SUAVE,
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      x: 50,
      scale: 0.98,
      transition: { duration: 0.3, ease: SUAVE },
    },
  },
  zoom: {
    initial: { opacity: 0, scale: 0.9 },
    enter: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: SUAVE,
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      scale: 1.1,
      transition: { duration: 0.3, ease: SUAVE },
    },
  },
} satisfies Record<string, Variants>;

const VARIANTES_DEL_HIJO: Variants = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export type PageTransitionProps = {
  children?: ReactNode;
  className?: string;
  animationType?: keyof typeof ANIMACIONES;
  disableAnimations?: boolean;
};

const PageTransition = ({
  children,
  className = "",
  animationType = "fade-up",
  disableAnimations = false,
}: PageTransitionProps) => {
  if (disableAnimations) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="initial"
      animate="enter"
      exit="exit"
      variants={ANIMACIONES[animationType] ?? ANIMACIONES["fade-up"]}
      style={{ willChange: "transform, opacity" }}
    >
      <motion.div variants={VARIANTES_DEL_HIJO}>{children}</motion.div>
    </motion.div>
  );
};

export default PageTransition;
