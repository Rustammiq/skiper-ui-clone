'use client';

import React from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { AIPersonalizationProvider } from '@/contexts/AIPersonalizationContext';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      <AIPersonalizationProvider>
        {children}
      </AIPersonalizationProvider>
    </AuthProvider>
  );
}

export default Providers;
