/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Send, Check } from 'lucide-react';

export default function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('Construct your vision...');
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const generatePrompt = async () => {
    if (!input.trim() || isLoading) return;

    setIsLoading(true);
    setOutput('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Engineer a detailed, high-quality AI prompt for the following task: ${input.trim()}`,
        config: {
          systemInstruction: "You are HALO, a world-class prompt engineer. Output ONLY the engineered prompt. No chatter, no 'Here it is', no conversational filler. Just the prompt text itself, optimized for high-performance LLMs.",
          temperature: 0.3,
        },
      });

      const text = response.text || "Failed to generate prompt.";
      setOutput(text);
      setInput('');
    } catch (error) {
      console.error(error);
      setOutput("System error. Check connection or API configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!output || output === 'Construct your vision...' || isLoading) return;
    navigator.clipboard.writeText(output).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      generatePrompt();
    }
  };

  return (
    <div className="flex flex-col min-h-screen font-sans selection:bg-white/20">
      {/* Header */}
      <header className="p-6 md:p-8 shrink-0">
        <div className="text-xl md:text-2xl font-black tracking-[0.2em] uppercase text-white">
          HALO
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 flex flex-col items-center mb-[240px]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-white/[0.03] backdrop-blur-[30px] p-10 md:p-16 rounded-[24px] max-w-[900px] w-full min-h-[120px] shadow-[0_30px_60px_rgba(0,0,0,0.8)] border border-white/[0.08]"
        >
          {/* Internal Branding */}
          <div className="absolute top-6 left-8 text-[10px] font-extrabold tracking-[0.2em] uppercase text-white/20 select-none">
            HALO ARCHITECT
          </div>

          {/* Copy Button */}
          <AnimatePresence>
            {output && output !== 'Construct your vision...' && !isLoading && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={copyToClipboard}
                className="absolute top-5 right-6 bg-white/10 hover:bg-white/20 border-none rounded-xl px-3.5 py-2 cursor-pointer text-white flex items-center gap-2 text-[10px] font-bold transition-all active:scale-95"
              >
                {isCopied ? <Check size={14} /> : <Copy size={14} />}
                <span>{isCopied ? 'COPIED' : 'COPY'}</span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Output Display */}
          <div className="mt-4">
            {isLoading ? (
              <div className="flex justify-center py-4">
                <div className="text-white/20 text-xs tracking-[0.4em] animate-pulse uppercase">
                  ARCHITECTING...
                </div>
              </div>
            ) : (
              <div className="leading-relaxed whitespace-pre-wrap text-base text-gray-300">
                {output}
              </div>
            )}
          </div>
        </motion.div>
      </main>

      {/* Footer Input Section */}
      <footer className="fixed bottom-0 left-0 w-full z-50">
        <div className="relative w-full">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your idea..."
            className="w-full h-[200px] p-8 pr-20 bg-[#141414]/95 backdrop-blur-[50px] text-white border-t border-white/10 outline-none text-lg resize-none block rounded-t-[35px] shadow-[0_-15px_50px_rgba(0,0,0,0.9)] placeholder:text-white/20 focus:ring-0 transition-all"
          />
          <button
            onClick={generatePrompt}
            disabled={isLoading || !input.trim()}
            className="absolute bottom-6 right-6 bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white border-none rounded-xl w-12 h-12 flex items-center justify-center transition-all active:scale-90"
          >
            <Send size={20} strokeWidth={2.5} />
          </button>
        </div>
      </footer>
    </div>
  );
}
