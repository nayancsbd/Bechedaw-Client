import { Skeleton } from "@/components/ui/skeleton";

export default function ListingDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Skeleton className="mb-6 h-4 w-64" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-4 lg:col-span-7">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="aspect-[4/3] rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
