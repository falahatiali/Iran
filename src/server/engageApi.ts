/* Server functions for the engagement pages: journeys and where to follow the site. */
import { createServerFn } from '@tanstack/react-start'
import { buildJourneys, type Journey } from './journeys'
import { DEFAULT_TELEGRAM_CHANNEL, telegramUrl, type FollowConfig } from '../lib/follow'

export type { Journey }

export const getJourneys = createServerFn({ method: 'GET' }).handler(async (): Promise<Journey[]> => buildJourneys())

export const getFollowConfig = createServerFn({ method: 'GET' }).handler(async (): Promise<FollowConfig> => ({
  telegram: telegramUrl(process.env.TELEGRAM_CHANNEL_URL || DEFAULT_TELEGRAM_CHANNEL),
}))
