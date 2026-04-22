import gymPointLogo from '@/assets/gympoint-logo.png';
import { useEffect, useState } from 'react';


export default function PageLoader({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hideAt = 1200;
    const completeAt = 1800;
    const hideTimer = setTimeout(() => setVisible(false), hideAt);
    const completeTimer = setTimeout(() => onComplete(), completeAt);
    return () => {
      clearTimeout(hideTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`loader-overlay ${!visible ? 'loader-overlay--hidden' : ''}`}
      aria-hidden="true"
    >
      <div className="loader-content">
        <div className="loader-logo-wrap">
          <img
            src={gymPointLogo}
            alt="GymPoint"
            className="loader-logo"
          />
        </div>
        <p className="loader-brand">GymPoint</p>
        <div className="loader-spinner-simple" />
      </div>
    </div>
  );
}
