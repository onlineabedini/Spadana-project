import { routes, type Route } from './routes';

export const getRouteByPath = (path: string): Route | undefined => 
  routes.find(route => route.path === path);

export const isProtectedRoute = (path: string): boolean => 
  getRouteByPath(path)?.protected || false;

export const canAccessRoute = (path: string, isAuthenticated: boolean): boolean => {
  const route = getRouteByPath(path);
  return route ? (!route.protected || isAuthenticated) : false;
};
