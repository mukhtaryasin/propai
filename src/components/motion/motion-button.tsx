"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MotionButtonProps = React.ComponentProps<typeof Button>;

export function MotionButton({
  className,
  children,
  ...props
}: MotionButtonProps) {
  const fullWidth = className?.includes("w-full");

  return (
    <motion.div
      className={cn(fullWidth && "w-full")}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Button className={className} {...props}>
        {children}
      </Button>
    </motion.div>
  );
}
