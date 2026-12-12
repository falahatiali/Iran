# «انجمن» (/anjoman)

A small X-style space inside the site: signed-in readers write short posts (up to 500 characters), answer each other, like, bookmark, report. Reading is open to guests. Pages are `noindex` for now (they are made of readers' words).

## Pages

- `/anjoman`: feed. Tabs: newest, hottest (likes + 2 x answers, last 7 days), following (needs the follow feature of `/u`), bookmarks. `?scope=tag&tag=…`, `?scope=user&by=username`, `?about=/king/cyrus-ii` (the post gets a «دربارهٔ» card for that page).
- `/anjoman/p/:id`: one post with the chain above it and its answers below.
- `/anjoman/notices`: answers to your posts and likes they got.
- `/anjoman/mod`: admin only; posts with open reports. Nothing in `/admin` was changed.

## Deep threads

One table `posts`; an answer points at its parent and keeps `root_id`, `depth` and `path` (".12.45.", the ancestors root first), plus counters `like_count`, `reply_count` (direct), `thread_count` (all below). A thread is never drawn whole:

- the page shows the focused post, the chain above it (the middle folds when it is longer than four), the best 12 answers per page (best = likes, then answers, then age; or newest) and, under each answer, its best two (one window query for the whole page);
- up to three levels open in place (the indent stops there); deeper, «ادامهٔ گفت‌وگو» makes that answer the focus. Depth is capped at 60.
- deleted or hidden posts that still have answers stay as a placeholder (no text, no author); without answers they vanish.

## Safety and abuse

- Writing needs a signed-in, unblocked reader; every write needs the CSRF header; the form has a honeypot field.
- Rate limits (storage-backed, survive restarts): 8 posts per 10 min and 60 per day per reader (15 per day in the first 24 h), 40 per hour per address, 300 likes/bookmarks per hour, 20 reports per day.
- The same text twice by one reader in a day is refused (`duplicate`); the same text by 3+ readers in an hour is `spam`. Runs of one character, more than two links, or any link in an account younger than a day are refused.
- Reports: five reasons plus a note. 3 different reporters hide a post at once (2 when the author's account is under two days old) and the admins get a mail when a mail transport exists. The admin restores, deletes, dismisses, or blocks the author (existing user block) in `/anjoman/mod`. A restore closes the open reports, so it is not hidden again at once.
- Links render with `rel="nofollow ugc noopener noreferrer"`; everything is plain text (React escapes it). Account deletion removes the posts and everything under them (foreign-key cascade).

## Performance

A page of posts is one query with authors and the author of the post being answered joined in, then one query for the reader's likes and one for bookmarks. Indexes: top-level posts by id, by time (hot), parent+id, user+id, body hash. No new client library; the routes are lazy chunks. Data is fetched after mount (the HTML stays cacheable).

## Storage

Migration `c0013_agora` (additive): `posts`, `post_likes`, `post_bookmarks`, `post_tags`, `post_reports`, `post_seen`. Contract: `PostRepository` in `server/comments/storage/postTypes.ts`, adapters `sqlite/posts.ts` and `memory/posts.ts` (both run by `server/agora/service.test.ts`).

## Not built yet (ideas)

Reposts/quotes, mentions that notify, muting or blocking a reader, image uploads, edit after posting, search inside posts, email digests, indexing by search engines, a privacy-policy paragraph about public posts (needs the owner's decision).
