/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Behavior } from '../types';
import { cn } from '../lib/utils';
import { useRef } from 'react';

interface BehaviorCardProps {
  behavior: Behavior;
  onShare: (behavior: Behavior) => void;
}

export default function BehaviorCard({ behavior, onShare }: BehaviorCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative h-full glass-card p-3 shadow-glass hover:shadow-xl transition-all duration-500 border-white/40 flex flex-col rounded-3xl"
    >
      <div className="relative aspect-[3/2] bg-white/5 overflow-hidden rounded-2xl flex-shrink-0 border border-white/20">
        <img
          src={behavior.thumbnail}
          alt={behavior.title}
          className="w-full h-full object-cover transition-transform duration-1000 ease-out"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="pt-4 pb-2 px-2 flex flex-col flex-1">
        <h3 className="text-[20px] weight-400 text-black leading-tight mb-2">
          {behavior.title}
        </h3>
        <p className="caption2 weight-400 text-[#898989] mb-8 leading-relaxed">
          {behavior.description}
        </p>

        <div className="mt-auto lg:relative lg:h-[48px] lg:overflow-hidden">
          <motion.div
            animate={{ y: (isDesktop && isHovered) ? '-50%' : '0%' }}
            transition={{ type: "spring", stiffness: 450, damping: 35 }}
            className="flex flex-col gap-4 lg:gap-0 h-auto lg:h-[96px]"
          >
            {/* Upper: 1 to 3 Pills */}
            <div className="h-[48px] flex items-end gap-1.5 overflow-x-auto no-scrollbar">
              <span className="px-4 py-2 bg-accent-pink/40 text-tomato caption1 weight-400 rounded-full whitespace-nowrap transition-all cursor-default">
                {behavior.category}
              </span>
              {behavior.tags && behavior.tags.slice(0, 2).map((tag, i) => (
                <span key={i} className="px-4 py-2 bg-white/60 text-black/50 caption1 weight-400 rounded-full whitespace-nowrap transition-all cursor-default">
                  {tag}
                </span>
              ))}
            </div>

            {/* Lower: Action Buttons */}
            <div className="h-[48px] flex items-center gap-2">
              <button
                onClick={() => onShare(behavior)}
                className="flex-1 h-full accent-button rounded-2xl flex items-center justify-center caption1 weight-400"
              >
                Share Anonymously
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
