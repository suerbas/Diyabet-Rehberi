import React, { lazy } from 'react';

const RELOAD_KEY = 'chunk-reload';

/*
 * After a new deploy, a tab opened earlier still asks for the previous build's
 * page files, which no longer exist on the server. When such a load fails,
 * reload the page once to pick up the current build; if it still fails, the
 * error reaches PageErrorBoundary.
 */
export const lazyPage = <T extends React.ComponentType<any>>(load: () => Promise<{ default: T }>) =>
  lazy(async () => {
    try {
      const mod = await load();
      sessionStorage.removeItem(RELOAD_KEY);
      return mod;
    } catch (err) {
      if (!sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, '1');
        window.location.reload();
        return new Promise<{ default: T }>(() => {}); // wait for the reload
      }
      throw err;
    }
  });

type BoundaryProps = { children: React.ReactNode; resetKey?: string };
type BoundaryState = { failed: boolean };

export class PageErrorBoundary extends React.Component<BoundaryProps, BoundaryState> {
  // The project has no @types/react, so the inherited members are declared here
  declare readonly props: BoundaryProps;
  declare setState: (s: BoundaryState) => void;
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev: { resetKey?: string }) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="max-w-5xl mx-auto px-4 py-24" role="alert">
        <p className="text-2xl font-black mb-2">Sayfa yüklenemedi</p>
        <p className="text-slate-700 mb-6">Site güncellenmiş olabilir veya bağlantı kesilmiş olabilir. Sayfayı yenileyin.</p>
        <button onClick={() => { sessionStorage.removeItem(RELOAD_KEY); window.location.reload(); }}
          className="bg-primary px-6 py-3 font-bold border-[3px] border-black shadow-sm">
          Sayfayı yenile
        </button>
      </div>
    );
  }
}
