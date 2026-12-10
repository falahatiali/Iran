/* The passport catalog in the browser: fetched once, on first need (a stamp earned, the home hint), never with
 * every page. A failed fetch is forgotten, so the next need tries again. */
import type { PassportCatalog } from '../../lib/passport/catalog'
import { getPassportCatalog } from '../../server/passportApi'

let pending: Promise<PassportCatalog> | null = null

export function loadCatalog(): Promise<PassportCatalog> {
  pending ??= getPassportCatalog().catch((e: unknown) => { pending = null; throw e })
  return pending
}
