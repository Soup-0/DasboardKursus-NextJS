export function AuthLoading() {
  return (
    <div className="w-full max-w-md animate-pulse rounded-2xl bg-white p-8 shadow-2xl shadow-[#011c40]/20">
      <div className="h-3 w-40 rounded bg-[#e6f0f4]" />
      <div className="mt-4 h-7 w-64 rounded bg-[#e6f0f4]" />
      <div className="mt-3 h-4 w-full rounded bg-[#eef5f8]" />
      <div className="mt-8 space-y-4">
        <div className="h-10 rounded-lg bg-[#eef5f8]" />
        <div className="h-10 rounded-lg bg-[#eef5f8]" />
        <div className="h-10 rounded-lg bg-[#26658c]/30" />
      </div>
    </div>
  );
}
