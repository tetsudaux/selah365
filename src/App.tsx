import { useEffect } from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/useApp';
import { AppShell } from './components/AppShell';
import { TodayView } from './views/TodayView';
import { RoadmapView } from './views/RoadmapView';
import { ReviewView } from './views/ReviewView';
import { ReflectView } from './views/ReflectView';
import { SettingsView } from './views/SettingsView';

const ROUTE_TITLES = {
  today: 'Today’s Reading — Selah365',
  review: 'Review & Study Hub — Selah365',
  reflect: 'Reflect & Pray — Selah365',
  roadmap: '1-Year Big Story Roadmap — Selah365',
  settings: 'Settings & Portable Backup — Selah365',
};

function SelahRouter() {
  const { route, activeSessionNumber } = useApp();

  useEffect(() => {
    document.title = ROUTE_TITLES[route];
  }, [route]);

  return (
    <AppShell>
      {route === 'today' && <TodayView key={activeSessionNumber} />}
      {route === 'review' && <ReviewView />}
      {route === 'reflect' && <ReflectView />}
      {route === 'roadmap' && <RoadmapView />}
      {route === 'settings' && <SettingsView />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <SelahRouter />
    </AppProvider>
  );
}
