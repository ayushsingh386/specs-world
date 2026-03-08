import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye, Monitor, ArrowRight, ArrowLeft, CheckCircle2, Video, Clock,
  Shield, AlertTriangle, RotateCcw
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

// Vision quiz questions
const quizQuestions = [
  {
    id: 1,
    question: "How would you rate your overall vision?",
    options: [
      { label: "Excellent – I see clearly at all distances", value: "excellent" },
      { label: "Good – Minor issues occasionally", value: "good" },
      { label: "Fair – I struggle at certain distances", value: "fair" },
      { label: "Poor – Significant difficulty seeing", value: "poor" },
    ],
  },
  {
    id: 2,
    question: "Do you experience frequent headaches?",
    options: [
      { label: "Never", value: "never" },
      { label: "Occasionally after long screen time", value: "occasionally" },
      { label: "Often – at least a few times a week", value: "often" },
      { label: "Daily headaches", value: "daily" },
    ],
  },
  {
    id: 3,
    question: "Do you have difficulty reading text on your phone or books?",
    options: [
      { label: "No difficulty at all", value: "none" },
      { label: "I hold my phone a bit farther away", value: "mild" },
      { label: "I need to squint or zoom in", value: "moderate" },
      { label: "Very difficult to read small text", value: "severe" },
    ],
  },
  {
    id: 4,
    question: "How many hours do you spend on screens daily?",
    options: [
      { label: "Less than 2 hours", value: "low" },
      { label: "2–5 hours", value: "moderate" },
      { label: "5–8 hours", value: "high" },
      { label: "More than 8 hours", value: "very-high" },
    ],
  },
  {
    id: 5,
    question: "Do you experience eye strain or dry eyes?",
    options: [
      { label: "Never", value: "never" },
      { label: "Sometimes after long work sessions", value: "sometimes" },
      { label: "Frequently throughout the day", value: "frequent" },
      { label: "Constantly – my eyes always feel tired", value: "constant" },
    ],
  },
  {
    id: 6,
    question: "Do you have trouble seeing at night or while driving?",
    options: [
      { label: "No trouble", value: "none" },
      { label: "Slight difficulty with glare", value: "slight" },
      { label: "Difficulty reading road signs at night", value: "moderate" },
      { label: "Significant night vision problems", value: "severe" },
    ],
  },
];

type RiskLevel = "low" | "moderate" | "high";

function calculateRisk(answers: Record<number, string>): { level: RiskLevel; score: number; recommendations: string[] } {
  const riskScores: Record<string, number> = {
    excellent: 0, good: 1, fair: 2, poor: 3,
    never: 0, occasionally: 1, often: 2, daily: 3,
    none: 0, mild: 1, "moderate-q": 2, severe: 3,
    low: 0, moderate: 1, high: 2, "very-high": 3,
    sometimes: 1, frequent: 2, constant: 3,
    slight: 1,
  };

  let total = 0;
  Object.values(answers).forEach((a) => {
    total += riskScores[a] || 0;
  });

  const maxScore = quizQuestions.length * 3;
  const pct = total / maxScore;

  const recommendations: string[] = [];
  if (answers[4] === "high" || answers[4] === "very-high") recommendations.push("Consider blue light blocking glasses for screen protection");
  if (answers[5] === "frequent" || answers[5] === "constant") recommendations.push("Follow the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds");
  if (answers[2] === "often" || answers[2] === "daily") recommendations.push("Frequent headaches may indicate uncorrected refractive errors");
  if (answers[6] === "moderate" || answers[6] === "severe") recommendations.push("Night vision issues may indicate astigmatism or early cataract");
  if (answers[3] === "moderate" || answers[3] === "severe") recommendations.push("Difficulty reading may indicate presbyopia — consider progressive lenses");

  if (recommendations.length === 0) recommendations.push("Your vision appears healthy! Regular annual checkups are still recommended.");

  if (pct <= 0.3) return { level: "low", score: total, recommendations };
  if (pct <= 0.6) return { level: "moderate", score: total, recommendations };
  return { level: "high", score: total, recommendations };
}

const timeSlots = ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"];

