import { serve } from '@hono/node-server';
import './_app_init.ts';
import { app } from './app.ts';
import { serverPort } from './common/env.ts';
import { initializeServices } from './common/initialize.ts';

(async () => {
    await initializeServices();
    serve({ port: serverPort, fetch: app.fetch }, (info) => {
        console.log(`Listening on http://localhost:${info.port}`);
    });
})();
