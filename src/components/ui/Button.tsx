import { cn } from "@/lib/utils";

export function Button({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "btn-tactile inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D97706] px-4 py-2 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06] disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
