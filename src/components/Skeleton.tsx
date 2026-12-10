export const Skeleton = ({ className = "h-16" }: { className?: string }) => <div aria-hidden className={`relative animate-pulse overflow-hidden rounded-xl bg-violet/[0.08] ${className}`} />;
