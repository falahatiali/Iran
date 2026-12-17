/* Print or check the ADMIN_EMAILS allowlist and the super admin. Roles given in the panel (/admin/roles) are stored
 * in the database and are not listed here; the super admin is SUPER_ADMIN_EMAIL, or else the first ADMIN_EMAILS address. */
import { readConfig } from '../src/server/comments/config'
import { normalizeEmail } from '../src/server/comments/sanitize'

const cmd = process.argv[2]
const arg = process.argv[3]
const emails = [...readConfig().adminEmails].sort()

function usage(): never {
  console.error('Usage:\n  pnpm admin:who\n  pnpm admin:check <email>')
  process.exit(2)
}

if (cmd === 'who' || cmd == null) {
  if (!emails.length) {
    console.log('ADMIN_EMAILS is empty. No one can open /admin until you set it and restart the app.')
    process.exit(1)
  }
  console.log('Admin allowlist (ADMIN_EMAILS):')
  for (const e of emails) console.log(`  ${e}`)
  process.exit(0)
}

if (cmd === 'check') {
  if (!arg) usage()
  const email = normalizeEmail(arg)
  if (!email) {
    console.error('That is not a valid email.')
    process.exit(2)
  }
  const on = emails.includes(email)
  console.log(on
    ? `${email} is on the ADMIN_EMAILS allowlist.`
    : `${email} is not on the ADMIN_EMAILS allowlist.`)
  console.log('To grant or revoke admin, edit ADMIN_EMAILS and restart the app. There is no database role.')
  process.exit(on ? 0 : 1)
}

usage()
