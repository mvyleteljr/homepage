import { FloatingBox } from './FloatingBox';
import { useWeather } from '../hooks/useWeather';

export function WeatherBox() {
    const { weather, loading, error } = useWeather();

    if (loading) {
        return (
            <FloatingBox className="weather-box" title="Weather">
                <div className="pulse text-secondary">Loading weather...</div>
            </FloatingBox>
        );
    }

    if (error || !weather) {
        return (
            <FloatingBox className="weather-box" title="Weather">
                <div className="text-secondary">
                    {error || 'Weather unavailable'}
                </div>
            </FloatingBox>
        );
    }

    return (
        <FloatingBox className="weather-box" title="Weather">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                            {Math.round(weather.temp)}°
                        </div>
                        <div className="text-secondary" style={{ textTransform: 'capitalize' }}>
                            {weather.description}
                        </div>
                    </div>
                    <img
                        src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                        alt={weather.description}
                        style={{ width: '64px', height: '64px' }}
                    />
                </div>

                <div style={{ borderTop: '1px solid var(--box-border)', paddingTop: 'var(--spacing-sm)', marginTop: 'var(--spacing-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                        <span className="text-secondary">Location</span>
                        <span>{weather.location}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                        <span className="text-secondary">Humidity</span>
                        <span>{weather.humidity}%</span>
                    </div>
                </div>
            </div>
        </FloatingBox>
    );
}
