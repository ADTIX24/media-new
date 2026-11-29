import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

try {
  const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
  if (desc && desc.get && !desc.set && desc.configurable) {
    let activeFetch = window.fetch.bind(window);
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      enumerable: true,
      get() {
        return activeFetch;
      },
      set(nextFetch: typeof window.fetch) {
        if (typeof nextFetch === 'function') {
          activeFetch = nextFetch;
        }
      },
    });
  }
} catch {
  // Ignore if property descriptor is locked
}

createRoot(document.getElementById('root')!).render(<App />);

