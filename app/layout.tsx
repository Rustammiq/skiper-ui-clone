import type React from 'react';
import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { ThemeProvider } from '../contexts/ThemeContext';
import { AutomationProvider } from '../components/AutomationProvider';
import Providers from './providers';
import { Toaster } from 'sonner';
import './globals.css';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'v0 App',
  description: 'Created with v0',
  generator: 'v0.app',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' className='dark' suppressHydrationWarning>
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body className='dark'>
        <ThemeProvider>
          <Providers>
            <AutomationProvider>
              {children}
              <Toaster position='top-right' richColors />
            </AutomationProvider>
          </Providers>
        </ThemeProvider>

        {/* WUUNU SNIPPET - DON'T CHANGE THIS (START) */}
        {process.env.NODE_ENV !== 'production' && (
          <>
            <Script id='wuunu-ws' strategy='afterInteractive'>
              {`window.__WUUNU_WS__ = "http://127.0.0.1:53683/";`}
            </Script>
            <Script
              id='wuunu-widget'
              src='https://cdn.jsdelivr.net/npm/@wuunu/widget@0.1?cacheParam=902'
              strategy='afterInteractive'
              crossOrigin='anonymous'
            />
          </>
        )}
        {/* WUUNU SNIPPET - DON'T CHANGE THIS (END) */}
      </body>
    </html>
  );
}
