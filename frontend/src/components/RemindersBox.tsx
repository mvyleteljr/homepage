import { useState } from 'react';
import { FloatingBox } from './FloatingBox';
import { useReminders } from '../hooks/useReminders';
import { formatPrettyDate } from '../utils/dateFormat';

export function RemindersBox() {
    const { reminders, loading, addReminder, editReminder, toggleReminder, removeReminder } = useReminders();
    const [newReminderContent, setNewReminderContent] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState('');

    const handleAddReminder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newReminderContent.trim()) return;

        try {
            await addReminder(newReminderContent);
            setNewReminderContent('');
        } catch (err) {
            console.error('Failed to add reminder:', err);
        }
    };

    const handleToggle = async (id: number, currentCompleted: boolean) => {
        try {
            await toggleReminder(id, !currentCompleted);
        } catch (err) {
            console.error('Failed to toggle reminder:', err);
        }
    };

    const startEditing = (id: number, content: string) => {
        setEditingId(id);
        setEditContent(content);
    };

    const saveEdit = async (id: number) => {
        if (!editContent.trim()) return;

        try {
            await editReminder(id, { content: editContent });
            setEditingId(null);
            setEditContent('');
        } catch (err) {
            console.error('Failed to edit reminder:', err);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await removeReminder(id);
        } catch (err) {
            console.error('Failed to delete reminder:', err);
        }
    };

    if (loading) {
        return (
            <FloatingBox className="reminders-box" title="Reminders">
                <div className="pulse text-secondary">Loading reminders...</div>
            </FloatingBox>
        );
    }

    return (
        <FloatingBox className="reminders-box" title="Reminders">
            <form onSubmit={handleAddReminder} style={{ marginBottom: 'var(--spacing-md)', flexShrink: 0 }}>
                <input
                    type="text"
                    className="editable-text"
                    placeholder="Add a reminder..."
                    value={newReminderContent}
                    onChange={(e) => setNewReminderContent(e.target.value)}
                    style={{ marginBottom: 'var(--spacing-sm)' }}
                />
                <button type="submit" disabled={!newReminderContent.trim()}>
                    Add Reminder
                </button>
            </form>

            <div className="box-content">
                <div className="item-list">
                    {reminders.length === 0 ? (
                        <p className="text-secondary">No reminders yet.</p>
                    ) : (
                        reminders.map((reminder) => (
                            <div key={reminder.id} className="item-wrapper">
                                {editingId === reminder.id ? (
                                    <div>
                                        <input
                                            type="text"
                                            className="editable-text"
                                            value={editContent}
                                            onChange={(e) => setEditContent(e.target.value)}
                                            autoFocus
                                            onBlur={() => saveEdit(reminder.id)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    saveEdit(reminder.id);
                                                }
                                                if (e.key === 'Escape') {
                                                    setEditingId(null);
                                                    setEditContent('');
                                                }
                                            }}
                                        />
                                        <div style={{ marginTop: 'var(--spacing-xs)', display: 'flex', gap: 'var(--spacing-xs)' }}>
                                            <button onClick={() => saveEdit(reminder.id)} className="secondary">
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
                                        <div className="item">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={reminder.completed}
                                                    onChange={() => handleToggle(reminder.id, reminder.completed)}
                                                    style={{ cursor: 'pointer' }}
                                                />
                                                <span
                                                    style={{
                                                        flex: 1,
                                                        textDecoration: reminder.completed ? 'line-through' : 'none',
                                                        color: reminder.completed ? 'var(--text-secondary)' : 'var(--text-primary)'
                                                    }}
                                                >
                                                    {reminder.content}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="item-actions">
                                            <button
                                                onClick={() => startEditing(reminder.id, reminder.content)}
                                                className="secondary icon-only"
                                                title="Edit"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                onClick={() => handleDelete(reminder.id)}
                                                className="secondary icon-only"
                                                title="Delete"
                                            >
                                                🗑️
                                            </button>
                                            <span className="text-secondary item-timestamp">
                                                {formatPrettyDate(reminder.updated_at)}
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
