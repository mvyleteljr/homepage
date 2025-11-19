import { useState, useEffect, useCallback } from 'react';
import { type Note, getNotes, createNote, updateNote, deleteNote } from '../utils/api';

export function useNotes() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch notes on mount
    const fetchNotes = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getNotes();
            setNotes(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch notes');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    // Create note with optimistic update
    const addNote = useCallback(async (content: string) => {
        const tempId = Date.now();
        const tempNote: Note = {
            id: tempId,
            content,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        // Optimistic update
        setNotes((prev) => [tempNote, ...prev]);

        try {
            const newNote = await createNote(content);
            // Replace temp note with real note
            setNotes((prev) =>
                prev.map((note) => (note.id === tempId ? newNote : note))
            );
        } catch (err) {
            // Rollback on error
            setNotes((prev) => prev.filter((note) => note.id !== tempId));
            setError(err instanceof Error ? err.message : 'Failed to create note');
            throw err;
        }
    }, []);

    // Update note with optimistic update
    const editNote = useCallback(async (id: number, content: string) => {
        // Store old note for rollback
        const oldNotes = [...notes];

        // Optimistic update
        setNotes((prev) =>
            prev.map((note) =>
                note.id === id
                    ? { ...note, content, updated_at: new Date().toISOString() }
                    : note
            )
        );

        try {
            const updatedNote = await updateNote(id, content);
            // Update with server response
            setNotes((prev) =>
                prev.map((note) => (note.id === id ? updatedNote : note))
            );
        } catch (err) {
            // Rollback on error
            setNotes(oldNotes);
            setError(err instanceof Error ? err.message : 'Failed to update note');
            throw err;
        }
    }, [notes]);

    // Delete note with optimistic update
    const removeNote = useCallback(async (id: number) => {
        // Store old notes for rollback
        const oldNotes = [...notes];

        // Optimistic update
        setNotes((prev) => prev.filter((note) => note.id !== id));

        try {
            await deleteNote(id);
        } catch (err) {
            // Rollback on error
            setNotes(oldNotes);
            setError(err instanceof Error ? err.message : 'Failed to delete note');
            throw err;
        }
    }, [notes]);

    return {
        notes,
        loading,
        error,
        addNote,
        editNote,
        removeNote,
        refresh: fetchNotes,
    };
}
