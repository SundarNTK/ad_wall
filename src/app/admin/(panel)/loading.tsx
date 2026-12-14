export default function Loading() {
  return (
    <div className="p-6" aria-busy="true">
      <div className="h-1 w-full overflow-hidden rounded-full bg-harbor-100"><div className="h-full w-1/3 animate-[loadbar_1s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" /></div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-harbor-100/70" />)}</div>
      <div className="mt-4 h-64 animate-pulse rounded-2xl bg-harbor-100/60" />
    </div>
  );
}
