import { useState } from "react";

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
}

const OptimizedImage = ({ src, alt, className = "", wrapperClassName = "" }: OptimizedImageProps) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {/* Shimmer placeholder */}
      {!loaded && !error && (
        <div className="absolute inset-0 bg-muted/30">
          <div
            className="absolute inset-0 animate-shimmer"
            style={{
              background: "linear-gradient(90deg, transparent, hsla(220,20%,100%,0.15), transparent)",
              backgroundSize: "200% 100%",
            }}
          />
        </div>
      )}

      {error ? (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/20">
          <span className="text-muted-foreground text-xs">Image unavailable</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={`transition-all duration-700 ${
            loaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-sm scale-105"
          } ${className}`}
        />
      )}
    </div>
  );
};

export default OptimizedImage;
