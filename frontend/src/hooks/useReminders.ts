import { useState, useEffect, useCallback } from 'react';
import { type Reminder, getReminders, createReminder, updateReminder, deleteReminder } from '../utils/api';

export function useReminders() {
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch reminders on mount
    const fetchReminders = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getReminders();
            setReminders(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch reminders');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReminders();
    }, [fetchReminders]);

    // Create reminder with optimistic update
    const addReminder = useCallback(async (content: string) => {
        const tempId = Date.now();
        const tempReminder: Reminder = {
            id: tempId,
            content,
            completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        // Optimistic update
        setReminders((prev) => [tempReminder, ...prev]);

        try {
            const newReminder = await createReminder(content);
            // Replace temp reminder with real reminder
            setReminders((prev) =>
                prev.map((reminder) => (reminder.id === tempId ? newReminder : reminder))
            );
        } catch (err) {
            // Rollback on error
            setReminders((prev) => prev.filter((reminder) => reminder.id !== tempId));
            setError(err instanceof Error ? err.message : 'Failed to create reminder');
            throw err;
        }
    }, []);

    // Update reminder with optimistic update
    const editReminder = useCallback(async (
        id: number,
        updates: { content?: string; completed?: boolean }
    ) => {
        // Store old reminders for rollback
        const oldReminders = [...reminders];

        // Optimistic update
        setReminders((prev) =>
            prev.map((reminder) =>
                reminder.id === id
                    ? { ...reminder, ...updates, updated_at: new Date().toISOString() }
                    : reminder
            )
        );

        try {
            const updatedReminder = await updateReminder(id, updates);
            // Update with server response
            setReminders((prev) =>
                prev.map((reminder) => (reminder.id === id ? updatedReminder : reminder))
            );
        } catch (err) {
            // Rollback on error
            setReminders(oldReminders);
            setError(err instanceof Error ? err.message : 'Failed to update reminder');
            throw err;
        }
    }, [reminders]);

    // Toggle completed status
    const toggleReminder = useCallback(async (id: number, completed: boolean) => {
        await editReminder(id, { completed });
    }, [editReminder]);

    // Delete reminder with optimistic update
    const removeReminder = useCallback(async (id: number) => {
        // Store old reminders for rollback
        const oldReminders = [...reminders];

        // Optimistic update
        setReminders((prev) => prev.filter((reminder) => reminder.id !== id));

        try {
            await deleteReminder(id);
        } catch (err) {
            // Rollback on error
            setReminders(oldReminders);
            setError(err instanceof Error ? err.message : 'Failed to delete reminder');
            throw err;
        }
    }, [reminders]);

    return {
        reminders,
        loading,
        error,
        addReminder,
        editReminder,
        toggleReminder,
        removeReminder,
        refresh: fetchReminders,
    };
}
