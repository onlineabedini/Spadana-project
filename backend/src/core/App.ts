import express, { Express, Application } from 'express';
import swaggerUi from 'swagger-ui-express';
import * as swaggerDoc from '../swagger.json';
import { DatabaseManager } from './DatabaseManager';
import { MiddlewareManager } from './MiddlewareManager';
import { RouteManager } from './RouteManager';
import { Logger } from '../utils/Logger';
import { ErrorHandler } from '../utils/ErrorHandler';
import { config } from '../config';

export class App {
  private app: Express;
  private databaseManager: DatabaseManager;
  private middlewareManager: MiddlewareManager;
  private routeManager: RouteManager;
  private logger: Logger;

  constructor() {
    this.app = express();
    this.databaseManager = new DatabaseManager();
    this.middlewareManager = new MiddlewareManager();
    this.routeManager = new RouteManager();
    this.logger = new Logger();
  }

  public async initialize(): Promise<void> {
    try {
      // Connect to the database.
      await this.databaseManager.connect();

      // Configure middleware.
      this.middlewareManager.setup(this.app);

      // Configure routes.
      this.routeManager.setup(this.app);

      // Configure Swagger documentation.
      this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

      // Configure error handling.
      this.setupErrorHandling();

      this.logger.info('Application initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize application:', error);
      throw error;
    }
  }

  public start(): void {
    const server = this.app.listen(config.port, () => {
      this.logger.info(
        `Server running on port ${config.port} in ${config.isProd ? 'production' : 'development'} mode`
      );
    });

    // Set up graceful shutdown handlers.
    this.setupGracefulShutdown(server);
  }

  private setupErrorHandling(): void {
    // Add global error handler.
    const errorHandler = new ErrorHandler();
    this.app.use(
      (
        err: Error,
        req: express.Request,
        res: express.Response,
        next: express.NextFunction
      ) => {
        errorHandler.handle(err, req, res, next);
      }
    );
  }

  private setupGracefulShutdown(
    server: ReturnType<typeof this.app.listen>
  ): void {
    // Handle SIGTERM for graceful shutdown.
    process.on('SIGTERM', async () => {
      this.logger.info('SIGTERM received. Shutting down gracefully');
      server.close(async () => {
        await this.databaseManager.disconnect();
        process.exit(0);
      });
    });

    // Handle SIGINT for graceful shutdown.
    process.on('SIGINT', async () => {
      this.logger.info('SIGINT received. Shutting down gracefully');
      server.close(async () => {
        await this.databaseManager.disconnect();
        process.exit(0);
      });
    });
  }

  public getApp(): Application {
    return this.app;
  }
}
