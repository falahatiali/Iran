import { createFileRoute, notFound } from '@tanstack/react-router'
import { ClassRoom } from '../../components/class/ClassPage'
import { CLASS_CODE, classImagePath, classPath } from '../../lib/class/model'
import { SITE_URL, seo } from '../../lib/seo'

/** One class: the teacher's desk or the student's bench, decided in the browser. A class is its members' own, so
 * it is out of search and never prerendered; the link preview is the class's invitation card. */
export const Route = createFileRoute('/class/$code')({
  loader: ({ params }) => {
    if (!CLASS_CODE.test(params.code)) throw notFound()
    return { code: params.code }
  },
  head: ({ loaderData }) => (loaderData ? seo({
    title: 'دعوت به کلاس تاریخ ایران',
    description: 'به این کلاس بیا: درس را بخوان، به پرسش‌ها جواب بده و نمره‌ات را ببین.',
    path: classPath(loaderData.code), image: SITE_URL + classImagePath(loaderData.code, 'wide', 0), noindex: true,
  }) : {}),
  component: function ClassRoute() {
    const { code } = Route.useLoaderData()
    return <ClassRoom key={code} code={code} />
  },
})
