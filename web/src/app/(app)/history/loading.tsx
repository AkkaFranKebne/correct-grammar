/*
  Shown at once while History's queries run (Next.js wraps page.tsx in
  <Suspense fallback={<Loading />}>). The header and nav stay: they're the
  layout, which is already on screen. The shapes match the real page, so
  nothing jumps when the list arrives.
*/
export default function Loading() {
  return (
    <div className="mx-auto max-w-[900px] px-4 pt-4 pb-10 md:px-6" aria-busy="true">
      <h1 className="font-serif text-[34px] font-medium">History</h1>
      <p className="mt-1.5 mb-[18px] text-[15px] text-muted-foreground" role="status">
        Loading your checks…
      </p>
      <div aria-hidden="true">
        <div className="mb-[22px] h-11 rounded-[10px] bg-muted motion-safe:animate-pulse" />
        <div className="mb-2.5 h-3 w-16 rounded bg-muted" />
        <ul className="flex flex-col gap-2.5">
          {[0, 1, 2].map((row) => (
            <li key={row} className="h-[132px] rounded-[20px] border border-border bg-card motion-safe:animate-pulse" />
          ))}
        </ul>
      </div>
    </div>
  );
}
