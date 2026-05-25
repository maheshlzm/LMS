export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[var(--brand-deep)] px-6 py-14">
      <div className="pointer-events-none absolute inset-0 opacity-90">
        <div className="absolute -left-24 -top-24 h-[540px] w-[540px] rounded-full bg-blue-600/40 blur-3xl" />
        <div className="absolute left-[35%] top-24 h-[520px] w-[520px] rounded-full bg-sky-400/30 blur-3xl" />
        <div className="absolute -right-24 top-0 h-[560px] w-[560px] rounded-full bg-violet-500/30 blur-3xl" />
        <div className="absolute inset-0 surface-grid opacity-12" />
      </div>
      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}

