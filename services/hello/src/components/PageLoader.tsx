import { cn } from "@/lib/utils";

type PageLoaderProps = {
  /** Shown under the spinner (and to screen readers). */
  label?: string;
  /** true: covers the viewport (route-level Suspense). false: compact block (nested Suspense). */
  fullPage?: boolean;
  className?: string;
};

/**
 * Suspense fallback styled after the app's own UI:
 * Poppins "EduHub" wordmark (same as Header), teal spinner (same accent
 * as the Home/Footer headings), shadcn design tokens so it is correct in
 * light AND dark mode automatically.
 *
 * Deliberately zero JS dependencies (no motion, no lucide): this renders
 * while the lazy chunk — and everything it imports — is still downloading,
 * so it must paint instantly from CSS alone.
 */
const PageLoader = ({ label = "Loading", fullPage = true, className }: PageLoaderProps) => (
  <div
    role="status"
    className={cn(
      "flex flex-col items-center justify-center gap-3 bg-background animate-in fade-in-0 duration-300",
      fullPage ? "min-h-screen" : "py-16",
      className
    )}
  >
    {/* ring spinner: accent-colored track, teal leading edge */}
    <span
      aria-hidden="true"
      className="size-10 rounded-full border-[3px] border-accent border-t-teal-600 motion-safe:animate-spin"
    />
    <p className="text-sm text-muted-foreground motion-safe:animate-pulse">
      {label}
      <span className="ml-1 inline-flex w-4 justify-start">
        <span className="animation-dot">.</span>
        <span className="animation-dot [animation-delay:0.2s]">.</span>
        <span className="animation-dot [animation-delay:0.4s]">.</span>
      </span>
    </p>
    {/* brand, same type treatment as the Header wordmark */}
    <p className="font-[poppins] text-lg font-bold text-gray-800 dark:text-gray-100">EduHub</p>
  </div>
);

export default PageLoader;
