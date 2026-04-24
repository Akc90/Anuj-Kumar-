import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Note } from '../types';
import toast from 'react-hot-toast';

export const useNotes = (userId: string | undefined) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'notes'),
      where('userId', '==', userId),
      orderBy('pinned', 'desc'),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Note[];
      setNotes(notesData);
      setLoading(false);
    }, (error) => {
      console.error("Notes Fetch Error:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  const addNote = async (note: Partial<Note>) => {
    try {
      await addDoc(collection(db, 'notes'), {
        ...note,
        userId,
        pinned: false,
        isLocked: false,
        isEncrypted: false,
        tags: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      toast.success('Note added');
    } catch (error: any) {
      toast.error('Failed to add note');
    }
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    try {
      await updateDoc(doc(db, 'notes', id), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      toast.error('Failed to update note');
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'notes', id));
      toast.success('Note moved to trash');
    } catch (error: any) {
      toast.error('Failed to delete note');
    }
  };

  const togglePin = async (id: string, currentStatus: boolean) => {
    await updateNote(id, { pinned: !currentStatus });
  };

  return { notes, loading, addNote, updateNote, deleteNote, togglePin };
};
