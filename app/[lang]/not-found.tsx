'use client'
import NavBar from '@/components/NavBar'
import ProjectButton from '@/components/ProjectButton'
import Footer from '@/sections/Footer'
import { useTranslation } from '@/hooks/useTranslation'

// Same frame as the other pages (navbar, footer, detail-hero typography)
export default function NotFound() {
  const { t, locale } = useTranslation()

  return (
    <main>
      <NavBar />
      <section className="detail-hero not-found">
        <div className="not-found__content">
          <p className="not-found__code" aria-hidden="true">404</p>
          <h1 className="detail-hero__title">{t.common.notFoundText}</h1>
          <p className="detail-hero__desc">{t.common.notFoundHint}</p>
          <ProjectButton className="md:w-[26rem] md:h-16 w-72 h-14" text={t.common.backHome} href={`/${locale}`} />
        </div>
      </section>
      <Footer />
    </main>
  )
}
