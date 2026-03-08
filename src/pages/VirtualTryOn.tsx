import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, CameraOff, RotateCcw, ChevronLeft, ChevronRight, Download, Sparkles, X } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const FACE_MESH_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/";

// Face shape analysis from landmarks
type FaceShape = "oval" | "round" | "square" | "heart" | "oblong";

interface FaceShapeResult {
  shape: FaceShape;
  confidence: number;
  measurements: { faceRatio: number; jawRatio: number; foreheadRatio: number; cheekRatio: number };
}

const SHAPE_RECOMMENDATIONS: Record<FaceShape, { frames: string[]; avoid: string[]; description: string; emoji: string }> = {
  oval: {
    emoji: "🥚",
    description: "Lucky you! Oval faces are balanced and suit almost every frame style.",
    frames: ["rectangular", "wayfarer", "aviator", "cat-eye", "round"],
    avoid: [],
  },
  round: {
    emoji: "🔵",
    description: "Angular frames add definition and structure to your soft, curved features.",
    frames: ["rectangular", "wayfarer", "cat-eye"],
    avoid: ["round"],
  },
  square: {
    emoji: "🟥",
    description: "Rounded and thinner frames soften your strong jawline and angles.",
    frames: ["round", "oval", "aviator", "cat-eye"],
    avoid: ["rectangular"],
  },
  heart: {
    emoji: "💜",
    description: "Bottom-heavy or rounded frames balance your wider forehead beautifully.",
    frames: ["round", "aviator", "wayfarer", "oval"],
    avoid: ["cat-eye"],
  },
  oblong: {
    emoji: "📐",
    description: "Wider, oversized frames add width and break the length of your face.",
    frames: ["round", "wayfarer", "aviator", "cat-eye"],
    avoid: ["oval"],
  },
};

function analyzeFaceShape(landmarks: any[]): FaceShapeResult {
  // Key landmarks for face shape analysis
  const forehead = landmarks[10];   // Top of forehead
  const chin = landmarks[152];      // Bottom of chin
  const leftCheek = landmarks[234]; // Left side (widest)
  const rightCheek = landmarks[454];// Right side (widest)
  const leftJaw = landmarks[172];   // Left jawline
  const rightJaw = landmarks[397];  // Right jawline
  const leftForehead = landmarks[70];  // Left forehead edge
  const rightForehead = landmarks[300]; // Right forehead edge

  // Calculate key measurements
  const faceHeight = Math.sqrt(Math.pow(chin.x - forehead.x, 2) + Math.pow(chin.y - forehead.y, 2));
  const faceWidth = Math.sqrt(Math.pow(rightCheek.x - leftCheek.x, 2) + Math.pow(rightCheek.y - leftCheek.y, 2));
  const jawWidth = Math.sqrt(Math.pow(rightJaw.x - leftJaw.x, 2) + Math.pow(rightJaw.y - leftJaw.y, 2));
  const foreheadWidth = Math.sqrt(Math.pow(rightForehead.x - leftForehead.x, 2) + Math.pow(rightForehead.y - leftForehead.y, 2));

  const faceRatio = faceHeight / faceWidth;       // >1.3 = oblong, ~1 = round
  const jawRatio = jawWidth / faceWidth;           // <0.7 = heart/oval, >0.85 = square
  const foreheadRatio = foreheadWidth / faceWidth;  // >0.8 = heart, <0.7 = pear
  const cheekRatio = faceWidth / faceHeight;

  let shape: FaceShape = "oval";
  let confidence = 0.7;

  if (faceRatio > 1.35) {
    shape = "oblong";
    confidence = Math.min(0.95, 0.6 + (faceRatio - 1.35) * 2);
  } else if (faceRatio < 1.1 && jawRatio > 0.82) {
    shape = "square";
    confidence = Math.min(0.95, 0.6 + jawRatio * 0.4);
  } else if (faceRatio < 1.15 && jawRatio < 0.82) {
    shape = "round";
    confidence = Math.min(0.95, 0.6 + (1.15 - faceRatio) * 3);
  } else if (foreheadRatio > jawRatio + 0.08) {
    shape = "heart";
    confidence = Math.min(0.95, 0.6 + (foreheadRatio - jawRatio) * 3);
  } else {
    shape = "oval";
    confidence = 0.75;
  }

  return { shape, confidence, measurements: { faceRatio, jawRatio, foreheadRatio, cheekRatio } };
}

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

// Stabilize face shape over multiple frames
class FaceShapeStabilizer {
  private results: FaceShapeResult[] = [];
  private readonly size: number;

