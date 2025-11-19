import { useState } from 'react';
import { FloatingBox } from './FloatingBox';
import { useNotes } from '../hooks/useNotes';
import { formatPrettyDate } from '../utils/dateFormat';

export function NotesBox() {
    const { notes, loading, addNote, editNote, removeNote } = useNotes();
    const [newNoteContent, setNewNoteContent] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState('');

    const handleAddNote = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newNoteContent.trim()) return;

        try {
            await addNote(newNoteContent);
            setNewNoteContent('');
        } catch (err) {
            console.error('Failed to add note:', err);
        }
    };

    const startEditing = (id: number, content: string) => {
        setEditingId(id);
        setEditContent(content);
    };

    const saveEdit = async (id: number) => {
        if (!editContent.trim()) return;

        try {
            await editNote(id, editContent);
            setEditingId(null);
            setEditContent('');
        } catch (err) {
            console.error('Failed to edit note:', err);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await removeNote(id);
        } catch (err) {
            console.error('Failed to delete note:', err);
        }
    };

    if (loading) {
        return (
            <FloatingBox className="notes-box" title="Notes">
                <div className="pulse text-secondary">Loading notes...</div>
            </FloatingBox>
        );
    }

    return (
        <FloatingBox className="notes-box" title="Notes">
            <form onSubmit={handleAddNote} style={{ marginBottom: 'var(--spacing-md)', flexShrink: 0 }}>
                <textarea
                    className="editable-text"
                    placeholder="Add a new note..."
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    rows={3}
                    style={{ marginBottom: 'var(--spacing-sm)' }}
                />
                <button type="submit" disabled={!newNoteContent.trim()}>
                    Add Note
                </button>
            </form>

            <div className="box-content">
                <div className="item-list">
                    {notes.length === 0 ? (
                        <p className="text-secondary">No notes yet. Add one above!</p>
                    ) : (
                        notes.map((note) => (
                            <div key={note.id} className="item-wrapper">
                                {editingId === note.id ? (
                                    <div>
                                        <textarea
                                            className="editable-text"
                                            value={editContent}
                                            onChange={(e) => setEditContent(e.target.value)}
                                            rows={3}
                                            autoFocus
                                            onBlur={() => saveEdit(note.id)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && e.metaKey) {
                                                    saveEdit(note.id);
                                                }
                                                if (e.key === 'Escape') {
                                                    setEditingId(null);
                                                    setEditContent('');
                                                }
                                            }}
                                        />
                                        <div style={{ marginTop: 'var(--spacing-xs)', display: 'flex', gap: 'var(--spacing-xs)' }}>
                                            <button onClick={() => saveEdit(note.id)} className="secondary">
                                                Save
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setEditingId(null);
                                                    setEditContent('');
                                                }}
                                                className="secondary"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="item item-bordered">
                                            <p className="note-content" style={{ margin: 0 }}>{note.content}</p>
                                        </div>
                                        <div className="item-actions">
                                            <button
                                                onClick={() => startEditing(note.id, note.content)}
                                                className="secondary icon-only"
                                                title="Edit"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                onClick={() => handleDelete(note.id)}
                                                className="secondary icon-only"
                                                title="Delete"
                                            >
                                                🗑️
                                            </button>
                                            <span className="text-secondary item-timestamp">
                                                {formatPrettyDate(note.updated_at)}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </FloatingBox>
    );
}
