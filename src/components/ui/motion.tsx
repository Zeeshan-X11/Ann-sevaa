import React, { useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';

/** Shared premium easing — a long, soft "expo-out" tail. */
export const EASE_PREMIUM = [0.16, 1, 0.3, 1] as const;

/* -------------------------------------------------------------------------- */
/* Reveal — fades + lifts content into view once, as the user scrolls        */
/* -------------------------------------------------------------------------- */
interface RevealProps extends HTMLMotionProps<'div'> {
  delay?: number;
  y?: number;
  blur?: boolean;
}

export const Reveal: React.FC<RevealProps> = ({
  delay = 0,
  y = 22,
  blur = true,
  children,
  ...rest
}) => (
  <motion.div
    initial={{ opacity: 0, y, filter: blur ? 'blur(6px)' : 'blur(0px)' }}
    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.8, delay, ease: EASE_PREMIUM }}
    {...rest}
  >
    {children}
  </motion.div>
);

/* Stagger container + item for lists and grids */
export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const staggerChild = {
  hidden: { opacity: 0, y: 16, filter: 'blur(4px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.6, ease: EASE_PREMIUM },
  },
};

/* -------------------------------------------------------------------------- */
/* AnimatedNumber — springs between values, counts up on first view          */
/* -------------------------------------------------------------------------- */
export const AnimatedNumber: React.FC<{
  value: number;
  className?: string;
  duration?: number;
}> = ({ value, className, duration = 1.1 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const prev = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduce) {
      ref.current.textContent = String(value);
      prev.current = value;
      return;
    }
    const controls = animate(prev.current, value, {
      duration,
      ease: EASE_PREMIUM,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('en-IN');
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, inView, duration, reduce]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      0
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* SpotlightCard — soft radial glow follows the cursor, gentle 3D tilt       */
/* -------------------------------------------------------------------------- */
interface SpotlightCardProps extends HTMLMotionProps<'div'> {
  glow?: string;
  tilt?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  glow = 'rgba(245,166,35,0.16)',
  tilt = true,
  className,
  children,
  style,
  ...rest
}) => {
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const rx = useSpring(0, { stiffness: 220, damping: 22 });
  const ry = useSpring(0, { stiffness: 220, damping: 22 });
  const background = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, ${glow}, transparent 65%)`;
  const reduce = useReducedMotion();

  return (
    <motion.div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        mx.set(x);
        my.set(y);
        if (tilt && !reduce && e.pointerType === 'mouse') {
          ry.set(((x / r.width) - 0.5) * 6);
          rx.set(-((y / r.height) - 0.5) * 6);
        }
      }}
      onPointerLeave={() => {
        mx.set(-400);
        my.set(-400);
        rx.set(0);
        ry.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900, ...style }}
      className={`relative isolate ${className ?? ''}`}
      {...rest}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-0 transition-opacity"
        style={{ background }}
      />
      <div className="relative z-[1] h-full">{children as React.ReactNode}</div>
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* Magnetic — wraps a button so it drifts subtly toward the cursor           */
/* -------------------------------------------------------------------------- */
export const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({
  children,
  strength = 0.25,
  className,
}) => {
  const x = useSpring(0, { stiffness: 260, damping: 18 });
  const y = useSpring(0, { stiffness: 260, damping: 18 });
  return (
    <motion.div
      className={`inline-flex ${className ?? ''}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* LiveDot — a breathing "live" indicator                                    */
/* -------------------------------------------------------------------------- */
export const LiveDot: React.FC<{ color?: string; className?: string }> = ({
  color = '#22C55E',
  className,
}) => (
  <span className={`relative inline-flex w-2 h-2 shrink-0 ${className ?? ''}`} aria-hidden="true">
    <span
      className="absolute inset-0 rounded-full animate-live-ping"
      style={{ backgroundColor: color }}
    />
    <span className="relative inline-flex w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
  </span>
);

/* -------------------------------------------------------------------------- */
/* ScrollProgress — thin saffron bar pinned to the top of the viewport       */
/* -------------------------------------------------------------------------- */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 });
  const opacity = useTransform(scrollYProgress, [0, 0.02], [0, 1]);
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left bg-gradient-to-r from-[#F5A623] via-[#E68A12] to-[#22C55E]"
      style={{ scaleX, opacity }}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* Marquee — infinite, pause-on-hover ticker                                 */
/* -------------------------------------------------------------------------- */
export const Marquee: React.FC<{ children: React.ReactNode; className?: string; speed?: number }> = ({
  children,
  className,
  speed = 40,
}) => (
  <div className={`marquee-mask overflow-hidden group ${className ?? ''}`}>
    <div
      className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
      style={{ animationDuration: `${speed}s` }}
    >
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center" aria-hidden="true">
        {children}
      </div>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* SplitWords — headline words rise in one after another                     */
/* -------------------------------------------------------------------------- */
export const SplitWords: React.FC<{
  text: string;
  className?: string;
  wordClassName?: (word: string, i: number) => string | undefined;
  delay?: number;
}> = ({ text, className, wordClassName, delay = 0 }) => {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`inline-block ${wordClassName?.(w, i) ?? ''}`}
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.9, delay: delay + i * 0.06, ease: EASE_PREMIUM }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* SafeRing — circular countdown of remaining safe time                       */
/* -------------------------------------------------------------------------- */
export const SafeRing: React.FC<{
  minutesLeft: number;
  maxMinutes?: number;
  size?: number;
}> = ({ minutesLeft, maxMinutes = 240, size = 40 }) => {
  const pct = Math.max(0, Math.min(1, minutesLeft / maxMinutes));
  const stroke = 3.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = pct > 0.5 ? '#16A34A' : pct > 0.25 ? '#E68A12' : '#DC2626';
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EFEAE0" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.2, ease: EASE_PREMIUM }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] font-bold text-[#16241E] tabular-nums">
        {minutesLeft >= 60 ? `${Math.floor(minutesLeft / 60)}h` : `${minutesLeft}m`}
      </span>
    </div>
  );
};
