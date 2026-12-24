import {
  haftKhanImageSize,
  haftKhanImageSrc,
  haftKhanPanels,
  haftKhanVerseUrl,
  type HaftKhanImage,
} from '../../data/shahnameh/haftKhanVisual'

const fa = (n: number) => n.toLocaleString('fa-IR')

/** sizes: one column on phones, half of the ~54rem reading column on wider screens, narrower still when stacked pictures share a row. */
function sizesFor(count: number) {
  if (count >= 3) return '(max-width: 767px) calc(100vw - 4.5rem), 200px'
  if (count === 2) return '(max-width: 767px) calc(100vw - 4.5rem), 400px'
  return '(max-width: 767px) calc(100vw - 4.5rem), 400px'
}

function ScenePicture({ image, count }: { image: HaftKhanImage; count: number }) {
  const avif = haftKhanImageSrc(image.id, 'avif')
  const webp = haftKhanImageSrc(image.id, 'webp')
  const { width, height } = haftKhanImageSize(image.id)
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

/** «هفت‌خوان، خوان به خوان با تصویر»: alternating two-column rows, one per stage of the journey. */
export function HaftKhanVisual() {
  return (
    <section className="hk-visual" aria-labelledby="hk-visual-h">
      <h2 id="hk-visual-h" className="hk-visual-title text-gilded">هفت‌خوان، خوان به خوان با تصویر</h2>
      <p className="hk-visual-sub">از راه افتادن رستم تا درمان چشم کاووس، خوان به خوان، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.</p>
      <ol className="hk-rows">
        {haftKhanPanels.map((panel, i) => (
          <li key={panel.id} className={i % 2 === 1 ? 'hk-row is-flip' : 'hk-row'}>
            <div className={panel.images.length > 1 ? 'hk-media is-multi' : 'hk-media'} data-count={panel.images.length}>
              {panel.images.map((img) => <ScenePicture key={img.id} image={img} count={panel.images.length} />)}
            </div>
            <div className="hk-text">
              <p className="hk-kicker">{panel.label}</p>
              <h3 id={panel.id} className="hk-title">{panel.title}</h3>
              <p className="hk-summary">{panel.summary}</p>
              <ul className="hk-meta" aria-label="جای رویداد و کسان">
                <li><b>جای رویداد:</b> {panel.setting}</li>
                <li><b>کسان:</b> {panel.characters.join('، ')}</li>
              </ul>
              {panel.verses.map((v) => (
                <figure key={v.section + '-' + v.n} className="hk-verse">
                  <blockquote>
                    <p>{v.lines[0]}</p>
                    <p>{v.lines[1]}</p>
                  </blockquote>
                  <figcaption>
                    <a href={haftKhanVerseUrl(v)} target="_blank" rel="noopener noreferrer">شاهنامهٔ فردوسی، بخش {fa(v.section)}</a>
                    {'، '}بیت {fa(v.n)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
