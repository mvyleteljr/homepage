import { useState, useEffect } from 'react';
import { type WeatherResponse, getWeather } from '../utils/api';

export function useWeather() {
    const [weather, setWeather] = useState<WeatherResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchWeather();
        // Refresh every 30 minutes
        const interval = setInterval(fetchWeather, 30 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const fetchWeather = async () => {
        try {
            setLoading(true);
            const data = await getWeather();
            setWeather(data);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch weather:', err);
            setError('Failed to load weather');
        } finally {
            setLoading(false);
        }
    };

    return { weather, loading, error, refetch: fetchWeather };
}
