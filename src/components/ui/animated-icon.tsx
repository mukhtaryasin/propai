import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type AnimatedIconProps = {
  icon: LucideIcon;
  className?: string;
};

export function AnimatedIcon({ icon: Icon, className }: AnimatedIconProps) {
  return (
    <Icon
      className={cn(
        "shrink-0 transition-transform duration-200 ease-out",
        "group-hover:scale-110 group-hover:-rotate-6",
        "group-focus-visible:scale-110 group-focus-visible:-rotate-6",
        className
      )}
    />
  );
}
