export const Skeleton = ({ className = "", rounded = "rounded-md" }) => (
  <div className={`animate-pulse bg-gray-200 ${rounded} ${className}`} />
);

export const SkeletonText = ({ lines = 3, className = "" }) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton
        key={index}
        className={`h-3 ${index === lines - 1 ? "w-3/4" : "w-full"}`}
      />
    ))}
  </div>
);

export const SkeletonCard = ({ children }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
    {children}
  </div>
);
