import type { ReactNode } from 'react';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  public?: boolean;
}

// Routes are managed directly in App.tsx with auth guards.
// This file is kept for type-compatibility.
export const routes: RouteConfig[] = [];
