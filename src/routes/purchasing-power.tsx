import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  ERA_ECONOMIES,
  calculateBasket,
  type EraEconomyId,
} from '../data/purchasingPower'
import { seo } from '../lib/seo'

const faNum = (n: number) => n.toLocaleString('fa-IR')

export const Route = createFileRoute('/purchasing-power')({
  head: () =>
    seo({
      title: 'ماشین‌حساب قدرت خرید و دستمزد در تاریخ ایران',
      description: 'ماشین‌حساب قدرت خرید و دستمزد در تاریخ ایران: سنجش قیمت نان، گوشت، اسب و مزد مشاغل در پنج دورهٔ هخامنشی، ساسانی، صفوی، قاجار و پهلوی.',
      path: '/purchasing-power',
    }),
  component: PurchasingPowerPage,
})

function PurchasingPowerPage() {
  const [eraId, setEraId] = useState<EraEconomyId>('achaemenid')
  const era = useMemo(() => ERA_ECONOMIES.find((e) => e.id === eraId) ?? ERA_ECONOMIES[0], [eraId])
  const [amount, setAmount] = useState<number>(ERA_ECONOMIES[0].defaultAmount)

  const handleSelectEra = (id: EraEconomyId) => {
    const next = ERA_ECONOMIES.find((e) => e.id === id) ?? ERA_ECONOMIES[0]
    setEraId(next.id)
    setAmount(next.defaultAmount)
  }

  const basket = useMemo(() => calculateBasket(era, amount), [era, amount])

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-bold text-turquoise-soft">علم و اقتصاد تاریخی · مبتنی بر اسناد</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">
          ماشین‌حساب قدرت خرید و دستمزد در تاریخ ایران
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          بر پایهٔ الواح بارو و خزانهٔ تخت‌جمشید، تاریخ طبری، سفرنامهٔ شاردن، پژوهش‌های ویلم فلور و آمارهای بانک مرکزی ببینید با پول هر دوره دقیقاً چه چیزهایی می‌شد خرید و هر شغل چقدر دستمزد می‌گرفت.
        </p>
      </header>

      {/* Era Selector Tabs */}
      <section aria-label="انتخاب دورهٔ تاریخی" className="mt-6">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="دوره‌های تاریخی">
          {ERA_ECONOMIES.map((e) => {
            const active = e.id === era.id
            return (
              <button
                key={e.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectEra(e.id)}
                className={`min-h-11 rounded-2xl border px-4 py-2 text-sm font-bold transition-colors ${
                  active
                    ? 'border-gold bg-gold text-night'
                    : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55 hover:text-gold-bright'
                }`}
              >
                {e.title}
              </button>
            )
          })}
        </div>
      </section>

      {/* Calculator Control Card */}
      <section aria-label="محاسبه‌گر سبد خرید" className="glass mt-6 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-turquoise-soft">{era.periodLabel}</p>
            <h2 className="mt-1 text-2xl font-black text-gold-bright">{era.title}</h2>
            <p className="mt-2 text-sm leading-7 text-ivory/85">{era.summary}</p>
            <p className="mt-2 text-xs leading-6 text-ivory/65">{era.subunitNote}</p>
          </div>

          <div className="w-full rounded-2xl border border-gold/30 bg-night/65 p-4 lg:w-80">
            <label htmlFor="pp-amount" className="block text-xs font-bold text-gold-bright">
              اگر در این دوره این مقدار {era.currencyPlural} داشتی:
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="pp-amount"
                type="number"
                min={era.minAmount}
                max={era.maxAmount * 5}
                step={era.step}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                className="min-h-11 w-full rounded-xl border border-gold/30 bg-night px-3 py-2 text-lg font-black text-gold-bright focus:border-gold focus:outline-none"
                dir="ltr"
              />
              <span className="shrink-0 text-xs font-bold text-ivory/80">{era.currencyName}</span>
            </div>

            <input
              type="range"
              aria-label="تنظیم مبلغ"
              min={era.minAmount}
              max={era.maxAmount}
              step={era.step}
              value={Math.min(era.maxAmount, Math.max(era.minAmount, amount))}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-3 w-full accent-[#d9b45a]"
            />

            <div className="mt-3 flex flex-wrap gap-1.5">
              {era.presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`min-h-8 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    amount === preset
                      ? 'border-gold bg-gold text-night'
                      : 'border-gold/25 bg-night/50 text-ivory/80 hover:border-gold/55'
                  }`}
                >
                  {faNum(preset)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Basket Results */}
        <div className="mt-6">
          <h3 className="text-base font-black text-ivory">
            با <span className="text-gold-bright">{faNum(amount)} {era.currencyName}</span> در دورهٔ {era.title} چه می‌شد خرید؟
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {basket.map(({ item, formattedQty }) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-gold/20 bg-night/55 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-black text-ivory">{item.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[0.68rem] font-bold ${
                        item.certainty === 'مستند'
                          ? 'border border-turquoise/35 bg-turquoise/10 text-turquoise-soft'
                          : 'border border-gold/35 bg-gold/10 text-gold-bright'
                      }`}
                    >
                      {item.certainty}
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-black text-gold-bright">
                    {formattedQty}{' '}
                    <span className="text-xs font-bold text-ivory/75">{item.unit}</span>
                  </p>
                  <p className="mt-2 text-xs leading-6 text-ivory/75">{item.priceNote}</p>
                </div>
                <p className="mt-3 border-t border-gold/10 pt-2 text-[0.7rem] text-ivory/55">
                  منبع: {item.source}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wages Table */}
      <section aria-label="جدول دستمزد مشاغل" className="glass mt-6 rounded-3xl p-5 sm:p-7">
        <h2 className="text-xl font-black text-gold-bright">جدول دستمزد مشاغل در دورهٔ {era.title}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-gold/25 text-xs text-gold-bright">
                <th className="py-3 pl-4 font-bold">شغل یا رده</th>
                <th className="py-3 pl-4 font-bold">مبلغ دستمزد</th>
                <th className="py-3 pl-4 font-bold">دورهٔ پرداخت</th>
                <th className="py-3 font-bold">توضیح و منبع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/10 text-ivory/85">
              {era.wages.map((w) => (
                <tr key={w.role} className="align-top">
                  <td className="py-3.5 pl-4 font-bold text-ivory">{w.role}</td>
                  <td className="py-3.5 pl-4 font-bold text-turquoise-soft">{w.amountLabel}</td>
                  <td className="py-3.5 pl-4 text-xs text-ivory/75">{w.period}</td>
                  <td className="py-3.5 text-xs leading-6 text-ivory/75">
                    <p>{w.context}</p>
                    <p className="mt-1 text-[0.7rem] text-ivory/55">منبع: {w.source}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Separated Historical Evidence vs Modern Reading */}
      <section aria-label="شواهد تاریخی و تحلیل امروزی" className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="glass rounded-3xl p-5 sm:p-6">
          <span className="inline-block rounded-full border border-turquoise/35 bg-turquoise/10 px-3 py-0.5 text-xs font-bold text-turquoise-soft">
            شواهد تاریخی
          </span>
          <h2 className="mt-3 text-lg font-black text-ivory">آنچه در اسناد و منابع ثبت شده</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-7 text-ivory/85">
            {era.historicalEvidence.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-turquoise" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass rounded-3xl p-5 sm:p-6">
          <span className="inline-block rounded-full border border-gold/35 bg-gold/10 px-3 py-0.5 text-xs font-bold text-gold-bright">
            تحلیل و معنای امروزی
          </span>
          <h2 className="mt-3 text-lg font-black text-ivory">این عددها امروز به ما چه می‌گویند؟</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-7 text-ivory/85">
            {era.modernReading.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sources */}
      <section aria-label="منابع این دوره" className="glass mt-6 rounded-3xl p-5 sm:p-6">
        <h2 className="text-base font-black text-gold-bright">منابع مستند دورهٔ {era.title}</h2>
        <ul className="mt-3 space-y-1.5 text-xs leading-6 text-ivory/75">
          {era.sources.map((src) => (
            <li key={src}>• {src}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}
