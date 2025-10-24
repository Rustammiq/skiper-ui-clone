import { Skeleton } from '@/components/ui/skeleton';

interface PageSkeletonProps {
  title?: boolean;
  subtitle?: boolean;
  stats?: number;
  content?: number;
  table?: boolean;
}

export function PageSkeleton({
  title = true,
  subtitle = true,
  stats = 4,
  content = 3,
  table = false,
}: PageSkeletonProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      {(title || subtitle) && (
        <div className="space-y-2">
          {title && <Skeleton className="h-8 w-64" />}
          {subtitle && <Skeleton className="h-4 w-96" />}
        </div>
      )}

      {/* Stats Grid */}
      {stats > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: stats }).map((_, i) => (
            <div key={i} className="bg-card rounded-lg p-6 border">
              <div className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Content Area */}
      {content > 0 && (
        <div className="bg-card rounded-lg border p-6">
          <div className="space-y-4">
            <Skeleton className="h-6 w-48" />
            <div className="space-y-3">
              {Array.from({ length: content }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Table Skeleton */}
      {table && (
        <div className="bg-card rounded-lg border">
          <div className="p-6">
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function InvoicePageSkeleton() {
  return (
    <PageSkeleton
      title={true}
      subtitle={true}
      stats={4}
      content={2}
      table={true}
    />
  );
}

export function CustomerPageSkeleton() {
  return (
    <PageSkeleton
      title={true}
      subtitle={true}
      stats={3}
      content={1}
      table={true}
    />
  );
}

export function QuotePageSkeleton() {
  return (
    <PageSkeleton
      title={true}
      subtitle={true}
      stats={3}
      content={2}
      table={true}
    />
  );
}
