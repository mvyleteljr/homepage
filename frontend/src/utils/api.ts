// Type definitions for API responses
export interface Note {
    id: number;
    content: string;
    created_at: string;
    updated_at: string;
}

export interface Reminder {
    id: number;
    content: string;
    completed: boolean;
    created_at: string;
    updated_at: string;
}

// API error handling
class ApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

// Generic fetch wrapper with error handling
async function apiFetch<T>(
    url: string,
    options?: RequestInit
): Promise<T> {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new ApiError(response.status, errorText || response.statusText);
    }

    // Handle 204 No Content
    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}

// ===== Notes API =====

export async function getNotes(): Promise<Note[]> {
    return apiFetch<Note[]>('/api/notes');
}

export async function createNote(content: string): Promise<Note> {
    return apiFetch<Note>('/api/notes', {
        method: 'POST',
        body: JSON.stringify({ content }),
    });
}

export async function updateNote(id: number, content: string): Promise<Note> {
    return apiFetch<Note>(`/api/notes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ content }),
    });
}

export async function deleteNote(id: number): Promise<void> {
    return apiFetch<void>(`/api/notes/${id}`, {
        method: 'DELETE',
    });
}

// ===== Reminders API =====

export async function getReminders(): Promise<Reminder[]> {
    return apiFetch<Reminder[]>('/api/reminders');
}

export async function createReminder(content: string): Promise<Reminder> {
    return apiFetch<Reminder>('/api/reminders', {
        method: 'POST',
        body: JSON.stringify({ content }),
    });
}

export async function updateReminder(
    id: number,
    updates: { content?: string; completed?: boolean }
): Promise<Reminder> {
    return apiFetch<Reminder>(`/api/reminders/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
    });
}

export async function deleteReminder(id: number): Promise<void> {
    return apiFetch<void>(`/api/reminders/${id}`, {
        method: 'DELETE',
    });
}

export interface WeatherResponse {
    temp: number;
    condition: string;
    description: string;
    icon: string;
    location: string;
    humidity: number;
}

export async function getWeather(): Promise<WeatherResponse> {
    return apiFetch<WeatherResponse>('/api/weather');
}
