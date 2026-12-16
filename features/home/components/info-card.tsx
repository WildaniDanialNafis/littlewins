import type { InfoCardData } from "../types";

export function InfoCard({
  icon: Icon,
  title,
  description,
}: InfoCardData) {
  return (
    <article className="min-w-0 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="grid size-10 place-items-center rounded-xl bg-stone-50 text-emerald-600 ring-1 ring-stone-200">
        <Icon className="size-5" />
      </div>
      <h3 className="mt-4 text-sm font-bold text-stone-900">{title}</h3>
      <p className="mt-1.5 text-xs leading-5 text-stone-500">{description}</p>
    </article>
  );
}
