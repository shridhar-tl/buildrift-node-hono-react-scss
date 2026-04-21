import type { MiddlewareHandler } from 'hono';
import jwt, { type JwtPayload } from 'jsonwebtoken';

import { HttpException, HttpStatusFlags } from '../exception.ts';
import { jwtAudience, jwtIssuer, jwtSecret } from '../common/env.ts';

export const authMiddleware: MiddlewareHandler = async (c, next) => {
    if (!jwtSecret) {
        throw new HttpException(500, HttpStatusFlags.FAILED, 'JWT_SECRET is not configured.');
    }

    const authorization = c.req.header('authorization');
    if (!authorization) {
        throw new HttpException(401, HttpStatusFlags.UNAUTHORIZED, 'Auth token not found.');
    }

    const [prefix, token] = authorization.split(' ');
    if (prefix !== 'Bearer' || !token) {
        throw new HttpException(400, HttpStatusFlags.VALIDATION, 'Bearer token required.');
    }

    let payload: JwtPayload;
    try {
        const verified = jwt.verify(token, jwtSecret, { issuer: jwtIssuer, audience: jwtAudience });
        if (typeof verified === 'string') {
            throw new HttpException(401, HttpStatusFlags.UNAUTHORIZED, 'Invalid token payload.');
        }
        payload = verified;
    } catch (_err) {
        throw new HttpException(401, HttpStatusFlags.UNAUTHORIZED, 'Invalid or expired token.');
    }

    const userId = typeof payload.sub === 'string' ? payload.sub : String(payload.sub ?? '');
    if (!userId) {
        throw new HttpException(401, HttpStatusFlags.UNAUTHORIZED, 'Token is missing subject.');
    }

    const role = typeof payload.role === 'string' ? payload.role : 'user';

    c.set('userId', userId);
    c.set('role', role);
    c.set('tokenPayload', payload as Record<string, unknown>);

    await next();
};

export default authMiddleware;
