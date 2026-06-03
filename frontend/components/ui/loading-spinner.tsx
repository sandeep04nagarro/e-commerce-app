import { LoaderCircle } from "lucide-react";

interface LoadingSpinnerProps {
  size?: number;
  className?: string;
}

export function LoadingSpinner({ size = 16, className = "" }: LoadingSpinnerProps) {
  return <LoaderCircle className={`animate-spin ${className}`} style={{ width: size, height: size }} />;
}

export function PageLoading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <LoadingSpinner size={32} className="text-muted-foreground" />
    </div>
  );
}
