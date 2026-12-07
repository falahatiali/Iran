/* The page's opening lines. */
export function BirthdayHero({ title = 'تولد تو در تاریخ ایران', lead }: { title?: string; lead?: string }) {
  return (
    <header className="bd-hero">
      <p className="bd-hero-kicker">یک روز، سه هزار سال</p>
      <h1>{title}</h1>
      <p>{lead ?? 'روز و ماه تولدت را برگزین تا ببینی در چنین روزی در تاریخ ایران چه گذشته، ماهت چه معنایی دارد، کدام جشن هم‌روز یا نزدیک زادروز توست و اگر سال را هم بگویی، چه کسی در آن سال فرمان می‌راند. همه با منبع.'}</p>
    </header>
  )
}
