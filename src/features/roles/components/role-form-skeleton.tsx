import { Skeleton } from "@/components/ui/skeleton";

const MATRIX_ROWS = 6;

/** Loading layout of the role create/detail pages: header, tabs, then the form card. */
export function RoleFormSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Đang tải">
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-7 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-10 w-80 max-w-full rounded-xl" />
      <div className="space-y-3 rounded-2xl border border-border p-4">
        <Skeleton className="h-9 w-full max-w-md" />
        {Array.from({ length: MATRIX_ROWS }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
