/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { Share2, Facebook, Linkedin, MessageCircle, Heart, CreditCard, Coffee, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import logo from './logo.png';

export default function Header() {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  
  const shareRef = useRef<HTMLDivElement>(null);
  const donateRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setIsShareOpen(false);
      }
      if (donateRef.current && !donateRef.current.contains(event.target as Node)) {
        setIsDonateOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const appUrl = "https://gentlenudge.vercel.app/";
  const shareText = "Gentle Nudge, Help other improve themself anonymously!";

  const socialShares = [
    {
      id: 'facebook',
      name: 'Facebook',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-black fill-current">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      )
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(appUrl)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-black fill-current">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      )
    },
    {
      id: 'twitter',
      name: 'X',
      url: `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(appUrl)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-black fill-current">
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.294 19.497h2.039L6.486 3.24H4.298l13.31 17.41z" />
        </svg>
      )
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      url: `https://wa.me/?text=${encodeURIComponent(shareText + " " + appUrl)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-black fill-current">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.149-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72 1.378 1.72 9.378 11.897 11.897 11.897c11.817 0.449 2.115 11.818-12.06c11.818-12.06z" />
        </svg>
      )
    },
    {
      id: 'reddit',
      name: 'Reddit',
      url: `https://reddit.com/submit?url=${encodeURIComponent(appUrl)}&title=${encodeURIComponent(shareText)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-black fill-current">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.056 1.597.067.203.116.414.116.628 0 2.305-2.734 4.183-6.105 4.183-3.37 0-6.105-1.878-6.105-4.183 0-.214.049-.425.116-.628-.621-.264-1.056-.881-1.056-1.597 0-.968.786-1.754 1.754-1.754.463 0 .891.181 1.201.484 1.209-.847 2.857-1.403 4.685-1.48l.892-4.187 3.012.637c.057-.101.127-.2.203-.284zm-8.1 7.151c-.6 0-1.085.486-1.085 1.085 0 .6.486 1.085 1.085 1.085s1.085-.486 1.085-1.085c0-.6-.486-1.085-1.085-1.085zm6.182 0c-.6 0-1.085.486-1.085 1.085 0 .6.486 1.085 1.085 1.085s1.085-.486 1.085-1.085c0-.6-.486-1.085-1.085-1.085zm-6.182 3.411a5.9 5.9 0 0 0 3.091 1.026 5.9 5.9 0 0 0 3.091-1.026.434.434 0 0 1 .613.613 6.76 6.76 0 0 1-3.704 1.229 6.76 6.76 0 0 1-3.704-1.229.434.434 0 0 1 .613-.613z" />
        </svg>
      )
    }
  ];

  return (
    <header 
      className={cn(
        "absolute top-0 left-0 right-0 z-50 w-full h-[4.5rem] flex items-center justify-between px-4 md:px-10 transition-all duration-300"
      )}
    >
      <div className="flex items-center gap-6 flex-shrink-0">
        <img 
          src={logo} 
          alt="Gentle Nudge" 
          className="h-8 w-auto object-contain" 
        />
      </div>
        
        <div className="flex items-center gap-2">
          {/* Share Icon Dropdown Wrapper */}
          <div className="relative" ref={shareRef}>
            <button 
              onClick={() => setIsShareOpen(!isShareOpen)}
              className={cn(
                "flex h-[39px] w-[39px] items-center justify-center hover:bg-black/5 rounded-full transition-colors active:scale-95",
                isShareOpen ? "text-burgundy bg-black/5" : "text-black/60"
              )}
              title="Share"
            >
              <Share2 size={20} />
            </button>

            <AnimatePresence>
              {isShareOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full right-0 mt-1 w-[calc(100vw-32px)] md:w-[340px] glass-card rounded-[16px] border-white/40 p-4 z-[110] origin-top-right text-left"
                >
                    <h3 className="text-[18px] weight-400 text-black mb-6">
                      Spread the Kindness
                    </h3>
                  
                  <div className="grid grid-cols-6 gap-1 mb-8">
                    {socialShares.map((social) => (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aspect-square bg-black/5 hover:bg-white rounded-full flex items-center justify-center transition-all active:scale-95 shadow-sm"
                      >
                        {social.icon}
                      </a>
                    ))}
                  </div>

                  <div className="h-px bg-black/5 w-full mb-8" />

                  <div className="flex gap-1">
                    <input 
                      type="email"
                      value={shareEmail}
                      onChange={(e) => setShareEmail(e.target.value)}
                    placeholder="Email address"
                      className="flex-1 bg-black/5 border-none rounded-lg py-3 px-5 caption2 weight-400 placeholder:text-black/30 outline-none focus:bg-black/10 transition-colors"
                    />
                    <button 
                      className="w-12 h-12 bg-tomato rounded-lg flex items-center justify-center text-white transition-all hover:opacity-90 active:scale-95"
                      onClick={() => {
                        if (shareEmail) {
                          alert(`Sharing to ${shareEmail}...`);
                          setShareEmail('');
                          setIsShareOpen(false);
                        }
                      }}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>


          <div className="relative" ref={donateRef}>
            <button 
              onClick={() => setIsDonateOpen(!isDonateOpen)}
              className={cn(
                "flex h-[39px] px-4 items-center justify-center gap-2 hover:bg-black/5 rounded-full transition-all active:scale-95",
                isDonateOpen ? "text-burgundy bg-black/5" : "text-black/60"
              )}
            >
              <Heart size={18} className={isDonateOpen ? "fill-burgundy" : ""} />
              <span className="text-[14px] font-normal">Donate</span>
            </button>

            <AnimatePresence>
              {isDonateOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full right-0 mt-1 w-[calc(100vw-32px)] md:w-[240px] glass-card border-white/40 px-2 pt-4 pb-2 rounded-[16px] z-[110] origin-top-right flex flex-col gap-1"
                >
                  <p className="caption2 weight-400 text-black/30 mb-2 px-3">Support the project</p>
                  {[
                    { name: 'PayPal', url: '#', icon: <CreditCard size={16} /> },
                    { name: 'Buy Me a Coffee', url: '#', icon: <Coffee size={16} /> },
                    { name: 'Patreon', url: '#', icon: <Heart size={16} /> }
                  ].map((method) => (
                    <a
                      key={method.name}
                      href={method.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 px-3 py-3 hover:bg-black/5 rounded-xl transition-colors text-black/70 hover:text-black"
                    >
                      <div className="w-8 h-8 rounded-lg bg-black/5 flex items-center justify-center text-black/40">
                        {method.icon}
                      </div>
                      <span className="text-[14px] font-normal">{method.name}</span>
                    </a>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

    </header>
  );
}
