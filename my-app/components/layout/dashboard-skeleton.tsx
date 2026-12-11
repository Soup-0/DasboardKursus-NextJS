export function DashboardSkeleton() {
  return (
    <div className="min-h-screen animate-pulse bg-[#f3f9fb]">
      <div className="fixed inset-y-0 left-0 hidden w-60 bg-[#023859] px-4 py-6 lg:block">
        <div className="h-8 w-32 rounded-[6px] bg-white/20" />
        <div className="mt-8 space-y-2.5">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} className="h-10 rounded-[6px] bg-white/10" />
          ))}
        </div>
      </div>
      <div className="lg:pl-60">
        <div className="flex h-[92px] items-center justify-between border-b border-[#d3e3ea] bg-white px-6 lg:px-10">
          <div className="h-7 w-40 rounded bg-[#dceef3]" />
          <div className="h-10 w-44 rounded-full bg-[#dceef3]" />
        </div>
        <div className="mx-auto w-full max-w-[1200px] space-y-6 px-6 py-7 lg:px-10 lg:py-8">
          <div className="h-5 w-48 rounded bg-[#dceef3]" />
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="h-[108px] rounded-[10px] border border-[#d3e3ea] bg-white" />
            <div className="h-[108px] rounded-[10px] border border-[#d3e3ea] bg-white" />
            <div className="h-[108px] rounded-[10px] border border-[#d3e3ea] bg-white" />
          </div>
          <div className="h-56 rounded-[8px] border border-[#d3e3ea] bg-white" />
        </div>
      </div>
    </div>
  );
}
