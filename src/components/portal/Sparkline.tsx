type Trend = "up" | "down" | "flat";

const PATHS: Record<Trend, string> = {
  up: "M0 34 L24 28 L48 22 L72 14 L96 8",
  down: "M0 8 L24 14 L48 22 L72 28 L96 34",
  flat: "M0 22 L24 20 L48 24 L72 19 L96 21",
};

export function Sparkline({
  trend = "flat",
  className = "h-10 w-full",
}: {
  trend?: Trend;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 36"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d={PATHS[trend]}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="text-slate-300 dark:text-slate-600"
      />
    </svg>
  );
}
