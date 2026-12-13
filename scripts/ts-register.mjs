// Lets `node --test` import .ts files on a Node build without TypeScript support.
// Uses the `typescript` package already installed for `astro check` (no new dependency).
import { register } from 'node:module';
register('./ts-hooks.mjs', import.meta.url);
