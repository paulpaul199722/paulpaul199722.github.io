import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { TripProvider, useTripStore } from './context/TripStore';
import { AppShell } from './components/layout/AppShell';
import { Toast } from './components/ui/Toast';
import { ItineraryPage } from './features/itinerary/ItineraryPage';
import { HotelPickerView } from './features/hotels/HotelPickerView';
import { IndexView } from './features/index/IndexView';
import { ToolkitView } from './features/toolkit/ToolkitView';

function AppContent() {
  const { activeTab } = useTripStore();

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      try {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } catch {
        window.scrollTo(0, 0);
      }
    }
  }, [activeTab]);

  return (
    <>
      <AppShell>
        {activeTab === 'itinerary' && <ItineraryPage />}
        {activeTab === 'hotels' && <HotelPickerView />}
        {activeTab === 'index' && <IndexView />}
        {activeTab === 'toolkit' && <ToolkitView />}
      </AppShell>
      <Toast />
    </>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TripProvider>
        <AppContent />
      </TripProvider>
    </MotionConfig>
  );
}

export default App;
