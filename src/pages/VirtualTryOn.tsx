import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Camera, CameraOff, RotateCcw, ChevronLeft, ChevronRight, Download, Maximize2 } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const FACE_MESH_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/";

// Smoothing buffer for landmark stabilization
class LandmarkSmoother {
  private buffer: any[][] = [];
  private readonly size: number;

  constructor(bufferSize = 5) {
    this.size = bufferSize;
  }

  smooth(landmarks: any[]): any[] {
    this.buffer.push(landmarks);
    if (this.buffer.length > this.size) this.buffer.shift();

    return landmarks.map((_, i) => {
      const avgX = this.buffer.reduce((s, b) => s + b[i].x, 0) / this.buffer.length;
      const avgY = this.buffer.reduce((s, b) => s + b[i].y, 0) / this.buffer.length;
      const avgZ = this.buffer.reduce((s, b) => s + (b[i].z || 0), 0) / this.buffer.length;
      return { x: avgX, y: avgY, z: avgZ };
    });
  }

  reset() {
    this.buffer = [];
  }
}

const VirtualTryOn = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smootherRef = useRef(new LandmarkSmoother(6));
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState(0);
  const [faceMesh, setFaceMesh] = useState<any>(null);
  const [cameraInstance, setCameraInstance] = useState<any>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const { data: products = [] } = useProducts();

  const frameImages = useRef<Map<number, HTMLImageElement>>(new Map());

  // Preload frame images
  useEffect(() => {
    products.forEach((p, i) => {
      if (p.image) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = p.image;
        frameImages.current.set(i, img);
      }
    });
  }, [products]);

  const drawGlasses = useCallback(
    (ctx: CanvasRenderingContext2D, landmarks: any[], width: number, height: number) => {
      const img = frameImages.current.get(selectedFrame);
      if (!img || !img.complete) return;

      // Smooth landmarks for stability
      const smoothed = smootherRef.current.smooth(landmarks);

      // Key face landmarks
      const leftTemple = smoothed[234];   // Left temple
      const rightTemple = smoothed[454];  // Right temple
      const leftEyeOuter = smoothed[33];
      const rightEyeOuter = smoothed[263];
      const leftEyeTop = smoothed[159];
      const rightEyeTop = smoothed[386];
      const noseBridge = smoothed[6];
      const leftEyeBottom = smoothed[145];
      const rightEyeBottom = smoothed[374];
      const foreheadCenter = smoothed[10];
      const chin = smoothed[152];

      // Face width from temple to temple for better fit
      const faceWidth = Math.sqrt(
        Math.pow((rightTemple.x - leftTemple.x) * width, 2) +
        Math.pow((rightTemple.y - leftTemple.y) * height, 2)
      );

      // Eye distance for scale reference
      const eyeDistance = Math.sqrt(
        Math.pow((rightEyeOuter.x - leftEyeOuter.x) * width, 2) +
        Math.pow((rightEyeOuter.y - leftEyeOuter.y) * height, 2)
      );

      // Glasses width: slightly wider than eye-to-eye distance, capped by face
      const glassesWidth = Math.min(eyeDistance * 1.6, faceWidth * 0.92);
      const glassesHeight = glassesWidth * 0.42;

      // Center position (nose bridge, slightly above)
      const centerX = ((leftEyeOuter.x + rightEyeOuter.x) / 2) * width;
      const centerY = noseBridge.y * height + glassesHeight * 0.05;

      // Rotation from eye line
      const angle = Math.atan2(
        (rightEyeOuter.y - leftEyeOuter.y) * height,
        (rightEyeOuter.x - leftEyeOuter.x) * width
      );

      // 3D perspective: use Z depth for slight scale adjustment
      const leftZ = leftEyeOuter.z || 0;
      const rightZ = rightEyeOuter.z || 0;
      const zDiff = rightZ - leftZ;
      const perspectiveScale = 1 + zDiff * 0.3;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);

      // Apply subtle perspective skew
      if (Math.abs(zDiff) > 0.01) {
        ctx.transform(1, 0, zDiff * 0.15, 1, 0, 0);
      }

      // Add subtle shadow under glasses
      ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;

      ctx.drawImage(
        img,
        (-glassesWidth / 2) * perspectiveScale,
        -glassesHeight / 2,
        glassesWidth * perspectiveScale,
        glassesHeight
      );

      ctx.restore();
    },
    [selectedFrame]
  );

  const startCamera = async () => {
    setLoading(true);
    smootherRef.current.reset();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const { FaceMesh } = await import("@mediapipe/face_mesh");
      const { Camera } = await import("@mediapipe/camera_utils");

      const mesh = new FaceMesh({
        locateFile: (file: string) => `${FACE_MESH_CDN}${file}`,
      });

      mesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.7,
      });

      mesh.onResults((results: any) => {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (!canvas || !video) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw mirrored video
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          setFaceDetected(true);
          const landmarks = results.multiFaceLandmarks[0];
          const mirroredLandmarks = landmarks.map((l: any) => ({
            ...l,
            x: 1 - l.x,
          }));
          drawGlasses(ctx, mirroredLandmarks, canvas.width, canvas.height);
        } else {
          setFaceDetected(false);
        }
      });

      const camera = new Camera(videoRef.current!, {
        onFrame: async () => {
          await mesh.send({ image: videoRef.current! });
        },
        width: 1280,
        height: 720,
      });

      await camera.start();
      setFaceMesh(mesh);
      setCameraInstance(camera);
      setCameraActive(true);
      toast.success("Camera started! Try on different frames.");
    } catch (err: any) {
      console.error("Camera error:", err);
      toast.error("Could not access camera. Please allow camera permissions.");
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (cameraInstance) cameraInstance.stop();
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    if (faceMesh) faceMesh.close();
    setCameraActive(false);
    setFaceMesh(null);
    setCameraInstance(null);
    setFaceDetected(false);
    smootherRef.current.reset();

    const canvas = canvasRef.current;
    if (canvas) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const takeScreenshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `tryon-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("Screenshot saved!");
  };

  useEffect(() => {
    return () => { stopCamera(); };
  }, []);

  const nextFrame = () => products.length > 0 && setSelectedFrame((p) => (p + 1) % products.length);
  const prevFrame = () => products.length > 0 && setSelectedFrame((p) => (p - 1 + products.length) % products.length);

  const currentProduct = products[selectedFrame];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Virtual Try-On</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Use your camera to try on glasses in real-time with AI-powered face tracking.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Camera viewport */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative glass-card rounded-3xl overflow-hidden aspect-video mb-6"
          >
            <video ref={videoRef} className="hidden" playsInline muted />
            <canvas ref={canvasRef} className={`w-full h-full object-cover ${!cameraActive ? "hidden" : ""}`} />

            {/* Face detection indicator */}
            {cameraActive && (
              <div className={`absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-medium transition-all ${
                faceDetected
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
              }`}>
                <span className={`w-2 h-2 rounded-full ${faceDetected ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
                {faceDetected ? "Face Detected" : "Looking for face..."}
              </div>
            )}

            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-primary/30 blur-[100px]" />
                  <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-secondary/30 blur-[100px]" />
                </div>
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10 text-center">
                  <div className="w-20 h-20 rounded-full glass-card flex items-center justify-center mx-auto mb-6">
                    <Camera className="w-8 h-8 text-foreground/50" />
                  </div>
                  <p className="font-display font-semibold text-foreground text-lg mb-2">Ready to try on frames?</p>
                  <p className="text-muted-foreground text-sm mb-6 max-w-sm">
                    Enable your camera and our AI will overlay glasses on your face in real-time with smooth tracking
                  </p>
                  <Button onClick={startCamera} disabled={loading} className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                    {loading ? (
                      <><RotateCcw className="w-4 h-4 mr-2 animate-spin" /> Loading AI Model...</>
                    ) : (
                      <><Camera className="w-4 h-4 mr-2" /> Start Camera</>
                    )}
                  </Button>
                </motion.div>
              </div>
            )}

            {/* Bottom controls */}
            {cameraActive && currentProduct && (
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="glass-card rounded-xl px-4 py-2 backdrop-blur-md">
                  <p className="text-xs text-primary-foreground/60 font-medium">{currentProduct.brand}</p>
                  <p className="text-sm font-display font-semibold text-primary-foreground">{currentProduct.name}</p>
                  <p className="text-xs font-bold text-primary-foreground">₹{currentProduct.price.toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={takeScreenshot} variant="outline" size="sm" className="rounded-xl glass-card border-border text-primary-foreground hover:bg-primary/20 h-10">
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button onClick={stopCamera} variant="outline" className="rounded-xl glass-card border-border text-primary-foreground hover:bg-destructive/20 h-10">
                    <CameraOff className="w-4 h-4 mr-2" /> Stop
                  </Button>
                </div>
              </div>
            )}
          </motion.div>

          {/* Frame selector */}
          {cameraActive && products.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="flex items-center gap-4 justify-center mb-4">
                <button onClick={prevFrame} className="p-2 rounded-xl glass-card text-foreground/70 hover:text-foreground">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <p className="text-sm text-muted-foreground font-medium">{selectedFrame + 1} / {products.length}</p>
                <button onClick={nextFrame} className="p-2 rounded-xl glass-card text-foreground/70 hover:text-foreground">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2 justify-center">
                {products.map((product, i) => (
                  <button
                    key={product.id}
                    onClick={() => setSelectedFrame(i)}
                    className={`shrink-0 w-20 h-20 rounded-xl p-2 transition-all duration-300 ${
                      selectedFrame === i
                        ? "ring-2 ring-primary ring-offset-2 ring-offset-background glass-card scale-105"
                        : "glass-card opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={product.image} alt={product.name} className="w-full h-full object-contain" loading="lazy" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
            {[
              { icon: "🤖", title: "Stabilized Face Tracking", desc: "Smoothed MediaPipe landmarks for jitter-free rendering" },
              { icon: "🎯", title: "3D Perspective Fit", desc: "Z-depth aware glasses that follow your head tilt" },
              { icon: "📸", title: "Screenshot & Share", desc: "Capture your look and share with friends" },
            ].map((feature) => (
              <div key={feature.title} className="glass-card rounded-2xl p-6 text-center">
                <span className="text-3xl mb-3 block">{feature.icon}</span>
                <h3 className="font-display font-semibold text-foreground text-sm mb-1">{feature.title}</h3>
                <p className="text-xs text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default VirtualTryOn;
