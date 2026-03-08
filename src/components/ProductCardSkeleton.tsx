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

/** Skeleton for collection/brand image cards */
export const CollectionCardSkeleton = () => (
  <div className="rounded-2xl overflow-hidden h-52 md:h-60 bg-muted/30">
    <Skeleton className="w-full h-full" />
  </div>
);

export const CollectionGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <CollectionCardSkeleton key={i} />
    ))}
  </>
);

/** Skeleton for brand cards */
export const BrandCardSkeleton = () => (
  <div className="rounded-2xl overflow-hidden h-48 bg-muted/30">
    <Skeleton className="w-full h-full" />
  </div>
);

export const BrandGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <BrandCardSkeleton key={i} />
    ))}
  </>
);

/** Skeleton for circular shape items */
export const ShapeSkeleton = ({ count = 6 }: { count?: number }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex flex-col items-center gap-3 min-w-[100px] md:min-w-[130px]">
        <Skeleton className="w-24 h-24 md:w-32 md:h-32 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </div>
    ))}
  </>
);

export default ProductCardSkeleton;
