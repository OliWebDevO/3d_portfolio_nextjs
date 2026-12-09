'use client'
import Image from 'next/image'
import ProjectButton from '@/components/ProjectButton'
import { useTranslation } from '@/hooks/useTranslation'

// Same look as the 404 page, without the navbar/footer (they could be what crashed)
export default function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { t, locale } = useTranslation()

  return (
    <main>
      <section className="detail-hero not-found">
        <div className="not-found__content">
          <h1 className="detail-hero__title">{t.common.errorTitle}</h1>
          <button type="button" onClick={() => reset()} className="cta-wrapper md:w-[26rem] md:h-16 w-72 h-14">
            <span className="cta-button group">
              <span className="bg-circle" />
              <span className="text">{t.common.retry}</span>
              <span className="arrow-wrapper">
                <Image src="/images/arrow-right.svg" width={30} height={30} alt="" />
              </span>
            </span>
          </button>
          <ProjectButton className="md:w-[26rem] md:h-16 w-72 h-14" text={t.common.backHome} href={`/${locale}`} />
        </div>
      </section>
    </main>
  )
}
