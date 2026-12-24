import { Clock } from "lucide-react";

interface AdminPlaceholderProps {
  title: string;
}

export function AdminPlaceholder({ title }: AdminPlaceholderProps) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900">
        {title}
      </h1>
      <div className="mt-4 flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-4 text-stone-700">
        <Clock className="h-5 w-5 shrink-0 text-[#14532D]" />
        <p className="text-base font-semibold">Coming soon / छिट्टै आउँदैछ</p>
      </div>
    </div>
  );
}
