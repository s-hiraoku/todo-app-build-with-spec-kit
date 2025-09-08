import React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    template: '%s | Todo App',
    default: 'Todo App - Simple Task Management',
  },
  description: 'A modern, accessible todo application built with Next.js, TypeScript, and Tailwind CSS. Manage your tasks efficiently with a clean, responsive interface.',
  keywords: ['todo', 'task management', 'productivity', 'Next.js', 'TypeScript'],
  authors: [{ name: 'Todo App' }],
  creator: 'Todo App',
  publisher: 'Todo App',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Todo App',
    title: 'Todo App - Simple Task Management',
    description: 'A modern, accessible todo application built with Next.js, TypeScript, and Tailwind CSS.',
  },
  twitter: {
    card: 'summary',
    title: 'Todo App - Simple Task Management',
    description: 'A modern, accessible todo application built with Next.js, TypeScript, and Tailwind CSS.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'TODO_ADD_GOOGLE_VERIFICATION_ID',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full antialiased`}>
        <div id="root" className="h-full">
          {children}
        </div>
      </body>
    </html>
  );
}
