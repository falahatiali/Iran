/* What the reader is told when something fails (the server's error codes, in Persian). */
const FA: Record<string, string> = {
  unauthorized: 'برای این کار باید وارد حسابت شوی.',
  forbidden: 'اجازهٔ این کار را نداری.',
  blocked: 'حساب تو اجازهٔ نوشتن در انجمن ندارد.',
  too_short: 'چیزی ننوشته‌ای.',
  too_long: 'نوشته‌ات از پانصد نویسه بلندتر است. کوتاهش کن.',
  duplicate: 'همین را پیش‌تر نوشته‌ای.',
  spam: 'این نوشته شبیه تبلیغ یا هرزنامه است و فرستاده نشد.',
  new_account: 'حساب تازه‌ساز تا یک روز نمی‌تواند پیوند بگذارد. فردا دوباره بکوش، یا بدون پیوند بنویس.',
  too_many_requests: 'کمی تند رفتی. چند دقیقه صبر کن و دوباره بنویس.',
  too_deep: 'این رشتهٔ گفت‌وگو به پایان عمقش رسیده. پاسخت را زیر یکی از پست‌های بالاتر بنویس.',
  not_found: 'این پست پیدا نشد؛ شاید پاک شده باشد.',
  invalid_input: 'درخواست درست نبود.',
  network: 'اتصال برقرار نشد. دوباره بکوش.',
  csrf: 'نشست تازه شد. دوباره بکوش.',
  server: 'مشکلی پیش آمد. کمی بعد دوباره بکوش.',
}
export const agoraError = (code: string | undefined): string => FA[code ?? ''] ?? FA.server
