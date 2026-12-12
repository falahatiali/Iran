/* The three medals on the home page's card. Split from the card so the home HTML carries only the card's words: this is
 * loaded after the page is up (it is decoration, hidden from screen readers). */
import { MedalFrame } from './MedalFrame'
import { rosette, wingedCrown } from './emblemsAncient'
import { latticeDome } from './emblemsLater'

export default function MedalsTeaserArt() {
  return (
    <>
      <MedalFrame rim="merlons" grade={3} size={76}>{rosette()}</MedalFrame>
      <MedalFrame rim="beads" grade={2} size={76}>{wingedCrown()}</MedalFrame>
      <MedalFrame rim="scallop" grade={1} size={76}>{latticeDome()}</MedalFrame>
    </>
  )
}
