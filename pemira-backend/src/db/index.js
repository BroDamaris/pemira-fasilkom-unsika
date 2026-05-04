import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema.js';

export function getDB(env) {
	return drizzle(env.D1, { schema });
}
