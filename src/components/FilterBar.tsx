/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORIES = [
  'All',
  'Boundaries',
  'Public order',
  'Noise',
  'Phone',
  'Cleanliness',
  'Food & dining',
  'Public transit',
  'Social',
  'Workspace',
  'Escalation',
  'Cultural sensitivity',
  'What to do instead'
];

interface FilterBarProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export default function FilterBar({ 
  activeCategory, 
  onCategoryChange,
  searchTerm,
  onSearchChange
}: FilterBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 400); // Hero section height approx
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 200;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className={cn(
      "sticky top-24 z-30 w-full transition-all duration-300 pb-2 pt-0 mb-4 px-3 md:px-12 group",
      isScrolled ? "opacity-100" : "opacity-90"
    )}>
      <div className="relative w-full mx-auto">
        {/* Discover & Find Row */}
        <div className="flex items-center justify-between w-full h-[39px] mb-8 px-1 relative">
          <div className="flex items-center">
            <span className="text-[16px] text-black/60 font-normal">Discover nudges</span>
          </div>

          <div className="flex items-center justify-end h-full">
            <AnimatePresence>
              {isSearchOpen && (
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 300, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="absolute right-0 flex items-center z-20 h-full"
                >
                  <div className="relative w-full flex items-center bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] px-4 h-full">
                    <Search size={16} className="text-black/40 mr-2 flex-shrink-0" />
                    <input
                      autoFocus
                      type="text"
                      value={searchTerm}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Find a nudge..."
                      className="w-full text-[14px] font-normal border-none outline-none bg-transparent placeholder:text-black/30"
                    />
                    <button 
                      onClick={() => {
                        setIsSearchOpen(false);
                        onSearchChange("");
                      }}
                      className="text-black/40 hover:text-black transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!isSearchOpen && (
              <button 
                onClick={() => setIsSearchOpen(true)}
                className="flex h-full px-4 items-center gap-2 hover:bg-black/5 rounded-full transition-all active:scale-95 text-black/60"
              >
                <Search size={18} />
                <span className="text-[14px] font-normal">Find</span>
              </button>
            )}
          </div>
        </div>

        <div className="relative">
          {/* Left Flipper */}
          <div 
            className={cn(
              "absolute left-2 top-1/2 -translate-y-1/2 z-10 transition-opacity duration-300",
              showLeftArrow ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            <button 
              onClick={() => scroll('left')}
              className="w-10 h-10 bg-white border border-black/5 rounded-full flex items-center justify-center text-black shadow-[0_0_12px_rgba(0,0,0,0.15)] hover:border-black transition-all active:scale-95"
            >
              <ChevronLeft size={20} />
            </button>
          </div>

          {/* Pills Container */}
          <div 
            ref={scrollRef}
            onScroll={checkScroll}
            className="flex overflow-x-auto gap-1 scrollbar-hide no-scrollbar"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => onCategoryChange(category)}
                className={cn(
                  "whitespace-nowrap px-4 py-0.5 rounded-full text-[14px] font-normal transition-all duration-300 active:scale-95 border bg-transparent",
                  activeCategory === category 
                    ? "text-black border-black" 
                    : "text-black/60 border-black/10 hover:border-black/17"
                )}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Right Flipper */}
          <div 
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 z-10 transition-opacity duration-300",
              showRightArrow ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          >
            <button 
              onClick={() => scroll('right')}
              className="w-10 h-10 bg-white border border-black/5 rounded-full flex items-center justify-center text-black shadow-[0_0_12px_rgba(0,0,0,0.15)] hover:border-black transition-all active:scale-95"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
