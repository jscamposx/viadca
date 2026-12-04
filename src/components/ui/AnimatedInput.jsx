import { motion } from "framer-motion";
import { cn } from "../../shared/utils/cn";

const AnimatedInput = ({
  label,
  error,
  icon: Icon,
  className = "",
  delay = 0,
  ...props
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="w-full"
    >
      {label && (
        <motion.label
          className="mb-2 block text-sm font-medium text-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: delay + 0.1 }}
        >
          {label}
        </motion.label>
      )}
      <div className="relative">
        {Icon && (
          <motion.div
            className="absolute top-1/2 left-3 -translate-y-1/2 transform text-gray-400"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: delay + 0.2 }}
          >
            <Icon className="h-5 w-5" />
          </motion.div>
        )}
        <motion.input
          className={cn(
            "transition-all duration-300 focus:border-accent focus:ring-2 focus:ring-accent/40",
            className,
          )}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: delay + 0.2 }}
          whileFocus={{
            scale: 1.01,
            transition: { duration: 0.2 },
          }}
          {...props}
        />
      </div>
      {error && (
        <motion.p
          className="mt-2 flex items-center gap-2 text-sm text-red-600"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {error}
        </motion.p>
      )}
    </motion.div>
  );
};

export default AnimatedInput;
