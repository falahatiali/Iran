import { storyVisualFor } from '../../data/shahnameh/storyVisuals'
import { StoryVisual } from './StoryVisual'

/** «هفت‌خوان، خوان به خوان با تصویر»: the approved Haft Khan layout, rendered by the shared story visual. */
export function HaftKhanVisual() {
  const story = storyVisualFor('haft-khan')
  if (!story) return null
  return <StoryVisual story={story} />
}
