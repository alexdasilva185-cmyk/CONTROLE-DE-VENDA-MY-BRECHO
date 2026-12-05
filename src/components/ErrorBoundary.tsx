import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export async function clearServiceWorkerCachesAndReload(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister().catch(() => false)));
    }
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name).catch(() => false)));
    }
  } catch (err) {
    console.warn('Erro ao limpar cache do Service Worker:', err);
  }
  const url = new URL(window.location.href);
  url.searchParams.set('v', String(Date.now()));
  window.location.replace(url.toString());
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
        ? error
        : 'Erro inesperado ao carregar os dados.';
    return { hasError: true, errorMessage: message };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo): void {
    console.error('Erro capturado pelo ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#071218] text-[#F5F7FA] flex items-center justify-center p-5">
          <div className="w-full max-w-sm rounded-[24px] bg-[#10232B] border border-[#254049] p-6 shadow-2xl space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5CB55]/15 border border-[#F5CB55]/35 text-[#F5CB55]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[16px] font-bold text-[#F5F7FA]">
                Não foi possível abrir esta tela
              </h2>
              <p className="text-[13px] text-[#A7B6C5] leading-relaxed">
                O aplicativo encontrou um dado inconsistente ou uma atualização em andamento. Seus
                dados salvos continuam protegidos.
              </p>
            </div>

            {this.state.errorMessage && (
              <div className="rounded-xl bg-[#0B1A21] border border-[#254049] p-3 text-[11px] font-mono text-[#F87171] break-words text-left max-h-24 overflow-y-auto">
                {this.state.errorMessage}
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="btn-primary-green w-full min-h-[46px] rounded-[14px] text-[13px] font-bold cursor-pointer"
              >
                Tentar novamente
              </button>
              <button
                type="button"
                onClick={() => {
                  void clearServiceWorkerCachesAndReload();
                }}
                className="w-full min-h-[44px] rounded-[14px] bg-[#142A32] hover:bg-[#193540] border border-[#254049] text-[#A7B6C5] hover:text-[#F5F7FA] font-semibold text-[13px] inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Limpar cache e recarregar</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
