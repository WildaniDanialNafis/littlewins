import { Clock3 } from "lucide-react";

export function LoginSessionBadge({ remember }: { remember: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] text-stone-400">
      <Clock3 className="h-3.5 w-3.5" />
      {remember ? "Session 30 hari" : "Session 8 jam"}
    </span>
  );
}
