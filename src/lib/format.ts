export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `৳${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.round(safe))}`;
}

export function formatConditionLabel(condition: string): string {
  switch (condition) {
    case "new":
      return "New";
    case "like-new":
      return "Like New";
    case "used":
      return "Used";
    case "refurbished":
      return "Refurbished";
    default:
      return condition;
  }
}
