import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "brand" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#B45309] text-white border border-transparent hover:bg-[#92400E]",
  brand:
    "bg-[#165249] text-white border border-transparent hover:bg-[#0F3E37]",
  secondary:
    "bg-white text-[#142220] border border-[#CBD7D3] hover:border-[#165249] hover:bg-[#F6F8F6]",
  ghost:
    "bg-transparent text-[#165249] border border-transparent hover:bg-[#E6F1EE]",
  danger:
    "bg-[#B91C1C] text-white border border-transparent hover:bg-[#991B1B]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] px-3.5 py-2 text-xs font-semibold",
  md: "min-h-[44px] px-5 py-2.5 text-sm font-semibold",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md transition-[transform,background-color,border-color,color] duration-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