export default function OnlineEyeTest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<"intro" | "quiz" | "result" | "consult">("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<ReturnType<typeof calculateRisk> | null>(null);
  const [consultForm, setConsultForm] = useState({ name: "", phone: "", slot: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleAnswer = (qId: number, value: string) => {
    const newAnswers = { ...answers, [qId]: value };
    setAnswers(newAnswers);

    if (currentQ < quizQuestions.length - 1) {
      setTimeout(() => setCurrentQ((c) => c + 1), 300);
    } else {
      // All questions answered
      setTimeout(() => {
        const r = calculateRisk(newAnswers);
        setResult(r);
        setStep("result");
      }, 500);
    }
  };

  const handleConsultSubmit = () => {
    if (!consultForm.name.trim() || !consultForm.phone.trim() || !consultForm.slot) {
      toast.error("Please fill all fields");
      return;
    }
    setSubmitted(true);
    toast.success("Consultation booked! Our doctor will call you.");
  };

  const resetQuiz = () => {
    setStep("intro");
    setCurrentQ(0);
    setAnswers({});
    setResult(null);
    setSubmitted(false);
    setConsultForm({ name: "", phone: "", slot: "" });
  };

  const riskColors: Record<RiskLevel, { bg: string; text: string; border: string; label: string }> = {
    low: { bg: "bg-emerald-500/10", text: "text-emerald-600", border: "border-emerald-500/20", label: "Low Risk – Vision Looks Good!" },
    moderate: { bg: "bg-amber-500/10", text: "text-amber-600", border: "border-amber-500/20", label: "Moderate Risk – Checkup Recommended" },
    high: { bg: "bg-destructive/10", text: "text-destructive", border: "border-destructive/20", label: "High Risk – Consultation Advised" },
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <AnimatePresence mode="wait">
            {/* INTRO */}
            {step === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <Monitor className="w-9 h-9 text-primary" />
                </div>
                <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-3">
                  Online Eye Health <span className="gradient-text">Assessment</span>
                </h1>
                <p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto">
                  Take a quick 6-question vision quiz to assess your eye health. Based on your results, you can book a free video consultation with our certified ophthalmologist.
                </p>

                <div className="grid sm:grid-cols-3 gap-4 mb-10">
                  {[
                    { icon: Eye, title: "Vision Quiz", desc: "6 quick questions about your eye health" },
                    { icon: Shield, title: "AI Risk Assessment", desc: "Personalized risk analysis & recommendations" },
                    { icon: Video, title: "Doctor Consult", desc: "Free video call with a certified doctor" },
                  ].map((f) => (
                    <div key={f.title} className="p-4 rounded-xl border border-border bg-card text-center">
                      <f.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                      <p className="font-semibold text-sm text-foreground mb-1">{f.title}</p>
                      <p className="text-xs text-muted-foreground">{f.desc}</p>
                    </div>
                  ))}
                </div>

                <Button onClick={() => setStep("quiz")} className="gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12 text-base">
                  Start Eye Test <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

                <p className="text-xs text-muted-foreground mt-4">
                  <AlertTriangle className="w-3 h-3 inline mr-1" />
                  This is a preliminary screening tool, not a medical diagnosis.
                </p>
              </motion.div>
            )}

            {/* QUIZ */}
            {step === "quiz" && (
              <motion.div key="quiz" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                {/* Progress */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      Question {currentQ + 1} of {quizQuestions.length}
                    </p>
                    <p className="text-sm font-semibold text-primary">
                      {Math.round(((currentQ + 1) / quizQuestions.length) * 100)}%
                    </p>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentQ + 1) / quizQuestions.length) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQ}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.25 }}
                  >
                    <h2 className="font-display text-xl lg:text-2xl font-bold text-foreground mb-6">
                      {quizQuestions[currentQ].question}
                    </h2>

                    <div className="space-y-3">
                      {quizQuestions[currentQ].options.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => handleAnswer(quizQuestions[currentQ].id, opt.value)}
                          className={cn(
                            "w-full text-left p-4 rounded-xl border transition-all duration-200",
                            answers[quizQuestions[currentQ].id] === opt.value
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-border bg-card hover:border-primary/40 hover:bg-primary/5"
                          )}
                        >
                          <p className="font-medium text-sm text-foreground">{opt.label}</p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Back button */}
                <div className="mt-6">
                  <Button
                    variant="outline"
                    disabled={currentQ === 0}
                    onClick={() => setCurrentQ((c) => Math.max(0, c - 1))}
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" /> Previous
                  </Button>
                </div>
              </motion.div>
            )}

            {/* RESULT */}
            {step === "result" && result && (
              <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="text-center mb-8">
                  <div className={cn("w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4", riskColors[result.level].bg)}>
                    {result.level === "low" ? (
                      <CheckCircle2 className={cn("w-9 h-9", riskColors[result.level].text)} />
                    ) : result.level === "moderate" ? (
                      <Eye className={cn("w-9 h-9", riskColors[result.level].text)} />
                    ) : (
                      <AlertTriangle className={cn("w-9 h-9", riskColors[result.level].text)} />
                    )}
                  </div>
                  <h2 className="font-display text-2xl lg:text-3xl font-bold text-foreground mb-2">
                    Your Eye Health Report
                  </h2>
                  <div className={cn("inline-block px-4 py-1.5 rounded-full text-sm font-semibold", riskColors[result.level].bg, riskColors[result.level].text, riskColors[result.level].border, "border")}>
                    {riskColors[result.level].label}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-card border border-border rounded-2xl p-6 mb-6">
                  <h3 className="font-display font-semibold text-foreground mb-4">Personalized Recommendations</h3>
                  <div className="space-y-3">
                    {result.recommendations.map((rec, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    onClick={() => setStep("consult")}
                    className="gradient-bg text-primary-foreground border-0 font-semibold glow gap-2"
                  >
                    <Video className="w-4 h-4" /> Book Free Doctor Consultation
                  </Button>
                  <Button variant="outline" onClick={resetQuiz} className="gap-2">
                    <RotateCcw className="w-4 h-4" /> Retake Test
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  <AlertTriangle className="w-3 h-3 inline mr-1" />
                  This assessment is for informational purposes only. For medical advice, consult with our doctor.
                </p>
              </motion.div>
            )}

            {/* DOCTOR CONSULTATION BOOKING */}
            {step === "consult" && !submitted && (
              <motion.div key="consult" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Video className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-foreground mb-2">Book Doctor Consultation</h2>
                  <p className="text-muted-foreground">Our certified ophthalmologist will review your results and provide professional advice via video call.</p>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6 max-w-md mx-auto space-y-5">
                  <div>
                    <Label htmlFor="cname">Full Name *</Label>
                    <Input
                      id="cname"
                      value={consultForm.name}
                      onChange={(e) => setConsultForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Your name"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cphone">Phone Number *</Label>
                    <Input
                      id="cphone"
                      type="tel"
                      value={consultForm.phone}
                      onChange={(e) => setConsultForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="10-digit mobile number"
                      className="mt-1.5"
                      maxLength={10}
                    />
                  </div>
                  <div>
                    <Label>Preferred Time Slot *</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => setConsultForm((f) => ({ ...f, slot }))}
                          className={cn(
                            "p-2.5 rounded-xl border text-xs font-medium transition-all",
                            consultForm.slot === slot
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-card text-foreground hover:border-primary/50"
                          )}
                        >
                          <Clock className="w-3 h-3 mx-auto mb-0.5" />
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep("result")}>
                      <ArrowLeft className="w-4 h-4 mr-1" /> Back
                    </Button>
                    <Button onClick={handleConsultSubmit} className="flex-1 gradient-bg text-primary-foreground border-0">
                      Confirm Consultation
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SUCCESS */}
            {step === "consult" && submitted && (
              <motion.div key="success" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
                <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-3">Consultation Booked!</h2>
                <p className="text-muted-foreground mb-2">
                  Our ophthalmologist will call you at <strong className="text-foreground">{consultForm.slot}</strong>.
                </p>
                <p className="text-sm text-muted-foreground mb-8">You'll receive a confirmation SMS on {consultForm.phone}.</p>
                <div className="flex gap-3 justify-center">
                  <Button variant="outline" onClick={() => navigate("/")}>Back to Home</Button>
                  <Button onClick={() => navigate("/products")}>Shop Eyewear</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
}
