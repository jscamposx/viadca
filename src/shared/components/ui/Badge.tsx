import type { ComponentPropsWithoutRef } from "react";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/shared/utils/cn";
import { badgeVariants } from "./variants";

export type BadgeProps = ComponentPropsWithoutRef<"span"> &
  VariantProps<typeof badgeVariants>;

const Badge = ({ className, tone, variant, ...props }: BadgeProps) => (
  <span
    className={cn(badgeVariants({ tone, variant }), className)}
    {...props}
  />
);

export default Badge;
