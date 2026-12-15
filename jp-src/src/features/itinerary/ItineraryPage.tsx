import { useEffect, useState } from 'react';
import { DesktopFolioView } from './DesktopFolioView';
import { MobileMapFirstView } from './MobileMapFirstView';

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';

function getInitialIsDesktop(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

export function ItineraryPage() {
  const [isDesktop, setIsDesktop] = useState<boolean>(getInitialIsDesktop);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    setIsDesktop(mql.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handleChange);
      return () => mql.removeEventListener('change', handleChange);
    }

    mql.addListener(handleChange);
    return () => mql.removeListener(handleChange);
  }, []);

  return (
    <div className="h-full w-full overflow-hidden">
      {isDesktop ? <DesktopFolioView /> : <MobileMapFirstView />}
    </div>
  );
}

export default ItineraryPage;
