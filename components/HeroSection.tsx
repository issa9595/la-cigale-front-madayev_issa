import Image from 'next/image'

export default function HeroSection() {
  return (
    <section className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBNJtoCXUbAQ6ShUxM-6IzgP2rQ_A0MUcFRn6-kE-eC1IXyPsvWdADLd9EhTHXliOmf_Pfi-_LFfyefggetohHEkKYVXvnoMZO_aZNlfQNauYn9SUwnpEkBt2wF_SkzJu6A4E19cazBxmLYHb8enpT_pUUwYhiiVH7o1CCbfLdFMK8fEy8f1Bh-38cJfDQeWR-7-4WoyCLWSx7zu5OFW7pumsq_4v1AX46HdJHyRXXRKyT58QG7js-P3ugaxes-i5rFqjptk-5NfLw"
          alt="Intérieur de La Cigale — décor Art Nouveau avec dorures et céramiques polychromes"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Hero content */}
      <div className="relative z-10 text-center flex flex-col items-center px-6">
        <h1 className="font-headline text-7xl md:text-[10rem] font-bold tracking-[0.25em] uppercase text-secondary-fixed mb-4">
          La Cigale
        </h1>
        <p className="font-headline text-lg md:text-2xl tracking-[0.4em] uppercase mb-12 opacity-90 text-white">
          Nantes · Depuis 1895 · Monument Historique
        </p>
        <a
          href="#reservation"
          className="bg-primary-container text-white px-12 py-5 rounded-lg font-headline text-lg tracking-widest uppercase hover:bg-primary transition-all shadow-2xl"
        >
          Réserver ma table
        </a>
      </div>

      {/* Info bar */}
      <div className="absolute bottom-0 w-full bg-[#FAF7F2]/90 backdrop-blur-md py-5 px-6 md:px-12 hidden md:flex justify-between items-center text-primary font-headline tracking-wider text-sm border-t border-outline-variant/20">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary-container">location_on</span>
          4 Place Graslin, 44000 Nantes
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary-container">schedule</span>
            Ouvert tous les jours · 07:30 — 00:30
          </div>
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary-container">call</span>
            +33 2 40 69 76 31
          </div>
        </div>
      </div>
    </section>
  )
}
