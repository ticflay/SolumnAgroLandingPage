import type { Metadata } from 'next'
import NavWrapper from '@/components/layout/NavWrapper'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/layout/WhatsAppButton'
import Hero from '@/components/sections/Hero'
import Services from '@/components/sections/Services'
import Process from '@/components/sections/Process'
import Contact from '@/components/sections/Contact'
import ChecklistTeaser from '@/components/sections/ChecklistTeaser'
import { getIsReviewEnabled, getIsServicesEnabled } from '@/flags'
import Testimonials from '@/components/sections/Testimonials'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default async function Home() {
  const [isReviewEnabled, isServicesEnabled] = await Promise.all([
    getIsReviewEnabled(),
    getIsServicesEnabled(),
  ])
  return (
    <main>
      <NavWrapper />
      <Hero />
      <Services isServicesEnabled={isServicesEnabled} />
      <Process />
      <ChecklistTeaser />
      {isReviewEnabled && <Testimonials />}
      <Contact />
      <Footer isReviewEnabled={isReviewEnabled} />
      <WhatsAppButton />
    </main>
  )
}
