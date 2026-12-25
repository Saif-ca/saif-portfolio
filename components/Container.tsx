interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared centred layout container (~1200px max width) with consistent
 * horizontal padding across every section.
 */
export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={
        className
          ? `mx-auto w-full max-w-[1200px] px-5 sm:px-8 ${className}`
          : "mx-auto w-full max-w-[1200px] px-5 sm:px-8"
      }
    >
      {children}
    </div>
  );
}
