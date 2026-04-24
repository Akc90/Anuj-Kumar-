import React, { useState, useRef, useEffect } from 'react';
import { Note } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, Brain, Mic, Camera, Lock, Trash, Pin, Copy, FileOutput } from 'lucide-react';
import { summarizeNote, autoTagNote } from '../../services/gemini';
import Tesseract from 'tesseract.js';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import ReactMarkdown from 'react-markdown';

interface NoteEditorProps {
  note: Partial<Note> | null;
  onClose: () => void;
  onSave: (note: Partial<Note>) => void;
  onDelete?: (id: string) => void;
}

export const NoteEditor = ({ note, onClose, onSave, onDelete }: NoteEditorProps) => {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isOCRing, setIsOCRing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [tags, setTags] = useState<string[]>(note?.tags || []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSummarize = async () => {
    if (!content) return toast.error('Note is empty');
    setIsSummarizing(true);
    const summary = await summarizeNote(content);
    setContent(prev => prev + "\n\n### AI Summary\n" + summary);
    setIsSummarizing(false);
    toast.success('Summary generated!');
  };

  const handleAutoTag = async () => {
    if (!content) return;
    const newTags = await autoTagNote(content);
    setTags(prev => [...new Set([...prev, ...newTags])]);
  };

  const startVoiceToText = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return toast.error('Browser does not support speech recognition');

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsRecording(true);
      toast('Listening...', { icon: '🎙️' });
    };

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result: any) => result.transcript)
        .join('');
      setContent(prev => prev + ' ' + transcript);
    };

    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  const handleOCR = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsOCRing(true);
    try {
      const { data: { text } } = await Tesseract.recognize(file, 'eng');
      setContent(prev => prev + "\n\n" + text);
      toast.success('Text extracted!');
    } catch (err) {
      toast.error('OCR Failed');
    } finally {
      setIsOCRing(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFont("Inter");
    doc.text(title || "Untitled Note", 10, 10);
    const splitContent = doc.splitTextToSize(content, 180);
    doc.text(splitContent, 10, 20);
    doc.save(`${title || 'note'}.pdf`);
  };

  const [isLocked, setIsLocked] = useState(note?.isLocked || false);
  const [isEncrypted, setIsEncrypted] = useState(note?.isEncrypted || false);

  const simulateEncryption = () => {
    if (!content) return;
    if (isEncrypted) {
      try {
        const decrypted = decodeURIComponent(escape(atob(content)));
        setContent(decrypted);
        setIsEncrypted(false);
        toast.success("Note Decrypted");
      } catch (e) {
        toast.error("Decryption Failed");
      }
    } else {
      const encrypted = btoa(unescape(encodeURIComponent(content)));
      setContent(encrypted);
      setIsEncrypted(true);
      toast.success("E2E Encryption Simulated");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        className="bg-slate-900 w-full max-w-2xl h-[90vh] sm:h-[80vh] sm:rounded-3xl border-t sm:border border-white/10 flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-800/50">
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white"><X /></button>
          <div className="flex gap-2">
            <button 
              onClick={() => setIsPreview(!isPreview)} 
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${isPreview ? 'bg-indigo-500 text-white' : 'bg-white/5 text-gray-400'}`}
            >
              {isPreview ? 'Editor' : 'Preview'}
            </button>
            <button onClick={() => onSave({ title, content, tags, isLocked, isEncrypted })} className="p-2 text-indigo-500 hover:bg-indigo-500/10 rounded-lg"><Save /></button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-2 bg-slate-900 border-b border-white/10 flex gap-2 overflow-x-auto no-scrollbar">
          <button onClick={handleSummarize} disabled={isSummarizing} className="toolbar-btn"><Brain size={18} /> {isSummarizing ? '...' : 'Brain'}</button>
          <button onClick={startVoiceToText} className={`toolbar-btn ${isRecording ? 'text-red-500 animate-pulse' : ''}`}><Mic size={18} /> Voice</button>
          <button onClick={() => fileInputRef.current?.click()} disabled={isOCRing} className="toolbar-btn"><Camera size={18} /> {isOCRing ? '...' : 'Scan'}</button>
          <button onClick={simulateEncryption} className={`toolbar-btn ${isEncrypted ? 'border-indigo-500 text-indigo-400' : ''}`}><Shield size={18} /> {isEncrypted ? 'Secured' : 'E2E'}</button>
          <button onClick={() => setIsLocked(!isLocked)} className={`toolbar-btn ${isLocked ? 'text-yellow-500' : ''}`}><Lock size={18} /> {isLocked ? 'Locked' : 'Lock'}</button>
          <button onClick={exportPDF} className="toolbar-btn"><FileOutput size={18} /> Export</button>
          <input type="file" ref={fileInputRef} onChange={handleOCR} hidden accept="image/*" />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950/20">
          <input
            type="text"
            placeholder="Note Title"
            className="w-full bg-transparent text-2xl font-bold mb-4 focus:outline-none placeholder-gray-600"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.map(tag => (
              <span key={tag} className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-md text-[10px] font-bold">#{tag}</span>
            ))}
          </div>

          {isPreview ? (
            <div className="prose prose-invert max-w-none prose-sm">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          ) : (
            <textarea
              placeholder="Start writing..."
              className="w-full h-full bg-transparent resize-none focus:outline-none leading-relaxed text-gray-300 pb-20"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          )}
        </div>

        {/* Actions Bar (Mobile Only Style) */}
        {note?.id && (
          <div className="p-4 border-t border-white/5 bg-slate-900 flex justify-between">
            <button onClick={() => onDelete?.(note.id!)} className="text-red-500/70 text-sm flex items-center gap-2"><Trash size={16} /> Delete Note</button>
          </div>
        )}
      </motion.div>

      <style>{`
        .toolbar-btn {
          @apply flex-shrink-0 flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs font-medium hover:bg-white/10 transition active:scale-95;
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </motion.div>
  );
};
