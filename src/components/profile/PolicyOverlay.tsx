import React from 'react';
import { motion } from 'motion/react';
import { X, Shield, FileText, RefreshCw, Mail } from 'lucide-react';

interface PolicyProps {
  onClose: () => void;
  type: 'privacy' | 'terms' | 'refund' | 'disclaimer' | 'contact';
}

export const PolicyOverlay = ({ onClose, type }: PolicyProps) => {
  const content = {
    privacy: {
      title: "Privacy Policy",
      body: "Your data is stored securely in Firebase. We do not sell your personal notes to third parties. AI processing is done using Google Gemini API, and your notes are only shared with the AI for processing your specific requests."
    },
    terms: {
      title: "Terms & Conditions",
      body: "By using AI Secure Notes, you agree to our fair use policy. Premium subscriptions are non-transferable."
    },
    refund: {
      title: "Refund Policy",
      body: "Refunds for premium plans are processed within 7 business days if requested within 24 hours of purchase, provided the AI tokens haven't been heavily consumed."
    },
    disclaimer: {
      title: "Disclaimer",
      body: "AI generated summaries and Q&A are for informational purposes only. AKC Technology is not responsible for any inaccuracies produced by the AI model."
    },
    contact: {
      title: "Contact Us",
      body: "Email: support@akctech.com\nOffice: New Delhi, India"
    }
  };

  const active = content[type];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6"
    >
      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-3xl p-8 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white"><X /></button>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          {type === 'privacy' && <Shield className="text-indigo-400" />}
          {active.title}
        </h2>
        <div className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">
          {active.body}
          <div className="mt-8 pt-8 border-t border-white/5 text-[10px] text-white/30 uppercase tracking-widest">
            Last Updated: April 2024
          </div>
        </div>
      </div>
    </motion.div>
  );
};
