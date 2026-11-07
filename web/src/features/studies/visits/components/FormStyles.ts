export function inputClass(hasError: boolean): string {
  const base =
    "w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2";
  return hasError
    ? `${base} border-red-500 focus:border-red-600 focus:ring-red-100`
    : `${base} border-slate-300 focus:border-teal-700 focus:ring-teal-100`;
}