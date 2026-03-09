import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, RotateCcw, ChevronLeft, ChevronRight, Download, Sparkles, X, RefreshCw, ShoppingCart } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Link } from "react-router-dom";

// Shape-based dummy glasses (clean front-view, no arms)
import glassesRectangular from "@/assets/shape-glasses-rectangular.png";
import glassesRound from "@/assets/shape-glasses-round.png";
import glassesCateye from "@/assets/shape-glasses-cateye.png";
import glassesAviator from "@/assets/shape-glasses-aviator.png";
import glassesWayfarer from "@/assets/shape-glasses-wayfarer.png";
import glassesOval from "@/assets/shape-glasses-oval.png";

const FACE_MESH_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/";

type FaceShape = "oval" | "round" | "square" | "heart" | "oblong";

interface FaceShapeResult {
  shape: FaceShape;
  confidence: number;
}

interface GlassesShape {
  id: string;
  shape: string;
  label: string;
  image: string;
}

const glassesShapes: GlassesShape[] = [
  { id: "rectangular", shape: "rectangular", label: "Rectangular", image: glassesRectangular },
  { id: "round", shape: "round", label: "Round", image: glassesRound },
  { id: "cateye", shape: "cat-eye", label: "Cat-Eye", image: glassesCateye },
  { id: "aviator", shape: "aviator", label: "Aviator", image: glassesAviator },
  { id: "wayfarer", shape: "wayfarer", label: "Wayfarer", image: glassesWayfarer },
  { id: "oval", shape: "oval", label: "Oval", image: glassesOval },
];

