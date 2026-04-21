import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { HttpException, HttpStatusFlags } from './exception.ts';
import { corsOrigin } from './common/env.ts';

const app = new Hono();

app.use('*', logger());
app.use('*', cors({ origin: corsOrigin }));

app.get('/health', (c) => c.json({ status: HttpStatusFlags.SUCCESS, message: 'ok' }));

app.onError((err, c) => {
    if (err instanceof HttpException) {
        return c.json({ status: err.statusFlag, message: err.message }, err.status as 400);
    }
    console.error('Unhandled error', err);
    return c.json({ status: HttpStatusFlags.FAILED, message: 'Unknown server error.' }, 500);
});

app.notFound((c) => c.json({ status: HttpStatusFlags.NOT_FOUND, message: 'Not Found' }, 404));

export { app };
