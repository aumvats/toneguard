export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="h-8 w-48 rounded-md animate-skeleton mb-4" />
      <div className="h-4 w-72 rounded-md animate-skeleton mb-8" />
      <div className="space-y-3">
        <div className="h-16 rounded-lg border border-border animate-skeleton" />
        <div className="h-16 rounded-lg border border-border animate-skeleton" />
        <div className="h-16 rounded-lg border border-border animate-skeleton" />
      </div>
    </div>
  );
}
