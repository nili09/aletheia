import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Vedhashala } from './sky/Vedhashala.tsx';
import { consent, startSharing, track } from './share/track.ts';

// Truth, Charts and the engine behind them load only when opened.
const TruthScreen = lazy(() => import('./truth/TruthScreen.tsx'));
const ChartsScreen = lazy(() => import('./birth/ChartsScreen.tsx'));
const BirthScreen = lazy(() => import('./birth/BirthScreen.tsx'));
const Prayogashala = lazy(() => import('./lab/Prayogashala.tsx'));
const Consent = lazy(() => import('./share/Consent.tsx'));
const DataScreen = lazy(() => import('./share/DataScreen.tsx'));
const DevScreen = lazy(() => import('./share/DevScreen.tsx'));

type Screen = 'now' | 'truth' | 'charts' | 'new' | 'lab' | 'data' | 'dev';
const SCREENS: Record<string, Screen> = { '#truth': 'truth', '#charts': 'charts', '#new': 'new', '#lab': 'lab', '#data': 'data', '#dev': 'dev' };
const screenFromLocation = (): Screen => SCREENS[location.hash] ?? 'now';

/**
 * Screens and the browser history: opening a screen pushes an entry, so the system back
 * gesture (Android) or the browser's back button returns to the one before.
 */
export function App() {
  const [screen, setScreen] = useState<Screen>(screenFromLocation);
  // Asked once, before anything is recorded. The developer screen is reachable without it.
  const [asked, setAsked] = useState(() => consent() !== 'unasked');

  // Sharing, if it was agreed to, runs for as long as the app is open.
  useEffect(() => (asked ? startSharing() : undefined), [asked]);

  // Which screen is open is one of the few things recorded, and only ever by name.
  useEffect(() => {
    if (asked) track('screen', screen);
  }, [screen, asked]);

  useEffect(() => {
    const onPop = () => setScreen(screenFromLocation());
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  const open = useCallback((to: Exclude<Screen, 'now'>) => {
    history.pushState({ screen: to }, '', `#${to}`);
    setScreen(to);
  }, []);

  const back = useCallback(() => {
    if ((history.state as { screen?: string } | null)?.screen) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      setScreen('now');
    }
  }, []);

  /** After saving a chart: replace the entry form with the list, so back does not reopen the form. */
  const saved = useCallback(() => {
    history.replaceState({ screen: 'charts' }, '', '#charts');
    setScreen('charts');
  }, []);

  if (!asked && screen !== 'dev') {
    return (
      <Suspense fallback={<main className="page" aria-busy="true" />}>
        <Consent onAnswered={() => setAsked(true)} />
      </Suspense>
    );
  }

  if (screen === 'now') return <Vedhashala onOpenTruth={() => open('truth')} onOpenCharts={() => open('charts')} onOpenLab={() => open('lab')} onOpenData={() => open('data')} />;
  return (
    <Suspense fallback={<main className="page" aria-busy="true" />}>
      {screen === 'truth' && <TruthScreen onClose={back} />}
      {screen === 'charts' && <ChartsScreen onClose={back} onNew={() => open('new')} />}
      {screen === 'new' && <BirthScreen onClose={back} onSaved={saved} />}
      {screen === 'lab' && <Prayogashala onClose={back} />}
      {screen === 'data' && <DataScreen onClose={back} />}
      {screen === 'dev' && <DevScreen onClose={back} />}
    </Suspense>
  );
}
