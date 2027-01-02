import React from 'react';

interface Props {
  children: React.ReactNode;
  resetKey?: string;
}

interface State {
  error: Error | null;
}

const RELOAD_KEY = 'intrega_chunk_reload_v1';

/**
 * Catches render / lazy-chunk errors so a failed route never blanks the whole app.
 * After a new deploy, a cached index.html may reference chunks that no longer exist;
 * in that case we reload once to pick up the fresh build.
 */
export class RouteErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(error: Error) {
    const isChunkError = /dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError/i.test(
      error.message,
    );
    if (isChunkError) {
      let alreadyReloaded = false;
      try {
        alreadyReloaded = Boolean(sessionStorage.getItem(RELOAD_KEY));
        if (!alreadyReloaded) {
          sessionStorage.setItem(RELOAD_KEY, '1');
        }
      } catch {
        // ignore storage access errors
      }
      if (!alreadyReloaded) {
        window.location.reload();
      }
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-serif text-2xl text-[#141517] dark:text-[#F4F3EF]">This page could not load</h1>
        <p className="text-sm text-[#575652] dark:text-neutral-400 max-w-sm">
          A newer version of Intrega Wings may be available. Please reload to continue.
        </p>
        <button
          type="button"
          onClick={() => {
            try {
              sessionStorage.removeItem(RELOAD_KEY);
            } catch {
              // ignore storage access errors
            }
            window.location.reload();
          }}
          className="h-10 px-5 rounded-[4px] text-sm font-medium bg-[#141517] text-white dark:bg-[#F4F3EF] dark:text-[#141517] cursor-pointer"
        >
          Reload
        </button>
      </div>
    );
  }
}
