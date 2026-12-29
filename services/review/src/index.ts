import { fileURLToPath } from 'node:url';

/** Static page folder. A server is added in Phase 7. */
export const publicFolder = fileURLToPath(new URL('../public/', import.meta.url));
