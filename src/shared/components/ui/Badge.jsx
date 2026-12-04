import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "bg-divider text-fg",
        accent: "bg-accent-bg text-accent-fg",
        destructive: "bg-destructive-bg text-destructive-fg",
        warning: "bg-warning-bg text-warning-fg",
        success: "bg-success-bg text-success-fg",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

const Badge = ({ className, tone, ...props }) => (
  <span className={cn(badgeVariants({ tone }), className)} {...props} />
);

export default Badge;
