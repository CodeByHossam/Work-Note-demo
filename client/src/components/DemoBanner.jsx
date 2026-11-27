import { useState } from 'react';
import { Info, X } from 'lucide-react';

import { STORAGE_KEYS } from '../services/storage';

export default function DemoBanner() {
  const [visible, setVisible] = useState(
    () => localStorage.getItem(STORAGE_KEYS.bannerDismissed) !== 'true',
  );

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEYS.bannerDismissed, 'true');
    setVisible(false);
  };

  return (
    <aside className="demo-banner">
      <div className="demo-banner-inner">
        <span className="demo-banner-icon"><Info size={16} /></span>
        <p>
          <strong>Demo Mode.</strong> This is a demo — all data stays in this browser.
        </p>
        <button type="button" onClick={dismiss} aria-label="Dismiss demo notice">
          <X size={16} />
        </button>
      </div>
    </aside>
  );
}
