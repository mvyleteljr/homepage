import { useState, useEffect } from 'react';
import { MobileMessage } from './components/MobileMessage';
import { NotesBox } from './components/NotesBox';
import { RemindersBox } from './components/RemindersBox';
import { WeatherBox } from './components/WeatherBox';
import './styles/global.css';

function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024 ||
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      setIsMobile(mobile);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    return <MobileMessage />;
  }

  return (
    <div className="homepage-grid">
      <NotesBox />
      <RemindersBox />
      <WeatherBox />
    </div>
  );
}

export default App;