const SHAPE_RECOMMENDATIONS: Record<FaceShape, { frames: string[]; avoid: string[]; description: string; emoji: string }> = {
  oval: { emoji: "🥚", description: "Lucky you! Oval faces are balanced and suit almost every frame style.", frames: ["rectangular", "wayfarer", "aviator", "cat-eye", "round"], avoid: [] },
  round: { emoji: "🔵", description: "Angular frames add definition and structure to your soft, curved features.", frames: ["rectangular", "wayfarer", "cat-eye"], avoid: ["round"] },
  square: { emoji: "🟥", description: "Rounded and thinner frames soften your strong jawline and angles.", frames: ["round", "oval", "aviator", "cat-eye"], avoid: ["rectangular"] },
  heart: { emoji: "💜", description: "Bottom-heavy or rounded frames balance your wider forehead beautifully.", frames: ["round", "aviator", "wayfarer", "oval"], avoid: ["cat-eye"] },
  oblong: { emoji: "📐", description: "Wider, oversized frames add width and break the length of your face.", frames: ["round", "wayfarer", "aviator", "cat-eye"], avoid: ["oval"] },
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

  const streamRef = useRef<MediaStream | null>(null);
  const faceMeshRef = useRef<any>(null);
  const animFrameRef = useRef<number>(0);
  const faceCheckIntervalRef = useRef<any>(null);

  // Preload all glasses images
  const frameImagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  useEffect(() => {
    glassesShapes.forEach((g, i) => {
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

      const { FaceMesh } = await import("@mediapipe/face_mesh");
      const mesh = new FaceMesh({ locateFile: (file: string) => `${FACE_MESH_CDN}${file}` });
      mesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 });
      faceMeshRef.current = mesh;

      setCameraActive(true);
      setPhase("capture");
      toast.success("Camera ready! Position your face in the oval.");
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
          const nose = results.multiFaceLandmarks[0][1];
          setFaceInPosition(nose.x > 0.3 && nose.x < 0.7 && nose.y > 0.2 && nose.y < 0.75);
        } else {
          setFaceInPosition(false);
        }
      } catch { /* ignore */ }
    }, 400);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !faceMeshRef.current) return;

    for (let i = 3; i > 0; i--) {
      setCountdown(i);
      await new Promise(r => setTimeout(r, 700));
    }
    setCountdown(null);
    setPhase("processing");

    const video = videoRef.current;
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    const tempCtx = tempCanvas.getContext("2d")!;
    tempCtx.translate(tempCanvas.width, 0);
    tempCtx.scale(-1, 1);
    tempCtx.drawImage(video, 0, 0);
    tempCtx.setTransform(1, 0, 0, 1, 0, 0);
    const imageDataUrl = tempCanvas.toDataURL("image/png");
    setCapturedImage(imageDataUrl);

    if (faceCheckIntervalRef.current) clearInterval(faceCheckIntervalRef.current);

    try {
      const results = await new Promise<any>((resolve) => {
        faceMeshRef.current.onResults(resolve);
        faceMeshRef.current.send({ image: video });
      });
      if (results.multiFaceLandmarks?.length > 0) {
        const landmarks = results.multiFaceLandmarks[0];
        const mirrored = landmarks.map((l: any) => ({ ...l, x: 1 - l.x }));
        setFaceLandmarks(mirrored);
        setFaceShapeResult(analyzeFaceShape(mirrored));

        // Auto-select the first recommended shape
        const shape = analyzeFaceShape(mirrored).shape;
        const rec = SHAPE_RECOMMENDATIONS[shape];
        const firstRecIdx = glassesShapes.findIndex(g => rec.frames.includes(g.shape));
        if (firstRecIdx >= 0) setSelectedFrame(firstRecIdx);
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

    stopStream();
    setPhase("tryOn");
    toast.success("Try different frame shapes on your face!");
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
    setPhase("capture");
    setFaceInPosition(false);
    setTimeout(() => startCamera(), 300);
  };

  // Refined glasses overlay drawing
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
      const lm = faceLandmarks;

      // Key landmarks
      const leftEyeInner = lm[133];   // inner corner left eye
      const rightEyeInner = lm[362];  // inner corner right eye
      const leftEyeOuter = lm[33];    // outer corner left eye
      const rightEyeOuter = lm[263];  // outer corner right eye
      const leftTemple = lm[234];     // left face edge
      const rightTemple = lm[454];    // right face edge
      const noseBridge = lm[6];       // top of nose bridge (between eyes)
      const noseBottom = lm[4];       // nose tip

      // Calculate eye centers
      const leftEyeCenterX = ((leftEyeInner.x + leftEyeOuter.x) / 2) * w;
      const leftEyeCenterY = ((leftEyeInner.y + leftEyeOuter.y) / 2) * h;
      const rightEyeCenterX = ((rightEyeInner.x + rightEyeOuter.x) / 2) * w;
      const rightEyeCenterY = ((rightEyeInner.y + rightEyeOuter.y) / 2) * h;

      // Glasses center = midpoint between eye centers
      const centerX = (leftEyeCenterX + rightEyeCenterX) / 2;
      const centerY = (leftEyeCenterY + rightEyeCenterY) / 2;

      // Width: slightly wider than temple-to-temple
      const templeWidth = Math.sqrt(
        Math.pow((rightTemple.x - leftTemple.x) * w, 2) +
        Math.pow((rightTemple.y - leftTemple.y) * h, 2)
      );

      const eyeSpan = Math.sqrt(
        Math.pow((rightEyeOuter.x - leftEyeOuter.x) * w, 2) +
        Math.pow((rightEyeOuter.y - leftEyeOuter.y) * h, 2)
      );

      // Use eye span as primary sizing reference (more stable)
      const glassesWidth = eyeSpan * 1.45;
      // Aspect ratio of the glasses image
      const imgAspect = glassesImg.naturalHeight / glassesImg.naturalWidth;
      const glassesHeight = glassesWidth * imgAspect;

      // Vertical position: align center of glasses with nose bridge level
      const bridgeY = noseBridge.y * h;
      const verticalCenter = bridgeY + glassesHeight * 0.08; // slight downward nudge

      // Rotation based on eye tilt
      const angle = Math.atan2(
        (rightEyeOuter.y - leftEyeOuter.y) * h,
        (rightEyeOuter.x - leftEyeOuter.x) * w
      );

      // 3D perspective from Z-depth
      const leftZ = leftEyeOuter.z || 0;
      const rightZ = rightEyeOuter.z || 0;
      const zDiff = rightZ - leftZ;
      const perspectiveScale = 1 + zDiff * 0.25;

      ctx.save();
      ctx.translate(centerX, verticalCenter);
      ctx.rotate(angle);

      // Mirror horizontally to match selfie camera flip
      ctx.scale(-1, 1);

      if (Math.abs(zDiff) > 0.01) {
        ctx.transform(1, 0, zDiff * 0.12, 1, 0, 0);
      }

      // Subtle shadow for realism
      ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;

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

  // Live camera feed with face guide oval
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

      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      const cx = canvas.width / 2;
      const cy = canvas.height * 0.45;
      const rx = canvas.width * 0.2;
      const ry = canvas.height * 0.36;

      // Dark vignette outside oval
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Oval border with glow when face is aligned
      ctx.save();
      if (faceInPosition) {
        ctx.shadowColor = "rgba(52, 211, 153, 0.6)";
        ctx.shadowBlur = 20;
      }
      ctx.strokeStyle = faceInPosition ? "rgba(52, 211, 153, 0.9)" : "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = faceInPosition ? 3 : 2;
      ctx.setLineDash(faceInPosition ? [] : [10, 8]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Scanning line animation when looking for face
      if (!faceInPosition) {
        const progress = (Date.now() % 2500) / 2500;
        const scanY = cy - ry + progress * ry * 2;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.clip();
        const grad = ctx.createLinearGradient(cx - rx, scanY - 3, cx + rx, scanY + 3);
        grad.addColorStop(0, "rgba(59, 130, 246, 0)");
        grad.addColorStop(0.5, "rgba(59, 130, 246, 0.5)");
        grad.addColorStop(1, "rgba(59, 130, 246, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(cx - rx, scanY - 3, rx * 2, 6);
        ctx.restore();
      }

      // Guide text on canvas
      ctx.save();
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.fillText(
        faceInPosition ? "✓ Perfect! Tap capture" : "Position your face in the oval",
        cx,
        cy + ry + 30
      );
      ctx.restore();

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [phase, cameraActive, faceInPosition]);

  const takeScreenshot = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `tryon-${glassesShapes[selectedFrame].label}-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("Screenshot saved!");
  };

  useEffect(() => {
    return () => { stopStream(); cancelAnimationFrame(animFrameRef.current); };
  }, []);

  const currentShape = glassesShapes[selectedFrame];
  const recommendation = faceShapeResult ? SHAPE_RECOMMENDATIONS[faceShapeResult.shape] : null;
  const isRecommended = recommendation ? recommendation.frames.includes(currentShape.shape) : false;
  const isAvoided = recommendation ? recommendation.avoid.includes(currentShape.shape) : false;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Virtual Try-On</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            {phase === "capture" && "Position your face in the oval and capture a photo"}
            {phase === "processing" && "Analyzing your face shape..."}
            {phase === "tryOn" && "See which frame shapes suit your face best"}
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Main viewport */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative glass-card rounded-3xl overflow-hidden aspect-video mb-6"
          >
            <video ref={videoRef} className="hidden" playsInline muted />

            {/* CAPTURE PHASE */}
            {phase === "capture" && (
              <>
                <canvas ref={canvasRef} className={`w-full h-full object-cover ${!cameraActive ? "hidden" : ""}`} />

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

                {/* Status badge */}
                {cameraActive && (
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md text-sm font-medium transition-all ${
                      faceInPosition
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-white/10 text-white border border-white/20"
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${faceInPosition ? "bg-emerald-400 animate-pulse" : "bg-white/60"}`} />
                      {faceInPosition ? "Ready to capture!" : "Align your face"}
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
                          ? "bg-white shadow-lg shadow-white/30"
                          : "bg-white/30 cursor-not-allowed"
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-full border-4 ${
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
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-primary/30 animate-pulse" />
                      </div>
                      <p className="font-display font-semibold text-foreground text-lg mb-2">Find Your Perfect Frame Shape</p>
                      <p className="text-muted-foreground text-sm mb-6 max-w-sm">
                        Take a photo and our AI will analyze your face shape and show you which glasses suit you best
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
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                  <div className="w-20 h-20 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <Sparkles className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <p className="font-display font-semibold text-foreground text-lg">Analyzing your face...</p>
                  <p className="text-muted-foreground text-sm mt-1">Detecting face shape & landmarks</p>
                </motion.div>
              </div>
            )}

            {/* TRY-ON PHASE */}
            {phase === "tryOn" && (
              <>
                <canvas ref={overlayCanvasRef} className="w-full h-full object-contain" />

                {/* Recommendation badge */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {isRecommended && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      ✅ Recommended for your face
                    </span>
                  )}
                  {isAvoided && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      ⚠️ Not ideal for your face shape
                    </span>
                  )}
                  {!isRecommended && !isAvoided && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-semibold bg-white/10 text-white border border-white/20">
                      Try this shape
                    </span>
                  )}
                </div>

                {/* Shape label + actions */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <div className="bg-background/80 backdrop-blur-md rounded-xl px-4 py-2.5 border border-border">
                    <p className="text-sm font-display font-semibold text-foreground">{currentShape.label}</p>
                    <p className="text-xs text-muted-foreground">Frame Shape</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={takeScreenshot} variant="outline" size="sm" className="rounded-xl bg-background/80 backdrop-blur-md border-border text-foreground hover:bg-accent h-10">
                      <Download className="w-4 h-4 mr-1" /> Download
                    </Button>
                    <Button onClick={retake} variant="outline" size="sm" className="rounded-xl bg-background/80 backdrop-blur-md border-border text-foreground hover:bg-accent h-10">
                      <RefreshCw className="w-4 h-4 mr-1" /> Retake
                    </Button>
                  </div>
                </div>
              </>
            )}
          </motion.div>

          {/* Face Shape Analysis */}
          <AnimatePresence>
            {phase === "tryOn" && faceShapeResult && recommendation && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <div className="rounded-2xl border border-primary/20 bg-card p-5">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">
                      {recommendation.emoji}
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-foreground">
                        Your face shape: {faceShapeResult.shape.charAt(0).toUpperCase() + faceShapeResult.shape.slice(1)}
                        <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                          {Math.round(faceShapeResult.confidence * 100)}% match
                        </span>
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">{recommendation.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-semibold text-foreground">Best shapes:</span>
                    {recommendation.frames.map(shape => (
                      <span key={shape} className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-semibold capitalize">
                        {shape}
                      </span>
                    ))}
                    {recommendation.avoid.length > 0 && (
                      <>
                        <span className="text-xs font-semibold text-foreground ml-2">Avoid:</span>
                        {recommendation.avoid.map(shape => (
                          <span key={shape} className="px-2.5 py-1 rounded-full bg-destructive/10 text-destructive border border-destructive/20 text-xs font-semibold capitalize">
                            {shape}
                          </span>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Frame shape selector */}
          {phase === "tryOn" && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <p className="text-center text-sm font-medium text-muted-foreground mb-3">
                Tap a frame shape to see how it looks on you
              </p>

              <div className="flex gap-3 overflow-x-auto pb-3 justify-center">
                {glassesShapes.map((glasses, i) => {
                  const isRec = recommendation?.frames.includes(glasses.shape);
                  const isAvoid = recommendation?.avoid.includes(glasses.shape);
                  return (
                    <button
                      key={glasses.id}
                      onClick={() => setSelectedFrame(i)}
                      className={`shrink-0 w-28 rounded-xl p-3 transition-all duration-300 flex flex-col items-center justify-center gap-1 relative ${
                        selectedFrame === i
                          ? "ring-2 ring-primary ring-offset-2 ring-offset-background glass-card scale-105"
                          : "glass-card opacity-60 hover:opacity-100"
                      }`}
                    >
                      {isRec && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-[8px] text-white flex items-center justify-center font-bold">✓</span>
                      )}
                      {isAvoid && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 text-[8px] text-white flex items-center justify-center font-bold">!</span>
                      )}
                      <img src={glasses.image} alt={glasses.label} className="w-20 h-12 object-contain" loading="lazy" />
                      <p className="text-[10px] text-foreground/70 font-medium">{glasses.label}</p>
                    </button>
                  );
                })}
              </div>

              {/* Shop CTA */}
              <div className="text-center mt-6">
                <Link to={`/products?shape=${currentShape.shape}`}>
                  <Button className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                    <ShoppingCart className="w-4 h-4 mr-2" /> Shop {currentShape.label} Frames
                  </Button>
                </Link>
              </div>
            </motion.div>
          )}

          {/* Feature cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
            {[
              { icon: "📸", title: "Capture & Analyze", desc: "Take a photo and get AI face shape analysis instantly" },
              { icon: "🧠", title: "Shape Recommendations", desc: "Find out which frame shapes flatter your face the most" },
              { icon: "👓", title: "Try On Shapes", desc: "See different frame shapes placed on your actual face" },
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
