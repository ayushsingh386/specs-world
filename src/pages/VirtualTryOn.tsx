import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, RotateCcw, ChevronLeft, ChevronRight, Download, Sparkles, X, RefreshCw, ShoppingCart } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link } from "react-router-dom";

// Open front-view glasses imports
import glassesOpen1 from "@/assets/glasses-open-1.png";
import glassesOpen2 from "@/assets/glasses-open-2.png";
import glassesOpen3 from "@/assets/glasses-open-3.png";
import glassesOpen4 from "@/assets/glasses-open-4.png";
import glassesOpen5 from "@/assets/glasses-open-5.png";
import glassesOpen6 from "@/assets/glasses-open-6.png";

const FACE_MESH_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/";

type FaceShape = "oval" | "round" | "square" | "heart" | "oblong";

interface FaceShapeResult {
  shape: FaceShape;
  confidence: number;
}

interface GlassesOption {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  image: string;
  frameShape: string;
}

const glassesOptions: GlassesOption[] = [
  { id: "1", name: "Urban Edge Rectangle", brand: "VisionX", price: 1499, originalPrice: 2999, image: glassesOpen1, frameShape: "rectangular" },
  { id: "2", name: "Noir Luxe Cat-Eye", brand: "OptiCraft", price: 2499, originalPrice: 4999, image: glassesOpen2, frameShape: "cat-eye" },
  { id: "3", name: "Heritage Round Gold", brand: "ClassicVue", price: 1999, originalPrice: 3499, image: glassesOpen3, frameShape: "round" },
  { id: "4", name: "Feline Grace Cat-Eye", brand: "LuxFrame", price: 1799, originalPrice: 3299, image: glassesOpen4, frameShape: "cat-eye" },
  { id: "5", name: "SportX Mirror Blue", brand: "ActiveVision", price: 2199, originalPrice: 3999, image: glassesOpen5, frameShape: "wayfarer" },
  { id: "6", name: "Crystal Clear Frame", brand: "PureOptic", price: 999, originalPrice: 1999, image: glassesOpen6, frameShape: "wayfarer" },
];

const SHAPE_RECOMMENDATIONS: Record<FaceShape, { frames: string[]; avoid: string[]; description: string; emoji: string }> = {
  oval: { emoji: "🥚", description: "Balanced face — almost every frame style suits you!", frames: ["rectangular", "wayfarer", "aviator", "cat-eye", "round"], avoid: [] },
  round: { emoji: "🔵", description: "Angular frames add definition to your soft features.", frames: ["rectangular", "wayfarer", "cat-eye"], avoid: ["round"] },
  square: { emoji: "🟥", description: "Rounded frames soften your strong jawline.", frames: ["round", "oval", "aviator", "cat-eye"], avoid: ["rectangular"] },
  heart: { emoji: "💜", description: "Bottom-heavy frames balance your wider forehead.", frames: ["round", "aviator", "wayfarer", "oval"], avoid: ["cat-eye"] },
  oblong: { emoji: "📐", description: "Wider frames add width and break the length.", frames: ["round", "wayfarer", "aviator", "cat-eye"], avoid: ["oval"] },
};

function analyzeFaceShape(landmarks: any[]): FaceShapeResult {
  const forehead = landmarks[10];
  const chin = landmarks[152];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const leftJaw = landmarks[172];
  const rightJaw = landmarks[397];
  const leftForehead = landmarks[70];
  const rightForehead = landmarks[300];

  const faceHeight = Math.sqrt(Math.pow(chin.x - forehead.x, 2) + Math.pow(chin.y - forehead.y, 2));
  const faceWidth = Math.sqrt(Math.pow(rightCheek.x - leftCheek.x, 2) + Math.pow(rightCheek.y - leftCheek.y, 2));
  const jawWidth = Math.sqrt(Math.pow(rightJaw.x - leftJaw.x, 2) + Math.pow(rightJaw.y - leftJaw.y, 2));
  const foreheadWidth = Math.sqrt(Math.pow(rightForehead.x - leftForehead.x, 2) + Math.pow(rightForehead.y - leftForehead.y, 2));

  const faceRatio = faceHeight / faceWidth;
  const jawRatio = jawWidth / faceWidth;
  const foreheadRatio = foreheadWidth / faceWidth;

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

  return { shape, confidence };
}

