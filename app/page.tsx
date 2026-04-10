'use client'

import { useRef } from 'react'
import NavBar from '@/components/NavBar'
import HeroSection from '@/components/HeroSection'
import HeritageSection from '@/components/HeritageSection'
import MenuSection from '@/components/MenuSection'
import ReservationSection from '@/components/ReservationSection'
import ChatSection from '@/components/ChatSection'
import Footer from '@/components/Footer'

export default function HomePage() {
  const sessionIdRef = useRef<string>(
    typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36)
  )

  return (
    <>
      <NavBar />
      <main>
        <HeroSection />
        <HeritageSection />
        <MenuSection />
        <ReservationSection sessionId={sessionIdRef.current} />
        <ChatSection sessionId={sessionIdRef.current} />
      </main>
      <Footer />
    </>
  )
}
