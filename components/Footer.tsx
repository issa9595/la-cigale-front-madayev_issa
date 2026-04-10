const quickLinks = [
  ['Mentions Légales', '#'],
  ['Presse', '#'],
  ['Carrières', '#'],
  ['Confidentialité', '#'],
  ['Accès', '#'],
]

export default function Footer() {
  return (
    <footer id="footer" className="bg-dark-bg border-t border-[#D1C5B2]/20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 px-6 md:px-16 py-20 w-full max-w-screen-2xl mx-auto text-center md:text-left">
        {/* Brand */}
        <div className="space-y-6 flex flex-col items-center md:items-start">
          <div className="font-headline text-2xl font-bold text-primary-container">La Cigale</div>
          <p className="text-secondary-fixed/60 text-sm leading-relaxed max-w-xs font-body">
            Brasserie de luxe et Monument Historique depuis 1895. L&apos;art de vivre à la
            nantaise.
          </p>
          <div className="flex gap-4">
            <span className="material-symbols-outlined text-secondary-fixed/60 hover:text-primary-container cursor-pointer transition-colors">
              social_leaderboard
            </span>
            <span className="material-symbols-outlined text-secondary-fixed/60 hover:text-primary-container cursor-pointer transition-colors">
              photo_camera
            </span>
          </div>
        </div>

        {/* Practical info */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold uppercase tracking-widest text-secondary-fixed">
            Informations Pratiques
          </h4>
          <div className="space-y-4 text-secondary-fixed/60 text-sm font-body">
            <p>4 Place Graslin, 44000 Nantes</p>
            <p>Service continu de 07:30 à 00:30</p>
            <p>+33 2 40 69 76 31</p>
            <a
              href="https://maps.google.com/?q=La+Cigale+Nantes"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center md:justify-start gap-2 text-primary-container hover:underline"
            >
              <span className="material-symbols-outlined text-sm">map</span>
              Voir sur Google Maps
            </a>
          </div>
        </div>

        {/* Quick links */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold uppercase tracking-widest text-secondary-fixed">
            Liens Rapides
          </h4>
          <div className="grid grid-cols-2 gap-4">
            {quickLinks.map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-secondary-fixed/60 hover:text-primary-container underline decoration-from-font transition-all text-sm font-body"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full border-t border-[#D1C5B2]/10 py-8 text-center">
        <div className="h-1 w-24 bg-primary-container mx-auto mb-6" />
        <p className="text-secondary-fixed/40 text-xs tracking-tighter font-body uppercase">
          © 1895 La Cigale Nantes. Monument Historique.
        </p>
      </div>
    </footer>
  )
}
