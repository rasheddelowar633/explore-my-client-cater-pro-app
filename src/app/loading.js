import { Spinner } from "@/components/ui/Feedback";

export default function RootLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <div className="flex flex-col items-center gap-3">
        <Spinner size={32} />
        <p className="text-sm text-muted">Preparing something delicious…</p>
      </div>
    </div>
  );
}
