import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';

export const metadata: Metadata = {
  title: 'AlphaDesk — AI Trading Intelligence',
  description: 'Institutional-grade AI-powered macro trading intelligence platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased" style={{ background: '#050a0f', color: '#e2e8f0' }}>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-y-auto">
              <div
                className="min-h-full"
                style={{
                  background: 'radial-gradient(ellipse at 20% 0%, rgba(0,255,136,0.04) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(0,212,255,0.03) 0%, transparent 60%), #050a0f',
                }}
              >
                {children}
              </div>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
