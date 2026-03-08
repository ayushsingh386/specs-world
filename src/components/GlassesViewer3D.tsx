import { Component, forwardRef, type ReactNode } from "react";
import { RotateCcw, AlertTriangle } from "lucide-react";

// Error boundary to catch Three.js crashes
class Canvas3DErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

// Lazy inner component that actually imports Three.js
let InnerViewer: React.ComponentType<{ color: string }> | null = null;

const loadViewer = () =>
  import("@/components/Scene3D").then((m) => {
    InnerViewer = m.default;
  });

interface GlassesViewer3DProps {
  color?: string;
}

import { useState, useEffect } from "react";

const GlassesViewer3D = forwardRef<HTMLDivElement, GlassesViewer3DProps>(
  ({ color = "#1a1a2e" }, ref) => {
    const [loaded, setLoaded] = useState(!!InnerViewer);
    const [error, setError] = useState(false);

    useEffect(() => {
      if (InnerViewer) return;
      loadViewer()
        .then(() => setLoaded(true))
        .catch(() => setError(true));
    }, []);

    const fallbackUI = (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <AlertTriangle className="w-8 h-8" />
        <p className="text-sm font-medium">3D viewer unavailable</p>
        <p className="text-xs">Switch to Photo view to see the product</p>
      </div>
    );

    return (
      <div ref={ref} className="relative w-full aspect-square rounded-3xl overflow-hidden glass-card">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-48 h-48 rounded-full bg-primary/30 blur-[80px]" />
          <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-accent/30 blur-[80px]" />
        </div>

        <Canvas3DErrorBoundary fallback={fallbackUI}>
          {error ? (
            fallbackUI
          ) : !loaded ? (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            InnerViewer && <InnerViewer color={color} />
          )}
        </Canvas3DErrorBoundary>
      </div>
    );
  }
);

GlassesViewer3D.displayName = "GlassesViewer3D";

export default GlassesViewer3D;