import { Application } from 'express';
import express from 'express';
import compression from 'compression';
import { SecurityMiddleware } from '../middleware/SecurityMiddleware';

export class MiddlewareManager {
  public setup(app: Application): void {
    // Enable response compression.
    app.use(compression());

    // Apply security middleware.
    const securityMiddleware = SecurityMiddleware.getInstance();
    securityMiddleware.getSecurityMiddlewares().forEach((middleware) => {
      app.use(middleware);
    });

    // Enable JSON and URL-encoded body parsing.
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
  }
}
