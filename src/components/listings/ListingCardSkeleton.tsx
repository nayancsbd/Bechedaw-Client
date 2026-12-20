import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ListingCardSkeleton() {
  return (
    <Card className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white py-0 shadow-sm">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <CardContent className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="mt-1.5 h-5 w-3/4" />
        <Skeleton className="mt-2 h-4 w-full" />
        <Skeleton className="mt-1 h-4 w-5/6" />
        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-center justify-between">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}
