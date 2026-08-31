import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-cipher-line text-foreground",
        success: "border-cipher-success/40 bg-cipher-success/10 text-cipher-success",
        warning: "border-cipher-amber/40 bg-cipher-amber/10 text-cipher-amber",
        danger: "border-cipher-danger/40 bg-cipher-danger/10 text-cipher-danger",
        cyan: "border-cipher-cyan/40 bg-cipher-cyan/10 text-cipher-cyan",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
