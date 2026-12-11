/* The home page's gateway (lib/home/gateway): counts and samples read from the site's own data. The same for every
 * reader, so the page stays prerendered and cacheable. The builder is loaded inside the handler: this file is also
 * read by the browser's bundle (for the function's address), and nothing of the site's data may come with it. */
import { createServerFn } from '@tanstack/react-start'

export const getHomeGateway = createServerFn({ method: 'GET' }).handler(async () => (await import('./home/buildGateway')).buildGateway())
