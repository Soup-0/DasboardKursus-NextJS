export function DashboardSkeleton() {
  return (
    <div className="min-h-screen animate-pulse bg-[#f3f9fb]">
      <div className="fixed inset-y-0 left-0 hidden w-60 border-r border-[#d3e3ea] bg-white p-5 lg:block">
        <div className="h-9 w-40 rounded-lg bg-[#e6f0f4]" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} className="h-8 rounded-lg bg-[#eef5f8]" />
          ))}
        </div>
      </div>
      <div className="lg:pl-60">
        <div className="flex h-[72px] items-center border-b border-[#d3e3ea] bg-white px-6">
          <div className="h-6 w-48 rounded bg-[#e6f0f4]" />
        </div>
        <div className="mx-auto w-full max-w-[1200px] space-y-4 p-4 lg:p-6">
          <div className="h-40 rounded-2xl bg-[#e6f0f4]" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-64 rounded-xl bg-white" />
            <div className="h-64 rounded-xl bg-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
