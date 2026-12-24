import {
  storyImageSize,
  storyImageSrc,
  storyThumbSrc,
  type StoryVisual as StoryVisualData,
  type StoryVisualImage,
} from '../../data/shahnameh/storyVisuals'

const fa = (n: number) => n.toLocaleString('fa-IR')

/**
 * sizes: one column on phones and tablets; from 1024px the section breaks out to about 1280px and the
 * picture column takes a bit more than half of each row. Stacked pictures share that column.
 */
function sizesFor(count: number) {
  const wide = count >= 3 ? '(max-width: 1320px) 30vw, 390px' : '(max-width: 1320px) 56vw, 720px'
  return '(max-width: 767px) calc(100vw - 4.5rem), (max-width: 1023px) calc(50vw - 4rem), ' + wide
}

function ScenePicture({ slug, image, count }: { slug: string; image: StoryVisualImage; count: number }) {
  const avif = storyImageSrc(slug, image.id, 'avif')
  const webp = storyImageSrc(slug, image.id, 'webp')
  const { width, height } = storyImageSize(slug, image.id)
  return (
    <figure className="hk-pic">
      <picture className="contents">
        <source type="image/avif" srcSet={avif.srcSet} sizes={sizesFor(count)} />
        <img
          src={webp.src}
          srcSet={webp.srcSet}
          sizes={sizesFor(count)}
          width={width}
          height={height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <figcaption className="hk-pic-tag">{image.caption}</figcaption>
    </figure>
  )
}

/** Alternating two-column rows, one per stage, with a thumbnail map that jumps to any stage. */
export function StoryVisual({ story }: { story: StoryVisualData }) {
  return (
    <section className="hk-visual" aria-labelledby={story.headingId}>
      <h2 id={story.headingId} className="hk-visual-title text-gilded">{story.title}</h2>
      <p className="hk-visual-sub">{story.subtitle}</p>
      <nav className="hk-map" aria-label={story.mapLabel} data-cols={story.panels.length}>
        <ol>
          {story.panels.map((panel, i) => (
            <li key={panel.id}>
              <a href={'#' + panel.id}>
                <span className="hk-map-thumb" aria-hidden="true">
                  <picture className="contents">
                    <source type="image/avif" srcSet={storyThumbSrc(story.slug, panel.images[0].id, 'avif')} />
                    <img
                      src={storyThumbSrc(story.slug, panel.images[0].id, 'webp')}
                      width={480}
                      height={270}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                </span>
                <span className="hk-map-n">{fa(i + 1)}</span>
                <span className="hk-map-t">{panel.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <ol className="hk-rows">
        {story.panels.map((panel, i) => (
          <li key={panel.id} className={i % 2 === 1 ? 'hk-row is-flip' : 'hk-row'}>
            <div className={panel.images.length > 1 ? 'hk-media is-multi' : 'hk-media'} data-count={panel.images.length}>
              {panel.images.map((img) => <ScenePicture key={img.id} slug={story.slug} image={img} count={panel.images.length} />)}
            </div>
            <div className="hk-text">
              <p className="hk-kicker">{panel.label}</p>
              <h3 id={panel.id} className="hk-title">{panel.title}</h3>
              <p className="hk-summary">{panel.summary}</p>
              <ul className="hk-meta" aria-label="جای رویداد و کسان">
                <li><b>جای رویداد:</b> {panel.setting}</li>
                <li><b>کسان:</b> {panel.characters.join('، ')}</li>
              </ul>
              <div className="hk-verses">
                {panel.verses.map((v) => (
                  <figure key={v.url + '-' + v.n} className="hk-verse">
                    <blockquote>
                      <p>{v.lines[0]}</p>
                      <p>{v.lines[1]}</p>
                    </blockquote>
                    <figcaption>
                      <a href={v.url} target="_blank" rel="noopener noreferrer">شاهنامهٔ فردوسی، بخش {fa(v.section)}</a>
                      {'، '}بیت {fa(v.n)}
                    </figcaption>
                  </figure>
                ))}
                {panel.moreVerses?.map((v) => (
                  <figure key={v.url + '-' + v.n} className="hk-verse hk-verse-more">
                    <blockquote>
                      <p>{v.lines[0]}</p>
                      <p>{v.lines[1]}</p>
                    </blockquote>
                    <figcaption>
                      <a href={v.url} target="_blank" rel="noopener noreferrer">شاهنامهٔ فردوسی، بخش {fa(v.section)}</a>
                      {'، '}بیت {fa(v.n)}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
