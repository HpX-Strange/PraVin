import { pages, type PageId } from './pages'

type EmptyPageProps = {
  page: PageId
}

export default function EmptyPage({ page }: EmptyPageProps) {
  const { title, subtitle } = pages[page]

  return (
    <header aria-labelledby="page-title" className="flex min-h-11 items-start justify-between">
      <div>
        <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm leading-5 text-muted">{subtitle}</p>}
      </div>
    </header>
  )
}
