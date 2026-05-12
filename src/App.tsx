/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useRef } from 'react';
import { Routes, Route, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import Gallery from './components/Gallery';
import ShareModal from './components/ShareModal';
import FilterBar from './components/FilterBar';
import QrcodePreview from './components/QrcodePreview';
import { Behavior } from './types';
import { BEHAVIORS } from './constants';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { Sparkles, Loader2, Check, Send, Image as ImageIcon, QrCode, Printer, Share2, ChevronDown } from 'lucide-react';
import { cn } from './lib/utils';
import { QRCodeCanvas } from 'qrcode.react';
import gnsplash from './components/gnsplash.gif';
import backgroundImage from './components/background.svg';

function Generator() {
  const [selectedBehavior, setSelectedBehavior] = useState<Behavior | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(21);

  // Nudge Generator State
  const [nudgeDescription, setNudgeDescription] = useState('');
  const [nudgeStyle, setNudgeStyle] = useState<'Polite' | 'Friendly' | 'Encouraging' | 'Direct'>('Polite');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Non-binary'>('Female');
  const [imageStyle, setImageStyle] = useState<'3D (Disney-inspired)' | 'Hyper-realistic cinematic' | 'Stroke illustration'>('3D (Disney-inspired)');
  const [colorPalette, setColorPalette] = useState<'Black & White' | 'Warm (Red, Orange, Brown)' | 'Cool (Blue, Gray, Purple)' | 'Fresh (Green, Lavender, Lemon)'>('Warm (Red, Orange, Brown)');
  const [outputTab, setOutputTab] = useState<'Share' | 'QR code' | 'Print'>('Share');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedNudge, setGeneratedNudge] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isEditingNudge, setIsEditingNudge] = useState(false);
  const qrRef = useRef<HTMLCanvasElement>(null);
  const nudgeOutputRef = useRef<HTMLTextAreaElement>(null);

  const handleDownloadQR = () => {
    if (!qrRef.current) return;
    const canvas = qrRef.current;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = "gentle-nudge-qr.png";
    link.href = url;
    link.click();
  };

  const handlePrint = () => {
    // Ensure content is ready and trigger print
    window.print();
  };

  // Animated Placeholder Logic
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState('');
  useEffect(() => {
    const list = [
      "Hey, please don’t talk loudly on the phone in public!",
      "Just a reminder to keep music low in public areas.",
      "Hey, please clean up after using shared spaces."
    ];
    let currentIdx = 0;
    let currentCharIdx = 0;
    let isDeleting = false;
    let timer: NodeJS.Timeout;

    const type = () => {
      const fullText = list[currentIdx];
      
      if (isDeleting) {
        setAnimatedPlaceholder(fullText.substring(0, currentCharIdx - 1));
        currentCharIdx--;
      } else {
        setAnimatedPlaceholder(fullText.substring(0, currentCharIdx + 1));
        currentCharIdx++;
      }

      if (!isDeleting && currentCharIdx === fullText.length) {
        // Pause at the end of typing - 700ms longer than before (2200 + 700 = 2900)
        timer = setTimeout(() => {
          isDeleting = true;
          type();
        }, 2900);
      } else if (isDeleting && currentCharIdx === 0) {
        isDeleting = false;
        currentIdx = (currentIdx + 1) % list.length;
        timer = setTimeout(type, 300);
      } else {
        const speed = isDeleting ? 10 : 25;
        timer = setTimeout(type, speed);
      }
    };

    type();
    return () => clearTimeout(timer);
  }, []);

  const handleGenerateNudge = async () => {
    if (!nudgeDescription || isGenerating) return;

    setIsGenerating(true);
    setGeneratedNudge(null);
    setGeneratedImage(null); // Clear previous image
    setIsEditingNudge(false);

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('Gemini API key is missing. Please ensure it is set in your environment.');
      }
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a specialist in 'Gentle Nudges'. Your goal is to help people rewrite awkward, rude, or blunt messages into incredibly gentle, empathetic, and effective "Gentle Nudges".

Original message or situation: "${nudgeDescription}"
Requested tone: "${nudgeStyle}"

