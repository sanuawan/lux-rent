import { cn } from "../lib/utils";

export const Button = ({ className, variant = "default", children, ...props }) => {
  const variants = {
    default: "bg-gold-500 text-white hover:bg-gold-600",
    outline: "border border-gold-500 text-gold-500 hover:bg-gold-500/10",
    ghost: "hover:bg-gray-100 dark:hover:bg-gray-800",
    link: "text-gold-500 underline-offset-4 hover:underline",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none h-10 py-2 px-4",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

// Default export for the Button component
export default Button;