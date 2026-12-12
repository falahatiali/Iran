/* The leaves written by hand: for a day, one entry of a dossier told as a short story, with «نگاه ما» kept apart from
 * the account of what happened. `entry` is the dossier entry's id (server/daily/onThisDay.ts); the story states only
 * what that dossier states, and the entry's own sources stand under it. */
export interface WrittenLeaf {
  /** Solar Hijri MM-DD */
  key: string
  entry: string
  title: string
  story: string
  lens: string
}

export const WRITTEN_LEAVES: readonly WrittenLeaf[] = [
  {
    key: '09-21', entry: 'mashruteh:t1905',
    title: 'دو بازرگان را فلک کردند و بازار تهران بسته شد',
    story: 'علاءالدوله، حاکم تهران، دو بازرگان را فلک کرد، چون قند را گران کرده بودند. فردای آن روز بازار بسته شد. دو روز بعد بهبهانی و طباطبایی با حدود ۲٬۰۰۰ تن در حرم شاه عبدالعظیم بست نشستند. نخستین خواسته‌شان برکناری عین‌الدوله و نوز بود.',
    lens: 'حاکمی که بتواند بازرگان را برای بهای کالای خودش چوب بزند، مال هیچ‌کس را امن نمی‌گذارد. بازار این را فهمید و درِ دکان‌ها را بست.',
  },
  {
    key: '10-08', entry: 'mashruteh:t1906e',
    title: 'مظفرالدین‌شاه قانون اساسی را امضا کرد',
    story: 'شاه بیمار بود و نگارش قانون اساسی شتاب گرفت. او متن نهایی را ده روز پیش از مرگش امضا کرد. این قانون ۵۱ اصل داشت. مجلس حق قانون‌گذاری گرفت و بودجه، مالیات، وام، امتیاز و عهدنامه بی‌تصویب آن روا نبود.',
    lens: 'از این روز شاه دیگر نمی‌توانست تنها به خواست خودش از مردم مالیات بگیرد یا به نام کشور وام بگیرد. دست بردن در جیب مردم به اجازهٔ نمایندگان خودشان بسته شد.',
  },
]
