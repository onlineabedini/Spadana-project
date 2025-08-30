import React from 'react';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Terms from '../pages/Terms';

export interface Route {
  path: string;
  element: React.ReactNode;
  title: string;
  protected?: boolean;
}

export const routes: Route[] = [
  { path: '/', element: <Home />, title: 'Home' },
  { path: '/login', element: <Login />, title: 'Login' },
  { path: '/register', element: <Register />, title: 'Register' },
  { path: '/terms', element: <Terms />, title: 'Terms' }
];

export const navigationItems = routes.map(({ path, title }) => ({ path, title }));
