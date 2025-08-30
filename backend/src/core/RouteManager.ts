import { Application } from 'express';
import authRoutes from '../routes/auth';
import legalRoutes from '../routes/legal';

export class RouteManager {
  public setup(app: Application): void {
    // Mount authentication routes.
    app.use('/auth', authRoutes);

    // Mount legal routes.
    app.use('/legal', legalRoutes);

    // Add health check endpoint.
    app.get('/health', (_req, res) => {
      res.json({ status: 'OK', timestamp: new Date().toISOString() });
    });
  }
}
