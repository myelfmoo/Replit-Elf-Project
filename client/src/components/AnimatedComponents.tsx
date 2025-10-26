import { motion, AnimatePresence, useMotionValue, useTransform, MotionProps } from 'framer-motion';
import React, { ReactNode, forwardRef, useState } from 'react';
import confetti from 'canvas-confetti';

// Page transition variants
export const pageVariants = {
  initial: { 
    opacity: 0, 
    scale: 0.95,
    y: 20
  },
  animate: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1]
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    y: -20,
    transition: {
      duration: 0.3
    }
  }
};

// Card animation variants
export const cardVariants = {
  initial: { 
    opacity: 0, 
    y: 50 
  },
  animate: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.1,
      duration: 0.5,
      ease: [0.4, 0, 0.2, 1]
    }
  }),
  hover: {
    scale: 1.05,
    rotateY: 10,
    transition: {
      duration: 0.3,
      ease: 'easeOut'
    }
  },
  tap: {
    scale: 0.95,
    rotateY: 0
  }
};

// Question slide variants
export const questionVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 1000 : -1000,
    opacity: 0
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1]
    }
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 1000 : -1000,
    opacity: 0,
    transition: {
      duration: 0.3
    }
  })
};

// Success animation variants
export const successVariants = {
  initial: { scale: 0, rotate: -180 },
  animate: {
    scale: 1,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20
    }
  }
};

// Shake animation for wrong answers
export const shakeVariants = {
  shake: {
    x: [0, -10, 10, -10, 10, 0],
    transition: {
      duration: 0.5,
      ease: 'easeInOut'
    }
  }
};

// Coin animation variants
export const coinVariants = {
  initial: { 
    scale: 0, 
    opacity: 0 
  },
  animate: {
    scale: 1,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 20
    }
  },
  fly: {
    scale: 0,
    opacity: 0,
    y: -100,
    x: 100,
    transition: {
      duration: 0.8,
      ease: 'easeIn'
    }
  }
};

// Pulse animation for markers
export const pulseVariants = {
  animate: {
    scale: [1, 1.2, 1],
    opacity: [0.7, 1, 0.7],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut'
    }
  }
};

// Sparkle effect variants
export const sparkleVariants = {
  initial: { opacity: 0, scale: 0 },
  animate: {
    opacity: [0, 1, 0],
    scale: [0, 1, 0],
    rotate: [0, 180, 360],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      repeatDelay: 3,
      ease: 'easeInOut'
    }
  }
};

// Loading spinner variants
export const spinnerVariants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear'
    }
  }
};

// Components

interface AnimatedPageProps extends MotionProps {
  children: ReactNode;
  className?: string;
}

