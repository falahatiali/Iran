import { createFileRoute } from '@tanstack/react-router'
import { CharactersIndex } from '../../../components/shahnameh/dossier/CharacterPage'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/shahnameh/character/')({
  head: () => seo({
    title: 'پروندهٔ شاهنامه: چهره‌ها',
    description: 'پروندهٔ چهره‌های شاهنامه: نام هر کس در چند بیت آمده، در کدام داستان‌ها، کنار چه کسانی، و رشتهٔ تبارش تا کجا می‌رسد. شمارش از خود متن است.',
    path: '/shahnameh/character',
    image: '/media/shahnameh/gayumars-court.webp',
  }),
  component: CharactersIndex,
})
