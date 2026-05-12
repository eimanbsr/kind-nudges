import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { Heart, Sparkles } from 'lucide-react';
import gnsplash from './gnsplash.gif';

interface QrcodePreviewProps {
  nudge: string;
  imageUrl?: string;
}

export default function QrcodePreview({ nudge, imageUrl }: QrcodePreviewProps) {
  return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col items-center justify-center p-4 md:p-8 font-sans selection:bg-black selection:text-white">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl overflow-hidden"
      >
        <div className="relative aspect-[3/2] rounded-[1rem] overflow-hidden bg-[#F7F1E9] border border-black/5">
          {imageUrl ? (
            <motion.img 
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.5 }}
              src={imageUrl} 
              alt="Art for you" 
              className="w-full h-full object-cover"
            />
          ) : nudge ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#F7F1E9]"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              >
                <Sparkles size={48} className="text-[#D0C1B0]" />
              </motion.div>
            </motion.div>
          ) : (
            <motion.img
              key="placeholder"
              initial={{ opacity: 1 }}
              src={gnsplash}
              alt="Gentle Nudge Placeholder"
              className="w-full h-full object-contain"
            />
          )}
          
          <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent hidden md:block" />
        </div>

        <div className="mt-10 px-2 md:px-6 pb-8 text-center space-y-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-2"
          >
            <span className="h-[1px] w-6 bg-black/10" />
            <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-black/40">A Gentle Nudge For You</p>
            <span className="h-[1px] w-6 bg-black/10" />
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="text-4xl md:text-6xl font-serif font-medium tracking-tight leading-[1.1] text-black italic"
          >
            "{nudge}"
          </motion.h1>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="pt-12 flex flex-col items-center gap-3"
          >
            <div className="space-y-0.5">
              <a 
                href="https://gentlenudge.vercel.app" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[10px] text-black/60 hover:text-black font-bold uppercase tracking-widest transition-colors"
              >
                gentlenudge.vercel.app
              </a>
              <p className="text-[10px] text-black/40 font-medium tracking-tight">100% Secure • 100% Anonymous</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="mt-12 text-center"
      >
        <Link 
          to="/"
          className="px-6 py-3 rounded-full border border-black/5 hover:border-black/20 hover:bg-white transition-all text-[11px] font-bold text-black/40 hover:text-black uppercase tracking-widest inline-block"
        >
          Spread the light. Create your own nudge →
        </Link>
      </motion.div>
    </div>
  );
}
