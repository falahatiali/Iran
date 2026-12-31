# «میان من و تو» (`/between?a=…&b=…`)

Two towns from the site's city index (the same picker as «چهار گوشهٔ من»); the page shows the straight-line distance, the great-circle midpoint and the town of the index nearest to that point (the two chosen towns left out). The pick travels in the link; nothing is stored.

- Model: `src/lib/between/model.ts` (`midpoint`, `nearestTown`, `between`, `parseBetween`); distance is `distanceKm` of the corners model (haversine, mean Earth radius). Tests: `model.test.ts`; e2e: `e2e/between.spec.ts`.
- The page says the distances are straight lines on the globe, not roads, and that the midpoint may fall in a mountain or desert.
- A town without coordinates is not offered (as in «چهار گوشهٔ من»).
