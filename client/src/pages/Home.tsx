import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw } from "lucide-react";

/**
 * Zen Minimalist Pomodoro Timer
 * 
 * Design Philosophy:
 * - Circular progress ring as the primary visual element
 * - Minimal controls centered below the timer
 * - Warm amber accent color (#D4A574) for focus
 * - Soft sage green for break sessions
 * - Smooth animations under 400ms
 * - Generous whitespace and breathing room
 */

const WORK_DURATION = 25 * 60; // 25 minutes in seconds
const BREAK_DURATION = 5 * 60; // 5 minutes in seconds

export default function Home() {
  const [sessionType, setSessionType] = useState<"work" | "break">("work");
  const [timeLeft, setTimeLeft] = useState(WORK_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [totalTime, setTotalTime] = useState(WORK_DURATION);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const playClick = () => {
    if (!soundEnabled) return;
    const ctx = new ((window as any).AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 700;
    gain.gain.value = 0.03;
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  };

  // Handle timer countdown
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Session complete - switch to the other session type
          const newType = sessionType === "work" ? "break" : "work";
          const newDuration = newType === "work" ? WORK_DURATION : BREAK_DURATION;
          setSessionType(newType);
          setTotalTime(newDuration);
          setIsRunning(false); // Auto-pause for user to acknowledge
          return newDuration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, sessionType]);

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  const handleReset = () => {
    setIsRunning(false);
    const duration = sessionType === "work" ? WORK_DURATION : BREAK_DURATION;
    setTimeLeft(duration);
    setTotalTime(duration);
  };

  const handleSwitchSession = () => {
    setIsRunning(false);
    const newType = sessionType === "work" ? "break" : "work";
    const newDuration = newType === "work" ? WORK_DURATION : BREAK_DURATION;
    setSessionType(newType);
    setTimeLeft(newDuration);
    setTotalTime(newDuration);
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Calculate progress percentage
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  // Determine colors based on session type
  const accentColor = sessionType === "work" ? "#D4A574" : "#B8D4A8";
  const sessionLabel = sessionType === "work" ? "Focus Time" : "Rest Time";
  const sessionDescription = sessionType === "work" ? "Stay focused" : "Take a break";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-30">
        {Array.from({ length: 80 }).map((_, i) => (
          <div key={i}
            style={{left: `${(i*13)%100}%`, animationDelay: `${i*0.1}s`}}
            className="absolute top-[-20px] w-px h-8 bg-white animate-[rain_1.5s_linear_infinite]" />
        ))}
      </div>
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 pt-8 pb-4 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663772784812/gBG9YxxoGLHVDjxvWks9Zn/pomodoro-logo-dkhKUjiAEfrR5XTuT9FVAj.webp"
            alt="Pomodoro Timer"
            className="w-8 h-8"
          />
          <h1 className="text-2xl font-light tracking-tight">Pomodoro</h1>
        </div>
      </header>

      {/* Main Timer Section */}
      <main className="flex flex-col items-center gap-12 max-w-md w-full">
        {/* Session Type Label */}
        <div className="text-center pt-8">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {sessionLabel}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{sessionDescription}</p>
        </div>

        {/* Circular Progress Ring */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          {/* Background circle */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 256 256"
            style={{ transform: "rotate(-90deg)" }}
          >
            {/* Background ring */}
            <circle
              cx="128"
              cy="128"
              r="110"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-muted opacity-30"
            />
            {/* Progress ring */}
            <circle
              cx="128"
              cy="128"
              r="110"
              fill="none"
              stroke={accentColor}
              strokeWidth="8"
              strokeDasharray={`${(progress / 100) * 691.15} 691.15`}
              strokeLinecap="round"
              className="transition-all duration-300 ease-out"
            />
          </svg>

          {/* Time Display */}
          <div className="text-center z-10">
            <div className="text-6xl font-light tracking-tight mb-2">
              {formatTime(timeLeft)}
            </div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              {isRunning ? "Running" : "Paused"}
            </div>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 justify-center w-full">
          {!isRunning ? (
            <motion.div whileTap={{scale:0.95}}><Button
              onClick={() => { playClick(); handleStart(); }}
              className="gap-2 px-6 bg-accent hover:bg-accent/90 text-accent-foreground"
              size="lg"
            >
              <Play className="w-4 h-4" />
              Start
            </Button></motion.div>
          ) : (
            <motion.div whileTap={{scale:0.95}}><Button
              onClick={() => { playClick(); handlePause(); }}
              className="gap-2 px-6 bg-accent hover:bg-accent/90 text-accent-foreground"
              size="lg"
            >
              <Pause className="w-4 h-4" />
              Pause
            </Button></motion.div>
          )}

          <motion.div whileTap={{scale:0.95}}><Button
            onClick={() => { playClick(); handleReset(); }}
            variant="outline"
            className="gap-2 px-6"
            size="lg"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button></motion.div>
        </div>

        {/* Session Switch Button */}
        <motion.button whileTap={{scale:0.95}}
          onClick={() => { playClick(); handleSwitchSession(); }}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 underline underline-offset-2"
        >
          Switch to {sessionType === "work" ? "break" : "work"} session
        </motion.button>
      </main>

<button onClick={() => setSoundEnabled(!soundEnabled)} className="absolute top-6 right-6">
        {soundEnabled ? <Volume2 size={18}/> : <VolumeX size={18}/>}
      </button>

      {/* Footer Info */}
      <footer className="absolute bottom-8 text-center text-xs text-muted-foreground max-w-md px-4">
        <p>Focus. Rest. Repeat.</p>
      </footer>

      {/* Accessibility: Respect prefers-reduced-motion */}
      <style>{`
        @keyframes rain {
          from { transform: translateY(-20px); }
          to { transform: translateY(110vh); }
        }
        @media (prefers-reduced-motion: reduce) {
          circle {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
}