Rewrite the input into a "Corrected Version" that is short (under 200 characters), extremely kind, and nudges the person toward better behavior. Make it sound like a natural, helpful human suggestion, not an AI.`,
      });

      const nudge = response.text?.trim()?.replace(/^["']|["']$/g, '')?.replace(/^\*\*Corrected Version:\*\*\s*/i, '');
      if (nudge) {
        setGeneratedNudge(nudge);
        // Automatically trigger image generation
        await handleGenerateImage(nudge);
      }
    } catch (error) {
      console.error('Nudge generation error:', error);
      const msg = error instanceof Error ? error.message : 'Unknown error';
      alert(`Failed to generate nudge: ${msg}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateImage = async (nudge: string): Promise<string | null> => {
    if (!nudge || isGeneratingImage) return null;

    setIsGeneratingImage(true);
    setGeneratedImage(null);

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('Gemini API key is missing.');
      }
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      let stylePrompt = '';
      if (imageStyle === '3D (Disney-inspired)') {
        stylePrompt = '3D render, Disney/Pixar animation style, high quality 3D character design, professional lighting, soft textures.';
      } else if (imageStyle === 'Hyper-realistic cinematic') {
        stylePrompt = 'Hyper-realistic cinematic style, photorealistic details, cinematic lighting, 8k resolution, highly detailed, dramatic shadows.';
      } else if (imageStyle === 'Stroke illustration') {
        stylePrompt = 'Stroke illustration, hand-drawn sketchy style, artistic linework, expressive gestures, clean strokes.';
      }

      let colorPrompt = '';
      if (colorPalette === 'Black & White') {
        colorPrompt = 'Monochrome, black and white, grayscale, high contrast.';
      } else if (colorPalette === 'Warm (Red, Orange, Brown)') {
        colorPrompt = 'Warm color palette with deep reds, oranges, and earthy browns.';
      } else if (colorPalette === 'Cool (Blue, Gray, Purple)') {
        colorPrompt = 'Cool color palette with serene blues, grays, and deep purples.';
      } else if (colorPalette === 'Fresh (Green, Lavender, Lemon)') {
        colorPrompt = 'Fresh and vibrant color palette with greens, lavender, and citrus lemon tones.';
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            {
              text: `Delightful illustration representing this situation: "${nudgeDescription.trim()}". The main character should be a ${gender.toLowerCase()} person. Overall style: ${stylePrompt}. Colors: ${colorPrompt}. Constraints: Clean white or simple background, no clutter, clear focal point. The mood should be joyful, kind, and helpful. No text in the image.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "4:3"
          }
        }
      });

      if (response.candidates && response.candidates.length > 0 && response.candidates[0].content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const b64 = `data:image/png;base64,${part.inlineData.data}`;
            setGeneratedImage(b64);
            return b64;
          }
        }
      }
      
      console.warn('Image generation response did not contain image data:', response);
      return null;
    } catch (error) {
      console.error('Image generation error:', error);
      return null;
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const allFilteredBehaviors = useMemo(() => {
    return BEHAVIORS.filter(behavior => {
      const matchesCategory = activeCategory === 'All' || behavior.category === activeCategory;
      const matchesSearch = behavior.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           behavior.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           behavior.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const visibleBehaviors = useMemo(() => {
    return allFilteredBehaviors.slice(0, visibleCount);
  }, [allFilteredBehaviors, visibleCount]);

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setVisibleCount(21);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setVisibleCount(21);
  };

  const loadMore = () => {
    setVisibleCount(prev => prev + 21);
  };

  const handleShare = (behavior: Behavior) => {
    setSelectedBehavior(behavior);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen text-black selection:bg-burgundy/10 selection:text-burgundy relative">
      {/* Background SVG */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden print:hidden flex items-center justify-center">
        <img 
          src={backgroundImage} 
          alt="" 
          className="min-w-full min-h-full object-cover scale-110 opacity-80" 
        />
      </div>
      <div className="print:hidden">
        <Header />
        
        <main className="pt-20 pb-16 max-w-[1440px] mx-auto overflow-hidden">
        {/* Hero Section */}
        <section className="px-6 md:px-12 mb-10 grid grid-cols-1 gap-10 items-center">
          {/* Splash Section: Vision */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center text-center space-y-3"
          >
            <h2 className="font-lora text-2xl md:text-4xl weight-500 text-[#631100] tracking-tight pt-16 md:pt-5">
              Help others improve with gentle nudge!
            </h2>
            <p className="caption2 weight-400 text-black/40 max-w-2xl mx-auto">
              Spotted something off? Generate a kind nudge and send it anonymously.
            </p>
          </motion.div>

          {/* AI Tool */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col"
          >
            <div className="flex flex-col gap-8">
              {/* Main Interaction Area */}
              <div className="flex flex-col lg:flex-row gap-10 items-stretch lg:w-[75%] mx-auto w-full">
                
                {/* Left Panel: Input Controls */}
                <div className="flex-1 flex flex-col gap-5">
                  <div className="relative h-[128px]">
                    <textarea
                      value={nudgeDescription}
                      onChange={(e) => setNudgeDescription(e.target.value.slice(0, 230))}
                      placeholder={animatedPlaceholder}
                      className="w-full h-full bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] p-6 text-[14px] leading-[21px] font-normal font-sans focus:ring-1 focus:ring-tomato/20 transition-all outline-none resize-none placeholder:text-[#C2C2C2]"
                    />
                    <div className="absolute bottom-4 right-6 caption1 text-black/20">
                      {nudgeDescription.length}/230
                    </div>
                  </div>

                  {/* Tone Selection */}
                  <div className="bg-white p-1.5 rounded-[0.6rem] flex gap-1 border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)]">
                    {(['Polite', 'Friendly', 'Encouraging', 'Direct'] as const).map((style) => (
                      <button
                        key={style}
                        onClick={() => setNudgeStyle(style)}
                        className={cn(
                          "flex-1 py-3 rounded-[0.4rem] text-xs font-medium transition-all active:scale-95",
                          nudgeStyle === style 
                            ? "bg-banana text-black shadow-sm" 
                            : "text-black/40 hover:bg-black/5 hover:text-black/60"
                        )}
                      >
                        {style}
                      </button>
                    ))}
                  </div>

                  {/* Gender Selection */}
                  <div className="relative group">
                    <select 
                      value={gender}
                      onChange={(e) => setGender(e.target.value as any)}
                      className="w-full bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] px-6 py-4 text-sm font-medium focus:ring-0 outline-none appearance-none cursor-pointer hover:bg-white transition-all text-black/60"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-black/20">
                      <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 1L6 6L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </div>
                  </div>

                  {/* Style and Color */}
                  <div className="space-y-4">
                    <p className="caption1 font-semibold text-black/40 px-1">Image style and color</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <select 
                          value={imageStyle}
                          onChange={(e) => setImageStyle(e.target.value as any)}
                          className="w-full bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] px-6 py-4 text-xs font-medium focus:ring-0 outline-none appearance-none cursor-pointer text-black/60"
                        >
                          <option value="3D (Disney-inspired)">3D (Disney style)</option>
                          <option value="Hyper-realistic cinematic">Hyper-realistic</option>
                          <option value="Stroke illustration">Stroke art</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20 pointer-events-none" />
                      </div>
                      <div className="relative">
                        <select 
                          value={colorPalette}
                          onChange={(e) => setColorPalette(e.target.value as any)}
                          className="w-full bg-white border border-[#8D8A84]/20 shadow-[0_0_18px_rgba(0,0,0,0.08)] rounded-[0.6rem] px-6 py-4 text-xs font-medium focus:ring-0 outline-none appearance-none cursor-pointer text-black/60"
                        >
                          <option value="Warm (Red, Orange, Brown)">Warm</option>
                          <option value="Cool (Blue, Gray, Purple)">Cool</option>
                          <option value="Fresh (Green, Lavender, Lemon)">Fresh</option>
                          <option value="Black & White">B&W</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateNudge}
                    disabled={!nudgeDescription || isGenerating}
                    className={cn(
                      "w-full py-5 accent-button rounded-[0.6rem] font-bold text-sm transition-all mt-4",
                      isGenerating ? "animate-pulse opacity-70" : ""
                    )}
                  >
                    {isGenerating ? "Generating..." : "Generate"}
                  </button>
                </div>

                {/* Right Panel: Preview Card */}
                <div className="w-full lg:w-[43%] flex flex-col bg-white rounded-[1.5rem] p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] border border-[#efefef] ml-0">
                  <div className="relative aspect-[3/2] rounded-[0.75rem] bg-[#F7F1E9] overflow-hidden flex items-center justify-center group mb-6">
                    <AnimatePresence mode="wait">
                      {(isGenerating || isGeneratingImage) ? (
                        <motion.div
                          key="generating"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#F7F1E9]"
                        >
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                          >
                            <Sparkles size={32} className="text-[#D0C1B0]" />
                          </motion.div>
                        </motion.div>
                      ) : generatedImage ? (
                        <motion.img
                          key="art"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          src={generatedImage}
                          alt="Illustration"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      ) : generatedNudge ? (
                        <motion.div
                          key="ready"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#F7F1E9]"
                        >
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                          >
                            <Sparkles size={32} className="text-[#D0C1B0]" />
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
                    </AnimatePresence>
                    
                    {generatedImage && (
                      <button 
                        onClick={() => handleGenerateImage(generatedNudge || nudgeDescription)}
                        className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full text-black shadow-sm hover:scale-110 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <motion.div animate={isGeneratingImage ? { rotate: 360 } : {}} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                        </motion.div>
                      </button>
                    )}
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <textarea
                          ref={nudgeOutputRef}
                          readOnly={!isEditingNudge || !generatedNudge}
                          value={generatedNudge || "Hey, please don’t talk loudly on the phone in public spaces."}
                          onBlur={() => setIsEditingNudge(false)}
                          onChange={(e) => {
                            const val = e.target.value;
                            setGeneratedNudge(val);
                            if (isModalOpen && selectedBehavior?.id.startsWith('custom-')) {
                              setSelectedBehavior(prev => prev ? { ...prev, description: val } : null);
                            }
                          }}
                          className={cn(
                            "w-full bg-transparent border-none p-0 text-[16px] font-normal text-black leading-[24px] outline-none resize-none min-h-[80px] transition-all",
                            !generatedNudge && "text-[#afafaf]",
                            isEditingNudge && "bg-black/5 rounded p-2"
                          )}
                        />
                      </div>
                      <button 
                        onClick={() => {
                          setIsEditingNudge(true);
                          setTimeout(() => nudgeOutputRef.current?.focus(), 0);
                        }}
                        className={cn(
                          "mt-1 cursor-pointer transition-colors",
                          isEditingNudge ? "text-tomato" : "text-black/20 hover:text-black/40"
                        )}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                      </button>
                    </div>

                    <div className="pt-4 mt-auto">
                      <p className="text-[14px] font-normal text-[#A7A7A7] mb-4">100% Anonymous Delivery Guaranteed</p>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex bg-[#F7F4F0]/80 backdrop-blur-sm rounded-[0.5rem] p-1.5 h-12 flex-1 flex-shrink-0 border border-black/5 items-center">
                          {[
                            { id: 'Share', icon: Share2, label: 'Share' },
                            { id: 'QR code', icon: QrCode, label: 'QR' },
                            { id: 'Print', icon: Printer, label: 'Print' }
                          ].map((tab) => (
                            <button
                              key={tab.id}
                              onClick={() => setOutputTab(tab.id as any)}
                              className={cn(
                                "flex-1 h-[36px] rounded-[0.35rem] flex items-center justify-center transition-all relative group/tab",
                                outputTab === tab.id 
                                  ? "bg-white shadow-[0_2px_10px_-3px_rgba(0,0,0,0.1)] text-black" 
                                  : "text-black/30 hover:text-black/60"
                              )}
                              title={tab.label}
                            >
                              <tab.icon size={16} />
                              {outputTab === tab.id && (
                                <motion.div 
                                  layoutId="activeTab"
                                  className="absolute inset-0 bg-white rounded-[0.35rem] -z-10"
                                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                              )}
                            </button>
                          ))}
                        </div>
                        <button 
                          disabled={!generatedNudge}
                          onClick={() => {
                            if (outputTab === 'Share') {
                              const behavior: Behavior = {
                                id: 'custom-' + Date.now(),
                                title: 'Gentle Nudge',
                                category: 'Personal',
                                description: generatedNudge || '',
                                thumbnail: generatedImage || 'https://images.unsplash.com/photo-1543269664-7eef42226a21?auto=format&fit=crop&q=80&w=800',
                                type: 'image'
                              };
                              handleShare(behavior);
                            } else if (outputTab === 'QR code') {
                              handleDownloadQR();
                            } else if (outputTab === 'Print') {
                              handlePrint();
                            }
                          }}
                          className="flex-1 h-12 flex items-center justify-center bg-white border border-black shadow-sm rounded-[0.4rem] font-normal text-[14px] text-black hover:bg-black hover:text-white transition-all disabled:opacity-30"
                        >
                          {outputTab === 'Share' ? 'Share' : outputTab === 'QR code' ? 'Get QR code' : 'Print'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Hidden QR Code for downloading */}
        <div className="hidden">
          <QRCodeCanvas 
            ref={qrRef}
            value={generatedNudge ? (() => {
              const base = `${window.location.origin}/preview?n=${encodeURIComponent(generatedNudge)}`;
              // Only include image if it's a reasonably short URL (not a massive data URL)
              if (generatedImage && !generatedImage.startsWith('data:') && generatedImage.length < 500) {
                return `${base}&i=${encodeURIComponent(generatedImage)}`;
              }
              return base;
            })() : ''}
            size={512}
            level="L"
            includeMargin={true}
          />
        </div>

        <FilterBar 
          activeCategory={activeCategory} 
          onCategoryChange={handleCategoryChange} 
          searchTerm={searchQuery}
          onSearchChange={handleSearchChange}
        />

        <Gallery 
          behaviors={visibleBehaviors} 
          onShare={handleShare} 
        />
        
        {visibleCount < allFilteredBehaviors.length && (
          <div className="flex justify-center mt-16 pb-16">
            <button 
              onClick={loadMore}
              className="w-[190px] h-[61px] bg-white border border-black text-black text-[16px] font-normal transition-all active:scale-95 rounded-[12.6px] flex items-center justify-center"
            >
              Load More
            </button>
          </div>
        )}
      </main>

        <ShareModal 
          behavior={selectedBehavior} 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
        />
      </div>

      {/* Print Only View */}
      <div className="print-only hidden print:flex fixed inset-0 bg-white z-[9999] items-center justify-center p-0 m-0 overflow-hidden">
        <div className="flex flex-col items-center justify-center w-full h-full max-w-[210mm] mx-auto text-center p-[20mm]">
          <div className="flex flex-col items-center justify-center gap-12 w-full">
            {generatedImage && (
              <div className="w-full aspect-[3/2] overflow-hidden rounded-[1rem] border border-black/5 shadow-sm">
                <img src={generatedImage} alt="Nudge Art" className="w-full h-full object-cover" />
              </div>
            )}
            
            <div className="space-y-10 w-full">
              <div className="flex items-center justify-center gap-4 opacity-30">
                <span className="h-[1px] w-12 bg-black" />
                <p className="text-[10px] font-bold uppercase tracking-[0.4em]">A Gentle Nudge</p>
                <span className="h-[1px] w-12 bg-black" />
              </div>

              <h1 className="text-4xl md:text-5xl font-serif font-medium leading-relaxed text-balance italic px-4">
                "{generatedNudge}"
              </h1>

              <div className="pt-16 flex flex-col items-center gap-4 opacity-20">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em]">gentlenudge.vercel.app</p>
                <p className="text-[9px] font-medium">Kindness is blooming</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewPage() {
  const [searchParams] = useSearchParams();
  const nudge = searchParams.get('n') || '';
  const image = searchParams.get('i') || undefined;

  return <QrcodePreview nudge={nudge} imageUrl={image} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Generator />} />
      <Route path="/preview" element={<PreviewPage />} />
    </Routes>
  );
}

