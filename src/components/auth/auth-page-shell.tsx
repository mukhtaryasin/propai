import { cn } from "@/lib/utils";

type AuthPageShellProps = {
  children: React.ReactNode;
  className?: string;
};

export function AuthPageShell({ children, className }: AuthPageShellProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 sm:p-6">
      <div
        className={cn(
          "mx-auto w-[50%] max-w-full min-w-0 text-lg",
          "[&_[data-slot=card]]:text-lg",
          "[&_[data-slot=label]]:text-base",
          "[&_[data-slot=input]]:h-11 [&_[data-slot=input]]:px-3 [&_[data-slot=input]]:text-lg",
          "[&_[data-slot=button]]:h-11 [&_[data-slot=button]]:px-4 [&_[data-slot=button]]:text-lg",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
