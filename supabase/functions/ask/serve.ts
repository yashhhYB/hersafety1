// Deployed entrypoint (keeps index.ts importable by tests without starting a server).
import { handler } from './index.ts'

Deno.serve(handler)
