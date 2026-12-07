import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CommandPalette } from './CommandPalette';
import { ReadingProgressBar } from '../interactive/ReadingProgressBar';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#161616] text-[#161616] dark:text-[#e5e5e5] antialiased transition-colors">
      <ReadingProgressBar />
      <Navbar />
      <main className="flex-1 w-full">
        {children}
      </main>
      <Footer />
      <CommandPalette />
    </div>
  );
};
