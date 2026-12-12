/* The words for what can go wrong with a proposal or a decision (the server's error codes). */
const FA: Record<string, string> = {
  unauthorized: 'برای فرستادن پیشنهاد باید وارد حسابت شوی.',
  forbidden: 'دسترسی نداری.',
  blocked: 'حساب تو اجازهٔ فرستادن پیشنهاد ندارد.',
  invalid_input: 'نشانی صفحه یا گونهٔ پیشنهاد درست نیست. نشانی باید از همین سایت باشد، مثل /dynasty/elam',
  too_short: 'پیشنهادت کوتاه است. دست‌کم بیست نویسه بنویس.',
  too_long: 'یکی از نوشته‌ها بیش از اندازه بلند است.',
  too_many_requests: 'تا تصمیم دربارهٔ پیشنهادهای پیشینت گرفته نشده، یا بیش از پنج پیشنهاد در یک روز، پیشنهاد تازه نمی‌پذیریم.',
  duplicate: 'دربارهٔ این پیشنهاد پیش‌تر تصمیم گرفته شده.',
  not_found: 'این پیشنهاد پیدا نشد.',
  network: 'اتصال برقرار نشد. دوباره بکوش.',
  csrf: 'نشست تازه شد. دوباره بکوش.',
}
export const contributionError = (code: string | undefined): string => FA[code ?? ''] ?? 'کار انجام نشد. کمی بعد دوباره بکوش.'
export const STATUS_NAMES = { pending: 'در انتظار', accepted: 'پذیرفته شد', rejected: 'پذیرفته نشد' } as const
