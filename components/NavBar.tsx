'use client'

import { useState } from 'react'

const navLinks = [
  { label: 'Le Restaurant', href: '#histoire' },
  { label: 'La Carte', href: '#carte' },
  { label: 'Histoire', href: '#histoire' },
  { label: 'Galerie', href: '#' },
  { label: 'Contact', href: '#footer' },
]

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 w-full z-50 bg-[#FAF7F2]/85 backdrop-blur-xl shadow-sm">
      <nav className="flex justify-between items-center px-6 md:px-12 py-5 w-full max-w-screen-2xl mx-auto">
        <div className="font-headline text-2xl md:text-3xl font-bold text-primary uppercase tracking-[0.2em]">
          La Cigale
        </div>

        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link, i) => (
            <a
              key={link.label}
              href={link.href}
              className={`font-headline text-lg tracking-wide transition-colors duration-300 ${
                i === 0
                  ? 'text-primary font-bold border-b-2 border-primary-container pb-1'
                  : 'text-primary-container/80 hover:text-primary'
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        <a
          href="#reservation"
          className="hidden md:block bg-primary-container text-white px-8 py-3 rounded-lg font-headline tracking-widest uppercase text-sm hover:bg-primary transition-all active:scale-95"
        >
          Réserver
        </a>

        <button
          className="md:hidden text-primary"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span className="material-symbols-outlined text-3xl">
            {menuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </nav>

      {menuOpen && (
        <div className="md:hidden bg-[#FAF7F2]/95 backdrop-blur-xl px-6 pb-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-headline text-lg text-primary tracking-wide py-2 border-b border-outline-variant/20"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#reservation"
            onClick={() => setMenuOpen(false)}
            className="bg-primary-container text-white px-8 py-3 rounded-lg font-headline tracking-widest uppercase text-sm text-center hover:bg-primary transition-all mt-2"
          >
            Réserver
          </a>
        </div>
      )}
    </header>
  )
}
