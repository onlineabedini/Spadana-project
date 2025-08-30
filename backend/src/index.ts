import { App } from './core/App';
import { ServiceContainer } from './core/ServiceContainer';

async function bootstrap() {
  try {
    // Initialize services.
    const serviceContainer = ServiceContainer.getInstance();
    await serviceContainer.initialize();

    // Initialize and start app.
    const app = new App();
    await app.initialize();
    app.start();
  } catch (error) {
    console.error('Failed to start application:', error);
    process.exit(1);
  }
}

bootstrap();
