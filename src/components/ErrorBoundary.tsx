import { Component, type ReactNode, type ErrorInfo } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

export class ErrorBoundary extends Component<Props, { error?: Error }> {
    state: { error?: Error } = {};

    static getDerivedStateFromError(error: Error) {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, info);
    }

    render() {
        const { error } = this.state;
        if (!error) return this.props.children;
        if (this.props.fallback) return this.props.fallback;
        return (
            <main className="min-h-screen flex flex-col justify-center max-w-xl mx-auto px-5">
                <h1 className="text-4xl">This page stopped working</h1>
                <p className="mt-4 text-mute">Reloading usually fixes it. If it does not, the full list of sites is still on the browse page.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <button onClick={() => window.location.reload()} className="btn">Reload</button>
                    <a href="/browse" className="btn-quiet">Browse the sites</a>
                </div>
                <details className="mt-8 text-sm text-mute">
                    <summary className="cursor-pointer">Error details</summary>
                    <pre className="mt-2 overflow-auto">{error.message}</pre>
                </details>
            </main>
        );
    }
}