type Phase = "capture" | "processing" | "tryOn";

const VirtualTryOn = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<Phase>("capture");
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [faceInPosition, setFaceInPosition] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [selectedFrame, setSelectedFrame] = useState(0);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [faceLandmarks, setFaceLandmarks] = useState<any[] | null>(null);
  const [faceShapeResult, setFaceShapeResult] = useState<FaceShapeResult | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const faceMeshRef = useRef<any>(null);
  const animFrameRef = useRef<number>(0);
  const faceCheckIntervalRef = useRef<any>(null);

  // Preload glasses images
  const frameImagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  useEffect(() => {
    glassesOptions.forEach((g, i) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = g.image;
      frameImagesRef.current.set(i, img);
    });
  }, []);

  const startCamera = async () => {
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Load FaceMesh for face position detection
      const { FaceMesh } = await import("@mediapipe/face_mesh");
      const mesh = new FaceMesh({ locateFile: (file: string) => `${FACE_MESH_CDN}${file}` });
      mesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 });
      faceMeshRef.current = mesh;

      setCameraActive(true);
      setPhase("capture");
      toast.success("Camera ready! Position your face in the circle.");

      // Start face position checking
      startFaceCheck();
    } catch {
      toast.error("Could not access camera. Please allow camera permissions.");
    } finally {
      setLoading(false);
    }
  };

  const startFaceCheck = () => {
    if (faceCheckIntervalRef.current) clearInterval(faceCheckIntervalRef.current);
    faceCheckIntervalRef.current = setInterval(async () => {
      if (!faceMeshRef.current || !videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const results = await new Promise<any>((resolve) => {
          faceMeshRef.current.onResults(resolve);
          faceMeshRef.current.send({ image: videoRef.current! });
        });
        if (results.multiFaceLandmarks?.length > 0) {
          const landmarks = results.multiFaceLandmarks[0];
          // Check if face is roughly centered
          const noseTip = landmarks[1];
          const isCentered = noseTip.x > 0.3 && noseTip.x < 0.7 && noseTip.y > 0.25 && noseTip.y < 0.75;
          setFaceInPosition(isCentered);
        } else {
          setFaceInPosition(false);
        }
      } catch {
        // Ignore errors during face check
      }
    }, 500);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !faceMeshRef.current) return;

    // 3-2-1 countdown
    for (let i = 3; i > 0; i--) {
      setCountdown(i);
      await new Promise(r => setTimeout(r, 800));
    }
    setCountdown(null);
    setPhase("processing");

    // Capture the frame
    const video = videoRef.current;
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    const tempCtx = tempCanvas.getContext("2d")!;
    // Mirror the image
    tempCtx.translate(tempCanvas.width, 0);
    tempCtx.scale(-1, 1);
    tempCtx.drawImage(video, 0, 0);
    tempCtx.setTransform(1, 0, 0, 1, 0, 0);

    const imageDataUrl = tempCanvas.toDataURL("image/png");
    setCapturedImage(imageDataUrl);

    // Stop face check interval
    if (faceCheckIntervalRef.current) clearInterval(faceCheckIntervalRef.current);

    // Run face detection on the captured image
    try {
      const results = await new Promise<any>((resolve) => {
        faceMeshRef.current.onResults(resolve);
        faceMeshRef.current.send({ image: video });
      });

      if (results.multiFaceLandmarks?.length > 0) {
        const landmarks = results.multiFaceLandmarks[0];
        const mirrored = landmarks.map((l: any) => ({ ...l, x: 1 - l.x }));
        setFaceLandmarks(mirrored);

        const shapeResult = analyzeFaceShape(mirrored);
        setFaceShapeResult(shapeResult);
      } else {
        toast.error("Could not detect face. Please try again.");
        retake();
        return;
      }
    } catch {
      toast.error("Face analysis failed. Please try again.");
      retake();
      return;
    }

    // Stop camera stream
    stopStream();
    setPhase("tryOn");
    toast.success("Photo captured! Try different frames on your face.");
  };

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    if (faceCheckIntervalRef.current) clearInterval(faceCheckIntervalRef.current);
    setCameraActive(false);
  };

  const retake = () => {
    stopStream();
    setCapturedImage(null);
    setFaceLandmarks(null);
    setFaceShapeResult(null);
    setShowAnalysis(false);
    setPhase("capture");
    setFaceInPosition(false);
    // Restart camera
    setTimeout(() => startCamera(), 300);
  };

  // Draw glasses on captured image
  const drawOverlay = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas || !capturedImage || !faceLandmarks) return;

    const ctx = canvas.getContext("2d")!;
    const bgImg = new Image();
    bgImg.crossOrigin = "anonymous";
    bgImg.onload = () => {
      canvas.width = bgImg.width;
      canvas.height = bgImg.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bgImg, 0, 0);

      const glassesImg = frameImagesRef.current.get(selectedFrame);
      if (!glassesImg || !glassesImg.complete) return;

      const w = canvas.width;
      const h = canvas.height;
      const landmarks = faceLandmarks;

      const leftTemple = landmarks[234];
      const rightTemple = landmarks[454];
      const leftEyeOuter = landmarks[33];
      const rightEyeOuter = landmarks[263];
      const noseBridge = landmarks[6];

      const eyeDistance = Math.sqrt(
        Math.pow((rightEyeOuter.x - leftEyeOuter.x) * w, 2) +
        Math.pow((rightEyeOuter.y - leftEyeOuter.y) * h, 2)
      );

      const faceWidth = Math.sqrt(
        Math.pow((rightTemple.x - leftTemple.x) * w, 2) +
        Math.pow((rightTemple.y - leftTemple.y) * h, 2)
      );

      const glassesWidth = Math.min(eyeDistance * 1.65, faceWidth * 0.95);
      const glassesHeight = glassesWidth * 0.45;

      const centerX = ((leftEyeOuter.x + rightEyeOuter.x) / 2) * w;
      const centerY = noseBridge.y * h + glassesHeight * 0.05;

      const angle = Math.atan2(
        (rightEyeOuter.y - leftEyeOuter.y) * h,
        (rightEyeOuter.x - leftEyeOuter.x) * w
      );

      const leftZ = leftEyeOuter.z || 0;
      const rightZ = rightEyeOuter.z || 0;
      const zDiff = rightZ - leftZ;
      const perspectiveScale = 1 + zDiff * 0.3;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);
      if (Math.abs(zDiff) > 0.01) ctx.transform(1, 0, zDiff * 0.15, 1, 0, 0);

      ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
      ctx.shadowBlur = 15;
      ctx.shadowOffsetY = 8;

      ctx.drawImage(
        glassesImg,
        (-glassesWidth / 2) * perspectiveScale,
        -glassesHeight / 2,
        glassesWidth * perspectiveScale,
        glassesHeight
      );
      ctx.restore();
    };
    bgImg.src = capturedImage;
  }, [capturedImage, faceLandmarks, selectedFrame]);

  useEffect(() => {
    if (phase === "tryOn") drawOverlay();
  }, [phase, drawOverlay]);

  // Draw live camera feed with face guide
  useEffect(() => {
    if (phase !== "capture" || !cameraActive) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const draw = () => {
      if (!cameraActive || phase !== "capture") return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      // Mirror video
      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // Dark overlay outside the oval
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const rx = canvas.width * 0.22;
      const ry = canvas.height * 0.38;

      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Clear the oval area
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Oval border
      ctx.save();
      ctx.strokeStyle = faceInPosition
        ? "rgba(52, 211, 153, 0.8)"  // green when face in position
        : "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 3;
      ctx.setLineDash(faceInPosition ? [] : [12, 8]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Animated scanning line
      if (!faceInPosition) {
        const scanY = cy - ry + ((Date.now() % 2000) / 2000) * ry * 2;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.clip();
        const grad = ctx.createLinearGradient(cx - rx, scanY - 2, cx + rx, scanY + 2);
        grad.addColorStop(0, "rgba(59, 130, 246, 0)");
        grad.addColorStop(0.5, "rgba(59, 130, 246, 0.4)");
        grad.addColorStop(1, "rgba(59, 130, 246, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(cx - rx, scanY - 2, rx * 2, 4);
        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [phase, cameraActive, faceInPosition]);

  const takeScreenshot = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `tryon-${glassesOptions[selectedFrame].name}-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("Screenshot saved!");
  };

  useEffect(() => {
    return () => { stopStream(); cancelAnimationFrame(animFrameRef.current); };
  }, []);

  const nextFrame = () => setSelectedFrame(p => (p + 1) % glassesOptions.length);
  const prevFrame = () => setSelectedFrame(p => (p - 1 + glassesOptions.length) % glassesOptions.length);

  const currentGlasses = glassesOptions[selectedFrame];
  const recommendation = faceShapeResult ? SHAPE_RECOMMENDATIONS[faceShapeResult.shape] : null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Virtual Try-On</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            {phase === "capture" && "Position your face in the circle and capture a photo to try on frames"}
            {phase === "processing" && "Analyzing your face..."}
            {phase === "tryOn" && "Swipe through frames to find your perfect match"}
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Main viewport */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative glass-card rounded-3xl overflow-hidden aspect-video mb-6"
          >
            {/* Hidden video for camera */}
            <video ref={videoRef} className="hidden" playsInline muted />

            {/* CAPTURE PHASE - live camera with face guide */}
            {phase === "capture" && (
              <>
                <canvas ref={canvasRef} className={`w-full h-full object-cover ${!cameraActive ? "hidden" : ""}`} />

                {/* Countdown overlay */}
                <AnimatePresence>
                  {countdown !== null && (
                    <motion.div
                      key={countdown}
                      initial={{ scale: 2, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      className="absolute inset-0 flex items-center justify-center z-20"
                    >
                      <span className="text-8xl font-display font-bold text-white drop-shadow-2xl">{countdown}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Face position status */}
                {cameraActive && (
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md text-sm font-medium transition-all ${
                      faceInPosition
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-white/10 text-white border border-white/20"
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${faceInPosition ? "bg-emerald-400 animate-pulse" : "bg-white/60"}`} />
                      {faceInPosition ? "Face in position — Ready!" : "Align your face in the circle"}
                    </div>
                  </div>
                )}

                {/* Capture button */}
                {cameraActive && countdown === null && (
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={capturePhoto}
                      disabled={!faceInPosition}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                        faceInPosition
                          ? "bg-white shadow-lg shadow-white/30 hover:shadow-white/50"
                          : "bg-white/30 cursor-not-allowed"
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-full border-4 transition-colors ${
                        faceInPosition ? "border-primary bg-white" : "border-white/40 bg-white/20"
                      }`} />
                    </motion.button>
                  </div>
                )}

                {/* Start camera placeholder */}
                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-primary/30 blur-[100px]" />
                      <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-secondary/30 blur-[100px]" />
                    </div>
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10 text-center">
                      <div className="w-24 h-24 rounded-full glass-card flex items-center justify-center mx-auto mb-6 relative">
                        <Camera className="w-10 h-10 text-foreground/50" />
                        {/* Oval guide preview */}
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-primary/30 animate-pulse" />
                      </div>
                      <p className="font-display font-semibold text-foreground text-lg mb-2">Capture Your Look</p>
                      <p className="text-muted-foreground text-sm mb-6 max-w-sm">
                        Take a photo and try on glasses from our store — just like Lenskart's Try 3D!
                      </p>
                      <Button onClick={startCamera} disabled={loading} className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                        {loading ? (
                          <><RotateCcw className="w-4 h-4 mr-2 animate-spin" /> Loading Camera...</>
                        ) : (
                          <><Camera className="w-4 h-4 mr-2" /> Start Camera</>
                        )}
                      </Button>
                    </motion.div>
                  </div>
                )}
              </>
            )}

            {/* PROCESSING PHASE */}
            {phase === "processing" && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-md">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <div className="w-20 h-20 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <Sparkles className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <p className="font-display font-semibold text-foreground text-lg">Analyzing your face...</p>
                  <p className="text-muted-foreground text-sm mt-1">Detecting landmarks & face shape</p>
                </motion.div>
              </div>
            )}

            {/* TRY-ON PHASE - captured image with glasses overlay */}
            {phase === "tryOn" && (
              <>
                <canvas ref={overlayCanvasRef} className="w-full h-full object-contain" />

                {/* Current glasses info */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <div className="glass-card rounded-xl px-4 py-2 backdrop-blur-md">
                    <p className="text-xs text-primary-foreground/60 font-medium">{currentGlasses.brand}</p>
                    <p className="text-sm font-display font-semibold text-primary-foreground">{currentGlasses.name}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-primary-foreground">₹{currentGlasses.price.toLocaleString()}</p>
                      <p className="text-[10px] text-primary-foreground/40 line-through">₹{currentGlasses.originalPrice.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={takeScreenshot} variant="outline" size="sm" className="rounded-xl glass-card border-border text-primary-foreground hover:bg-primary/20 h-10">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button onClick={retake} variant="outline" size="sm" className="rounded-xl glass-card border-border text-primary-foreground hover:bg-primary/20 h-10">
                      <RefreshCw className="w-4 h-4 mr-1" /> Retake
                    </Button>
                  </div>
                </div>

                {/* Face shape badge */}
                {faceShapeResult && (
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <button
                      onClick={() => setShowAnalysis(!showAnalysis)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-medium bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors"
                    >
                      <span>{SHAPE_RECOMMENDATIONS[faceShapeResult.shape].emoji}</span>
                      {faceShapeResult.shape.charAt(0).toUpperCase() + faceShapeResult.shape.slice(1)} Face
                      • {Math.round(faceShapeResult.confidence * 100)}%
                    </button>
                  </div>
                )}
              </>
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
                  <button onClick={() => setShowAnalysis(false)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">
                      {recommendation.emoji}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-foreground">
                        {faceShapeResult.shape.charAt(0).toUpperCase() + faceShapeResult.shape.slice(1)} Face Shape
                      </h3>
                      <p className="text-sm text-muted-foreground">{recommendation.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-semibold text-foreground mr-1">Best frames:</span>
                    {recommendation.frames.map(shape => (
                      <span key={shape} className="px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-semibold capitalize">
                        {shape}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Frame selector - shown in try-on phase */}
          {phase === "tryOn" && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="flex items-center gap-4 justify-center mb-4">
                <button onClick={prevFrame} className="p-2 rounded-xl glass-card text-foreground/70 hover:text-foreground transition-colors">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <p className="text-sm text-muted-foreground font-medium">{selectedFrame + 1} / {glassesOptions.length}</p>
                <button onClick={nextFrame} className="p-2 rounded-xl glass-card text-foreground/70 hover:text-foreground transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2 justify-center">
                {glassesOptions.map((glasses, i) => (
                  <button
                    key={glasses.id}
                    onClick={() => setSelectedFrame(i)}
                    className={`shrink-0 w-24 h-20 rounded-xl p-2 transition-all duration-300 flex flex-col items-center justify-center ${
                      selectedFrame === i
                        ? "ring-2 ring-primary ring-offset-2 ring-offset-background glass-card scale-105"
                        : "glass-card opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={glasses.image} alt={glasses.name} className="w-16 h-10 object-contain mb-1" loading="lazy" />
                    <p className="text-[9px] text-foreground/70 truncate w-full text-center">{glasses.name}</p>
                  </button>
                ))}
              </div>

              {/* Buy button */}
              <div className="text-center mt-6">
                <Link to={`/products`}>
                  <Button className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                    <ShoppingCart className="w-4 h-4 mr-2" /> Shop This Frame — ₹{currentGlasses.price.toLocaleString()}
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}

          {/* Features section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
            {[
              { icon: "📸", title: "Capture & Try", desc: "Take a photo and see glasses on your face instantly" },
              { icon: "🧠", title: "AI Face Analysis", desc: "Detects your face shape and recommends perfect frames" },
              { icon: "🔄", title: "Browse & Compare", desc: "Switch between frames on your captured photo" },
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
