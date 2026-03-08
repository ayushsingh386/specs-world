import { Skeleton } from "@/components/ui/skeleton";

const ProductCardSkeleton = () => (
  <div className="glass-card rounded-2xl overflow-hidden">
    <div className="aspect-square bg-muted/30 p-6 flex items-center justify-center">
      <Skeleton className="w-4/5 h-4/5 rounded-xl" />
    </div>
    <div className="p-4 space-y-2">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-20" />
      <div className="flex items-center gap-2 pt-1">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-4 w-12" />
      </div>
      <div className="flex gap-1.5 pt-1">
        <Skeleton className="w-4 h-4 rounded-full" />
        <Skeleton className="w-4 h-4 rounded-full" />
        <Skeleton className="w-4 h-4 rounded-full" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </>
);

export default ProductCardSkeleton;
