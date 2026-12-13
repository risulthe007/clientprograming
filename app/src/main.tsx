import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ApiError } from './api';
import './style.css';
import './e3.css';
import App from './App';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The lineup changes rarely, so one minute old is fine.
      staleTime: 60_000,
      // Retry only when the server is busy (429) or has a problem (5xx).
      retry: (failureCount, error) =>
        error instanceof ApiError &&
        (error.status === 429 || error.status >= 500) &&
        failureCount < 3,
      // Wait as long as Retry-After says, otherwise 1 s, 2 s, 4 s.
      retryDelay: (attempt, error) =>
        error instanceof ApiError && error.retryAfter
          ? error.retryAfter * 1000
          : Math.min(1000 * 2 ** attempt, 30_000),
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <App />
      </HashRouter>
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
);