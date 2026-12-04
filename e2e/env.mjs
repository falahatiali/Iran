/* global process */
import os from 'node:os'
import path from 'node:path'

const port = Number(process.env.E2E_PORT || 4317)
const dir = process.env.E2E_DIR || path.join(os.tmpdir(), `iiraan-e2e-${port}`)
export const E2E = { port, origin: `http://localhost:${port}`, dir, mailLog: path.join(dir, 'mail.log'), adminEmail: 'admin@e2e.test' }
