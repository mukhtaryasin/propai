"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

type MotionLinkProps = React.ComponentProps<typeof Link> & {
  className?: string;
};

export function MotionLink({ className, children, ...props }: MotionLinkProps) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Link className={cn(className)} {...props}>
        {children}
      </Link>
    </motion.div>
  );
}
