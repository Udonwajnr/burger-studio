export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div className="mb-6 h-11 w-56 animate-pulse rounded-lg bg-crust/15 motion-reduce:animate-none" />
      <div className="h-72 animate-pulse rounded-xl bg-paper motion-reduce:animate-none" />
    </div>
  );
}
