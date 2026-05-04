"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MagicBentoProps {
  children?: React.ReactNode;
  className?: string;
  textAutoHide?: boolean;
  enableStars?: boolean;
  enableSpotlight?: boolean;
  enableBorderGlow?: boolean;
  enableTilt?: boolean;
  enableMagnetism?: boolean;
  clickEffect?: boolean;
  spotlightRadius?: number;
  particleCount?: number;
  glowColor?: string;
  disableAnimations?: boolean;
}

export default function MagicBento({
  children,
  className,
  textAutoHide = false,
  enableStars = true,
  enableSpotlight = true,
  enableBorderGlow = true,
  enableTilt = false,
  enableMagnetism = false,
  clickEffect = true,
  spotlightRadius = 400,
  particleCount = 12,
  glowColor = "132, 0, 255",
  disableAnimations = false,
}: MagicBentoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth mouse tracking
  const springX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 300, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { left, top } = containerRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative w-full rounded-[2rem] overflow-hidden bg-[#0a0a0a] border border-white/5",
        className
      )}
    >
      {/* Background Effects Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Border Glow */}
        {enableBorderGlow && (
          <motion.div
            className="absolute inset-0 z-0"
            style={{
              background: `radial-gradient(circle at ${springX}px ${springY}px, rgba(${glowColor}, 0.15) 0%, transparent 70%)`,
            }}
          />
        )}

        {/* Spotlight Effect */}
        {enableSpotlight && (
          <motion.div
            className="absolute inset-0 z-10"
            style={{
              background: `radial-gradient(circle at ${springX}px ${springY}px, rgba(${glowColor}, 0.05) 0%, transparent ${spotlightRadius}px)`,
            }}
          />
        )}

        {/* Stars/Particles */}
        {enableStars && !disableAnimations && (
          <div className="absolute inset-0 z-0">
            {[...Array(particleCount)].map((_, i) => (
              <Star key={i} />
            ))}
          </div>
        )}
      </div>

      {/* Content Layer */}
      <div className={cn(
        "relative z-20 w-full h-full p-8",
        textAutoHide && !isHovered && "opacity-40 scale-[0.98] blur-[2px] transition-all duration-700"
      )}>
        {children}
      </div>

      {/* Click Effect Overlay */}
      {clickEffect && (
        <motion.div
          className="absolute inset-0 z-30 pointer-events-none bg-white/5 opacity-0 active:opacity-100 transition-opacity"
        />
      )}
    </div>
  );
}

function Star() {
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({
    top: "0%",
    left: "0%",
    duration: 0,
    delay: 0
  });

  useEffect(() => {
    setMounted(true);
    setPos({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 5
    });
  }, []);

  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: [0, 0.5, 0],
        scale: [0, 1, 0],
      }}
      transition={{
        duration: pos.duration,
        repeat: Infinity,
        delay: pos.delay,
        ease: "easeInOut"
      }}
      className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white]"
      style={{ top: pos.top, left: pos.left }}
    />
  );
}

// Sub-component for Bento Item
export function BentoItem({ children, className, span = "col-span-1" }: { children: React.ReactNode, className?: string, span?: string }) {
  return (
    <div className={cn(
      "bg-white/5 border border-white/10 rounded-3xl p-6 hover:bg-white/10 transition-colors group relative overflow-hidden",
      span,
      className
    )}>
      <div className="relative z-10">{children}</div>
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}
