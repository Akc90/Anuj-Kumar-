import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../hooks/useNotes';
import { Note } from '../types';
import { NoteEditor } from '../components/notes/NoteEditor';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Pin, Lock, Search, Filter, Folder, MoreVertical } from 'lucide-react';
import { formatDate } from '../lib/utils';

export const Notes = () => {
  const { user } = useAuth();
  const { notes, addNote, updateNote, deleteNote, togglePin } = useNotes(user?.uid);
  const [editingNote, setEditingNote] = useState<Partial<Note> | null>(null);
  const [search, setSearch] = useState('');
  const [pinEntry, setPinEntry] = useState<Note | null>(null);
  const [pinInput, setPinInput] = useState('');

  const handleNoteClick = (note: Note) => {
    if (note.isLocked) {
      setPinEntry(note);
    } else {
      setEditingNote(note);
    }
  };

  const verifyPin = () => {
    if (pinInput === '0000') {
      setEditingNote(pinEntry);
      setPinEntry(null);
      setPinInput('');
    } else {
      setPinInput('');
    }
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-white/40">My Memory</h1>
        <button 
          onClick={() => setEditingNote({ title: '', content: '' })}
          className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-500/20 active:scale-95 transition"
        >
          <Plus size={24} />
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-3.5 text-white/20" size={18} />
        <input 
          type="text" 
          placeholder="Neural Search..."
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition font-medium placeholder:text-white/10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AnimatePresence>
          {filteredNotes.map((note) => (
            <motion.div
              layout
              key={note.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={() => handleNoteClick(note)}
              className="group relative bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-3xl p-6 hover:border-indigo-500/50 transition cursor-pointer overflow-hidden"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-white/90 line-clamp-1 flex-1 text-sm uppercase tracking-tight">{note.title || 'Untitled'}</h3>
                <div className="flex gap-2">
                  {note.pinned && <Pin size={14} className="text-indigo-400 fill-indigo-400" />}
                  {note.isLocked && <Lock size={14} className="text-yellow-500" />}
                </div>
              </div>
              <p className="text-xs text-white/40 line-clamp-2 mb-6 leading-relaxed font-medium">
                {note.isLocked ? '•••• •••• •••• ••••' : (note.content || 'Memory node is empty...')}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {note.tags?.slice(0, 2).map(tag => (
                    <span key={tag} className="text-[10px] font-bold text-indigo-400">#{tag}</span>
                  ))}
                </div>
                <span className="text-[10px] text-gray-500">{formatDate(note.updatedAt)}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {pinEntry && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6"
        >
          <div className="w-full max-w-xs bg-slate-900 border border-white/10 rounded-3xl p-8 text-center">
            <Lock className="mx-auto mb-4 text-yellow-500" size={32} />
            <h2 className="text-lg font-bold mb-1 uppercase tracking-widest text-white/80">Secured Note</h2>
            <p className="text-[10px] text-white/30 mb-6 uppercase tracking-widest font-black">Enter 4-Digit PIN</p>
            <input 
              type="password" 
              maxLength={4}
              autoFocus
              className="w-full bg-white/5 border border-white/10 rounded-xl py-4 text-center text-2xl font-black tracking-[1em] focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-6"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              onKeyUp={(e) => e.key === 'Enter' && verifyPin()}
            />
            <div className="flex gap-2">
              <button onClick={() => setPinEntry(null)} className="flex-1 py-3 text-xs font-bold text-white/40 uppercase tracking-widest">Cancel</button>
              <button onClick={verifyPin} className="flex-1 py-3 bg-indigo-600 rounded-xl text-xs font-bold uppercase tracking-widest">Verify</button>
            </div>
          </div>
        </motion.div>
      )}

      {editingNote && (
        <NoteEditor
          note={editingNote}
          onClose={() => setEditingNote(null)}
          onSave={(data) => {
            if (editingNote.id) {
              updateNote(editingNote.id, data);
            } else {
              addNote(data);
            }
            setEditingNote(null);
          }}
          onDelete={editingNote.id ? (id) => {
            deleteNote(id);
            setEditingNote(null);
          } : undefined}
        />
      )}
    </div>
  );
};