export const AnimatedPage = forwardRef<HTMLDivElement, AnimatedPageProps>(
  ({ children, className = '', ...props }, ref) => (
    <motion.div
      ref={ref}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
);

AnimatedPage.displayName = 'AnimatedPage';

interface AnimatedCardProps extends MotionProps {
  children: ReactNode;
  className?: string;
  index?: number;
  enable3D?: boolean;
}

export const AnimatedCard = forwardRef<HTMLDivElement, AnimatedCardProps>(
  ({ children, className = '', index = 0, enable3D = false, ...props }, ref) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [10, -10]);
    const rotateY = useTransform(x, [-100, 100], [-10, 10]);
    
    if (enable3D) {
      return (
        <motion.div
          ref={ref}
          style={{ x, y, rotateX, rotateY }}
          drag
          dragElastic={0.1}
          dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
          whileHover={{ scale: 1.05, z: 50 }}
          whileTap={{ scale: 0.95 }}
          variants={cardVariants}
          initial="initial"
          animate="animate"
          custom={index}
          className={className}
          {...props}
        >
          {children}
        </motion.div>
      );
    }
    
    return (
      <motion.div
        ref={ref}
        variants={cardVariants}
        initial="initial"
        animate="animate"
        whileHover="hover"
        whileTap="tap"
        custom={index}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

AnimatedCard.displayName = 'AnimatedCard';

interface RippleButtonProps extends MotionProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export const RippleButton = forwardRef<HTMLButtonElement, RippleButtonProps>(
  ({ children, className = '', onClick, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      // Create ripple effect
      const button = e.currentTarget;
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.classList.add('ripple');
      
      button.appendChild(ripple);
      
      setTimeout(() => {
        ripple.remove();
      }, 600);
      
      onClick?.();
    };
    
    return (
      <motion.button
        ref={ref}
        className={`relative overflow-hidden ${className}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleClick}
        {...props}
      >
        {children}
        <style jsx>{`
          @keyframes ripple-animation {
            to {
              transform: scale(4);
              opacity: 0;
            }
          }
          .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.5);
            transform: scale(0);
            animation: ripple-animation 0.6s ease-out;
          }
        `}</style>
      </motion.button>
    );
  }
);

RippleButton.displayName = 'RippleButton';

// Animated counter component for coins
interface AnimatedCounterProps {
  value: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  value, 
  className = '', 
  prefix = '',
  suffix = ''
}) => {
  return (
    <motion.span
      key={value}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -20, opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      {prefix}{value.toLocaleString()}{suffix}
    </motion.span>
  );
};

// Progress bar with animation
interface AnimatedProgressProps {
  value: number;
  max?: number;
  className?: string;
  showPercentage?: boolean;
  color?: string;
}

export const AnimatedProgress: React.FC<AnimatedProgressProps> = ({ 
  value, 
  max = 100, 
  className = '',
  showPercentage = false,
  color = 'bg-gradient-to-r from-green-400 to-lime-500'
}) => {
  const percentage = (value / max) * 100;
  
  return (
    <div className={`relative w-full bg-white/20 rounded-full overflow-hidden backdrop-blur ${className}`}>
      <motion.div
        className={`h-full ${color} rounded-full relative`}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ 
          duration: 0.8, 
          ease: 'easeOut',
          type: 'spring',
          stiffness: 50
        }}
      >
        <motion.div 
          className="absolute inset-0 bg-white/30"
          animate={{ 
            x: ['0%', '100%'] 
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear'
          }}
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
          }}
        />
      </motion.div>
      {showPercentage && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-sm">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};

// Confetti celebration function
export const triggerConfetti = (options: {
  particleCount?: number;
  spread?: number;
  origin?: { x: number; y: number };
} = {}) => {
  const defaults = {
    particleCount: 100,
    spread: 70,
    origin: { x: 0.5, y: 0.6 },
    colors: ['#27E32F', '#76FF03', '#FFBB50', '#FA0017', '#0D4DA1'],
    disableForReducedMotion: true,
  };
  
  confetti({
    ...defaults,
    ...options,
  });
};

// Multiple burst confetti
export const triggerCelebration = () => {
  const count = 200;
  const defaults = {
    origin: { x: 0.5, y: 0.5 },
    colors: ['#27E32F', '#76FF03', '#FFBB50', '#FA0017', '#0D4DA1'],
  };

  function fire(particleRatio: number, opts: any) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });
  
  fire(0.2, {
    spread: 60,
  });
  
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });
  
  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  });
  
  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
};

// Floating animation for elements
export const FloatingContainer: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => {
  return (
    <motion.div
      className={className}
      animate={{
        y: [0, -10, 0],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {children}
    </motion.div>
  );
};

// Sparkle overlay component
export const SparkleOverlay: React.FC<{ active?: boolean; className?: string }> = ({ 
  active = true,
  className = ''
}) => {
  if (!active) return null;
  
  return (
    <div className={`absolute inset-0 pointer-events-none ${className}`}>
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-yellow-300 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          variants={sparkleVariants}
          initial="initial"
          animate="animate"
          transition={{
            delay: i * 0.3,
          }}
        />
      ))}
    </div>
  );
};

// Sparkle effect component for equipped items
export const SparkleEffect: React.FC<{ children: ReactNode; active?: boolean }> = ({ children, active = false }) => {
  return (
    <div className="relative">
      {children}
      {active && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                left: `${25 + i * 20}%`,
                top: `${25 + i * 15}%`,
              }}
              animate={{
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
                rotate: [0, 180],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.5,
                ease: 'easeInOut',
              }}
            >
              ✨
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

// 3D Card component with flip animation
export const Card3D: React.FC<{
  children: ReactNode;
  className?: string;
  flipped?: boolean;
  onHoverPreview?: ReactNode;
}> = ({ children, className = '', flipped = false, onHoverPreview }) => {
  const [isHovered, setIsHovered] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [15, -15]);
  const rotateY = useTransform(x, [-100, 100], [-15, 15]);
  
  return (
    <motion.div
      className={`relative preserve-3d ${className}`}
      style={{
        perspective: 1000,
        transformStyle: 'preserve-3d',
        x,
        y,
        rotateX: rotateX,
        rotateY: rotateY,
      }}
      onMouseMove={(e) => {
        if (!isHovered) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        x.set((e.clientX - centerX) * 0.1);
        y.set((e.clientY - centerY) * 0.1);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        x.set(0);
        y.set(0);
      }}
      animate={{ rotateY: flipped ? 180 : 0 }}
      transition={{ duration: 0.6, type: 'spring' }}
    >
      {children}
      {onHoverPreview && isHovered && (
        <motion.div
          className="absolute -top-32 left-1/2 transform -translate-x-1/2 z-50"
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
        >
          {onHoverPreview}
        </motion.div>
      )}
    </motion.div>
  );
};

// Purchase fly animation component
export const FlyToCart: React.FC<{
  trigger: boolean;
  startPosition?: { x: number; y: number };
  endPosition?: { x: number; y: number };
  onComplete?: () => void;
}> = ({ trigger, startPosition = { x: 0, y: 0 }, endPosition = { x: 100, y: -100 }, onComplete }) => {
  if (!trigger) return null;
  
  return (
    <motion.div
      className="fixed pointer-events-none z-50"
      style={{
        left: startPosition.x,
        top: startPosition.y,
      }}
      animate={{
        x: endPosition.x - startPosition.x,
        y: endPosition.y - startPosition.y,
        scale: [1, 1.5, 0],
        opacity: [1, 1, 0],
      }}
      transition={{
        duration: 0.8,
        ease: 'easeInOut',
      }}
      onAnimationComplete={onComplete}
    >
      <div className="text-3xl">🛍️</div>
    </motion.div>
  );
};

// Insufficient funds shake component
export const ShakeOnError: React.FC<{
  children: ReactNode;
  shake: boolean;
  className?: string;
}> = ({ children, shake, className = '' }) => {
  return (
    <motion.div
      className={className}
      animate={shake ? {
        x: [0, -10, 10, -10, 10, 0],
        transition: {
          duration: 0.5,
          ease: 'easeInOut',
        },
      } : {}}
    >
      {children}
    </motion.div>
  );
};

// NEW badge with pulse
export const NewBadge: React.FC<{ show?: boolean }> = ({ show = true }) => {
  if (!show) return null;
  
  return (
    <motion.div
      className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10"
      animate={{
        scale: [1, 1.1, 1],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      NEW
    </motion.div>
  );
};

// Tab transition wrapper
export const TabTransition: React.FC<{
  children: ReactNode;
  tabKey: string;
}> = ({ children, tabKey }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={tabKey}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// Loading skeleton animation
export const LoadingSkeleton: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 3, className = '' }) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
      {[...Array(count)].map((_, i) => (
        <motion.div
          key={i}
          className="card-3d p-6 space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <motion.div
            className="aspect-square bg-gradient-to-br from-gray-200 to-gray-300 rounded-3xl"
            animate={{
              backgroundImage: [
                'linear-gradient(to right, #e5e7eb, #d1d5db)',
                'linear-gradient(to right, #d1d5db, #e5e7eb)',
                'linear-gradient(to right, #e5e7eb, #d1d5db)',
              ],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse" />
            <div className="h-3 bg-gray-200 rounded w-2/3 animate-pulse" />
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default {
  AnimatedPage,
  AnimatedCard,
  RippleButton,
  AnimatedCounter,
  AnimatedProgress,
  FloatingContainer,
  SparkleOverlay,
  SparkleEffect,
  Card3D,
  FlyToCart,
  ShakeOnError,
  NewBadge,
  TabTransition,
  LoadingSkeleton,
  triggerConfetti,
  triggerCelebration,
};