  constructor(bufferSize = 30) {
    this.size = bufferSize;
  }

  add(result: FaceShapeResult): FaceShapeResult {
    this.results.push(result);
    if (this.results.length > this.size) this.results.shift();

    // Count votes for each shape
    const votes: Record<string, number> = {};
    this.results.forEach(r => {
      votes[r.shape] = (votes[r.shape] || 0) + 1;
    });

    const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
    const avgConfidence = this.results
      .filter(r => r.shape === best[0])
      .reduce((s, r) => s + r.confidence, 0) / best[1];

    return {
      shape: best[0] as FaceShape,
      confidence: avgConfidence,
      measurements: result.measurements,
    };
  }

  reset() {
    this.results = [];
  }
}

const VirtualTryOn = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smootherRef = useRef(new LandmarkSmoother(6));
  const shapeStabilizerRef = useRef(new FaceShapeStabilizer(30));
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState(0);
  const [faceMesh, setFaceMesh] = useState<any>(null);
  const [cameraInstance, setCameraInstance] = useState<any>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceShapeResult, setFaceShapeResult] = useState<FaceShapeResult | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const { data: products = [] } = useProducts();

  const frameImages = useRef<Map<number, HTMLImageElement>>(new Map());
  const latestLandmarksRef = useRef<any[] | null>(null);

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

      const smoothed = smootherRef.current.smooth(landmarks);

      const leftTemple = smoothed[234];
      const rightTemple = smoothed[454];
      const leftEyeOuter = smoothed[33];
      const rightEyeOuter = smoothed[263];
      const noseBridge = smoothed[6];

      const faceWidth = Math.sqrt(
        Math.pow((rightTemple.x - leftTemple.x) * width, 2) +
        Math.pow((rightTemple.y - leftTemple.y) * height, 2)
      );

      const eyeDistance = Math.sqrt(
        Math.pow((rightEyeOuter.x - leftEyeOuter.x) * width, 2) +
        Math.pow((rightEyeOuter.y - leftEyeOuter.y) * height, 2)
      );

      const glassesWidth = Math.min(eyeDistance * 1.6, faceWidth * 0.92);
      const glassesHeight = glassesWidth * 0.42;

      const centerX = ((leftEyeOuter.x + rightEyeOuter.x) / 2) * width;
      const centerY = noseBridge.y * height + glassesHeight * 0.05;

      const angle = Math.atan2(
        (rightEyeOuter.y - leftEyeOuter.y) * height,
        (rightEyeOuter.x - leftEyeOuter.x) * width
      );

      const leftZ = leftEyeOuter.z || 0;
      const rightZ = rightEyeOuter.z || 0;
      const zDiff = rightZ - leftZ;
      const perspectiveScale = 1 + zDiff * 0.3;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);

      if (Math.abs(zDiff) > 0.01) {
        ctx.transform(1, 0, zDiff * 0.15, 1, 0, 0);
      }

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
    shapeStabilizerRef.current.reset();
    setFaceShapeResult(null);
    setShowAnalysis(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } },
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

        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          setFaceDetected(true);
          const landmarks = results.multiFaceLandmarks[0];
          const mirroredLandmarks = landmarks.map((l: any) => ({ ...l, x: 1 - l.x }));
          latestLandmarksRef.current = mirroredLandmarks;

          // Continuous face shape analysis (stabilized)
          const rawResult = analyzeFaceShape(mirroredLandmarks);
          const stable = shapeStabilizerRef.current.add(rawResult);
          setFaceShapeResult(stable);

          drawGlasses(ctx, mirroredLandmarks, canvas.width, canvas.height);
        } else {
          setFaceDetected(false);
          latestLandmarksRef.current = null;
        }
      });

      const camera = new Camera(videoRef.current!, {
        onFrame: async () => { await mesh.send({ image: videoRef.current! }); },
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
    setFaceShapeResult(null);
    setShowAnalysis(false);
    smootherRef.current.reset();
    shapeStabilizerRef.current.reset();
    latestLandmarksRef.current = null;

    const canvas = canvasRef.current;
    if (canvas) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleAnalyze = () => {
    if (!faceDetected || !faceShapeResult) {
      toast.error("Please ensure your face is visible to the camera");
      return;
    }
    setAnalyzing(true);
    // Simulate brief analysis delay for UX
    setTimeout(() => {
      setAnalyzing(false);
      setShowAnalysis(true);
    }, 1500);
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
  const recommendation = faceShapeResult ? SHAPE_RECOMMENDATIONS[faceShapeResult.shape] : null;
  const recommendedProducts = recommendation
    ? products.filter(p => recommendation.frames.includes(p.frameShape))
    : [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Virtual Try-On</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Use your camera to try on glasses in real-time with AI-powered face tracking & shape analysis.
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

            {/* Face detection + shape indicator */}
            {cameraActive && (
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-medium transition-all ${
                  faceDetected
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                }`}>
                  <span className={`w-2 h-2 rounded-full ${faceDetected ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
                  {faceDetected ? "Face Detected" : "Looking for face..."}
                </div>
                {faceDetected && faceShapeResult && !showAnalysis && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-medium bg-primary/20 text-primary border border-primary/30">
                    <span>{SHAPE_RECOMMENDATIONS[faceShapeResult.shape].emoji}</span>
                    {faceShapeResult.shape.charAt(0).toUpperCase() + faceShapeResult.shape.slice(1)} Face • {Math.round(faceShapeResult.confidence * 100)}%
                  </div>
                )}
              </div>
            )}

            {/* Analyze face button */}
            {cameraActive && faceDetected && !showAnalysis && (
              <div className="absolute top-4 right-4">
                <Button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  size="sm"
                  className="rounded-xl gradient-bg text-primary-foreground border-0 font-semibold glow gap-2"
                >
                  {analyzing ? (
                    <><RotateCcw className="w-4 h-4 animate-spin" /> Analyzing...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" /> Analyze My Face</>
                  )}
                </Button>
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
                    Enable your camera and our AI will overlay glasses on your face and analyze your face shape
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

          {/* Face Shape Analysis Panel */}
          <AnimatePresence>
            {showAnalysis && faceShapeResult && recommendation && (
              <motion.div
                initial={{ opacity: 0, y: 20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="mb-6 overflow-hidden"
              >
                <div className="rounded-2xl border border-primary/20 bg-card p-6 relative">
                  <button
                    onClick={() => setShowAnalysis(false)}
                    className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">
                      {recommendation.emoji}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-display text-xl font-bold text-foreground">
                          {faceShapeResult.shape.charAt(0).toUpperCase() + faceShapeResult.shape.slice(1)} Face Shape
                        </h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                          {Math.round(faceShapeResult.confidence * 100)}% match
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{recommendation.description}</p>
                    </div>
                  </div>

                  {/* Best frame shapes */}
                  <div className="mb-5">
                    <h4 className="font-display text-sm font-semibold text-foreground mb-3">✅ Best Frame Shapes for You</h4>
                    <div className="flex flex-wrap gap-2">
                      {recommendation.frames.map(shape => (
                        <span
                          key={shape}
                          className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-semibold capitalize"
                        >
                          {shape}
                        </span>
                      ))}
                    </div>
                  </div>

                  {recommendation.avoid.length > 0 && (
                    <div className="mb-5">
                      <h4 className="font-display text-sm font-semibold text-foreground mb-3">⚠️ Shapes to Avoid</h4>
                      <div className="flex flex-wrap gap-2">
                        {recommendation.avoid.map(shape => (
                          <span
                            key={shape}
                            className="px-3 py-1.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20 text-xs font-semibold capitalize"
                          >
                            {shape}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended products */}
                  {recommendedProducts.length > 0 && (
                    <div>
                      <h4 className="font-display text-sm font-semibold text-foreground mb-3">🎯 Recommended Frames for You</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {recommendedProducts.slice(0, 6).map((product, i) => (
                          <button
                            key={product.id}
                            onClick={() => {
                              const idx = products.findIndex(p => p.id === product.id);
                              if (idx >= 0) setSelectedFrame(idx);
                            }}
                            className={`flex flex-col items-center p-3 rounded-xl border transition-all duration-200 ${
                              products[selectedFrame]?.id === product.id
                                ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                                : "border-border bg-card hover:border-primary/40 hover:bg-primary/5"
                            }`}
                          >
                            <img src={product.image} alt={product.name} className="w-16 h-12 object-contain mb-2" />
                            <p className="text-xs font-semibold text-foreground text-center truncate w-full">{product.name}</p>
                            <p className="text-[10px] text-muted-foreground capitalize">{product.frameShape}</p>
                            <p className="text-xs font-bold text-primary mt-1">₹{product.price.toLocaleString()}</p>
                          </button>
                        ))}
                      </div>
                      <div className="text-center mt-4">
                        <Link
                          to={`/products?shape=${recommendation.frames[0]}`}
                          className="text-sm text-primary font-semibold hover:underline"
                        >
                          View all recommended frames →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
              { icon: "🧠", title: "AI Face Shape Analysis", desc: "Detects your face shape and recommends the perfect frames" },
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
