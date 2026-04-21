import 'hono';

declare module 'hono' {
    interface ContextVariableMap {
        userId: string;
        role: string;
        tokenPayload: Record<string, unknown>;
    }
}
