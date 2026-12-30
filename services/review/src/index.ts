import { fileURLToPath } from 'node:url';

/** The review page. services/api/app/staff_main.py serves it, on this PC only. */
export const publicFolder = fileURLToPath(new URL('../public/', import.meta.url));
