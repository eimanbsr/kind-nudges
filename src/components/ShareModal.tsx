/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, CheckCircle2, Copy, Check, Facebook, Linkedin, Twitter, MessageCircle, Loader2, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Behavior } from '../types';
import { cn } from '../lib/utils';

const shareSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  message: z.string().min(5, 'Message is too short').max(500, 'Message is too long'),
});

type ShareFormData = z.infer<typeof shareSchema>;

interface ShareModalProps {
  behavior: Behavior | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareModal({ behavior, isOpen, onClose }: ShareModalProps) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const messageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (messageContainerRef.current && !messageContainerRef.current.contains(event.target as Node)) {
        setIsEditingMessage(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ShareFormData>({
    resolver: zodResolver(shareSchema),
    defaultValues: {
      message: 'Hey, I noticed this and thought it might be helpful to share — no offense intended!',
    },
  });

  useEffect(() => {
    if (behavior?.id.startsWith('custom-')) {
      setValue('message', behavior.description);
    }
  }, [behavior?.description, behavior?.id, setValue]);

  const messageText = watch('message');
  const shareLink = `https://kindnudge.app/n/${behavior?.id || ''}`;

  const onSubmit = async (data: ShareFormData) => {
    if (!behavior) return;
    
    setStatus('sending');
    // Simulate API call for now or use the existing logic
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onClose();
        reset();
        setStatus('idle');
      }, 2000);
    }, 1500);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && behavior && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={status === 'sending' ? undefined : onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          {/* Drawer Wrapper */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-[540px] h-full bg-white shadow-2xl flex flex-col overflow-y-auto"
          >
            {status === 'success' ? (
              <div className="h-full flex flex-col items-center justify-center px-8 pt-4 pb-12 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 10, stiffness: 100 }}
                  className="w-24 h-24 bg-green-50 rounded-2xl flex items-center justify-center text-green-500 mb-8 shadow-inner"
                >
                  <CheckCircle2 size={48} />
                </motion.div>
                <h2 className="weight-800 mb-2 text-center text-3xl">Nudge Sent!</h2>
                <p className="body2 weight-400 text-black/40 text-center">Your kindness is making the world better.</p>
              </div>
            ) : (
              <div className="px-8 pt-4 pb-12 flex flex-col gap-3">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-semibold text-black">Share your nudge</h2>
                  <button 
                    onClick={onClose}
                    className="p-3 hover:bg-black/5 rounded-2xl transition-all hover:rotate-90"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Main Image */}
                <div className="relative aspect-[3/2] rounded-[0.6rem] overflow-hidden">
                  <img 
                    src={behavior.thumbnail} 
                    alt={behavior.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                  {/* Message Field */}
                  <div className="space-y-4">
                    <div 
                      ref={messageContainerRef}
                      className={cn(
                        "relative rounded-2xl transition-all duration-300",
                        isEditingMessage 
                          ? "bg-white pt-4 pb-4 pl-4 pr-10 shadow-xl border border-black/5" 
                          : "bg-transparent pt-3 pb-3 pl-0 pr-6 border border-transparent"
                      )}
                    >
                      <button 
                        type="button"
                        onClick={() => setIsEditingMessage(true)}
                        className={cn(
                          "absolute top-3 right-0 p-1.5 text-black/20 hover:text-black transition-colors",
                          isEditingMessage && "hidden"
                        )}
                      >
                        <Pencil size={12} />
                      </button>
                      <textarea 
                        {...register('message')}
                        rows={2}
                        onFocus={() => setIsEditingMessage(true)}
                        className={cn(
                          "w-full bg-transparent border-none p-0 body1 weight-400 text-black/80 placeholder:text-black/20 outline-none resize-none leading-relaxed transition-all min-h-[80px]",
                        )}
                      />

                    </div>
                    {errors.message && (
                      <p className="caption1 text-red-500 weight-700 ml-4">{errors.message.message}</p>
                    )}
                  </div>

                  {/* Email Field */}
                  <div className="space-y-4">
                    <label className="text-[14px] font-normal text-black/30 block ml-2">
                      Receipt email (send 100% anonymous)
                    </label>
                    <input 
                      {...register('email')}
                      type="email"
                      placeholder="email@example.com"
                      className="w-full bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] px-6 py-4 text-sm font-medium focus:ring-0 outline-none transition-all text-black/60 placeholder:text-black/20"
                    />
                    {errors.email && (
                      <p className="caption1 text-red-500 weight-700 ml-4">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Submit Section */}
                  <div className="flex flex-col gap-6">
                    <button 
                      type="submit"
                      disabled={status === 'sending'}
                      className="w-full py-4 accent-button rounded-[0.6rem] font-bold text-base flex items-center justify-center disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {status === 'sending' ? (
                        <>
                          <Loader2 size={20} className="animate-spin mr-3" />
                          Sending Nudge...
                        </>
                      ) : 'Send Anonymously'}
                    </button>

                  </div>
                </form>

                {/* Share Link Section */}
                <div className="mt-4 pt-10 border-t border-black/5 flex flex-col gap-4">
                  <div className="space-y-4">
                    <div className="flex gap-4 items-stretch">
                      <div className="flex-1 bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] px-6 py-4 text-sm font-medium text-black/60 truncate select-all flex items-center">
                        {shareLink}
                      </div>
                      <button 
                        onClick={handleCopyLink}
                        className="w-14 flex items-center justify-center bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] transition-all hover:bg-black/5 active:scale-95"
                      >
                        {isCopied ? <Check size={20} className="text-green-500" /> : <Copy size={20} className="text-black/30" />}
                      </button>
                    </div>
                  </div>

                  {/* Social Section */}
                  <div className="space-y-6">
                    <label className="text-[14px] font-normal text-black/30 block ml-2">Share on social media</label>
                    <div className="flex gap-[12px] justify-start">
                      {[
                        { icon: <Facebook size={20} />, color: 'bg-black/5' },
                        { icon: <Linkedin size={20} />, color: 'bg-black/5' },
                        { icon: <Twitter size={20} />, color: 'bg-black/5' },
                        { icon: <MessageCircle size={20} />, color: 'bg-black/5' }
                      ].map((social, idx) => (
                        <button 
                          key={idx}
                          className={cn(
                            "w-11 h-11 rounded-xl flex items-center justify-center transition-all active:scale-95 text-black hover:bg-black/10",
                            social.color
                          )}
                        >
                          {social.icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
