export const getRatingColor = (rating: number): string => {
  if (rating >= 9.0) return "bg-sky-400 text-white";
  if (rating >= 8.0) return "bg-blue-500 text-white";
  if (rating >= 7.5) return "bg-green-600 text-white";
  if (rating >= 7.0) return "bg-green-500 text-white";
  if (rating >= 6.5) return "bg-yellow-500 text-slate-900";
  if (rating >= 6.0) return "bg-orange-500 text-slate-900";
  return "bg-red-500 text-white";
};

export const getRatingColorText = (rating: number): string => {
  if (rating >= 9.0) return "text-sky-400";
  if (rating >= 8.0) return "text-blue-500";
  if (rating >= 7.5) return "text-green-600";
  if (rating >= 7.0) return "text-green-500";
  if (rating >= 6.5) return "text-yellow-500";
  if (rating >= 6.0) return "text-orange-500";
  return "text-red-500";
};
