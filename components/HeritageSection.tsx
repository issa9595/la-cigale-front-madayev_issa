import Image from 'next/image'

export default function HeritageSection() {
  return (
    <section id="histoire" className="py-32 px-6 md:px-12 max-w-screen-2xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
        {/* Text column */}
        <div className="space-y-10">
          <span className="text-primary-container font-bold tracking-[0.3em] uppercase text-xs">
            L&apos;Héritage
          </span>
          <h2 className="font-headline text-5xl md:text-6xl text-primary leading-tight">
            Une immersion dans la Belle Époque
          </h2>
          <div className="space-y-6 text-on-surface-variant text-lg leading-relaxed max-w-xl">
            <p>
              Inaugurée en 1895, La Cigale est le chef-d&apos;œuvre de l&apos;architecte-céramiste Émile
              Libaudière. Plus qu&apos;une brasserie, c&apos;est un théâtre de vie où les arts se
              rencontrent sous des plafonds de céramique polychrome.
            </p>
            <p>
              De Jacques Prévert à André Breton, en passant par Jean-Louis Trintignant ou
              Jacques Demy qui y tourna &quot;Lola&quot;, les plus grands noms de la culture française ont
              trouvé l&apos;inspiration dans ses salons dorés.
            </p>
          </div>
          <div className="pt-6">
            <a
              href="#"
              className="text-primary font-bold border-b-2 border-primary-container pb-2 hover:border-primary transition-all"
            >
              En savoir plus sur notre histoire
            </a>
          </div>
        </div>

        {/* Image grid column */}
        <div className="grid grid-cols-12 gap-6 relative h-[600px]">
          <div className="col-span-8 h-full overflow-hidden rounded-xl shadow-xl translate-y-8 relative">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMpqZ-ISLvAd9TSHtoJNofP96NXdZ_56VPg984HEXmzSa6fz2NUVLAzp2KAoUkoMJbOP3xTw2LoDd5U4y37n4EByv_0gCBC8vuPt4prA3GxX3bgP8d42gNAZuFRsGP3h36UVe3HbTxWdD0izRTiChaKWHpP8Pe75M5fdYI9la0tTDO3iPTXTFKgXICtJsuMbkAyoUdWF8Zi_MuZSe7UdnA3wTJDlArTD-GnbPb4NErZyqyKRbp_BuxMmodfDreMLptBv3Hdb3PviQ"
              alt="Céramiques Art Nouveau de La Cigale — motifs floraux et dorures Belle Époque"
              fill
              className="object-cover"
            />
          </div>
          <div className="col-span-4 h-2/3 overflow-hidden rounded-xl shadow-xl self-end relative">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMXqTIB0H5wOw_wiPDGpEjiysz83pVxEP4m96ktkcZTemg9pm3MYqzeIe8qQBYP4rkH59C1qWbkkvhwuf07QSsh69d1BghI5hcN0h0vwuqy43wH9YmGM5Xn8dRICmGFQNPjfny6wpZggVYhjRxS6Y_kCerzoLoxvv_im2pn3b1Ii1TK7s-MDzVbyifClrKZOvVGI9IbVLeApuJZaj__YxhbJ-SU1RBLg5JhtwW57hiUlVRiYnSGfp-sFjypQfRFhdGZgkW9DC4-AA"
              alt="Vitrail Art Nouveau de La Cigale — courbes organiques et tons ambrés"
              fill
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-12 right-0 w-1/2 h-1/2 overflow-hidden rounded-xl shadow-2xl border-8 border-background">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCa9g4lD0x2cLLIYMLB9w2Kc4LShD6aaLUocEUTYyniGRwT1VcI7OjfkwqmhnYRpxvucHVlj4DCVY-ph5LsEnWAnlH8Mq-nfT6wy6BybgExwrGXZYQF7QyrBPOxNC_HHYU8dzt0RuteZwW-FsdQ_-_zDbfBLdBVkt9CGEuyFfjzzuYPNfyo7KHKqdvOpPyStIUwu01ckjvgX1hOzLW8IyC0O1KDv68tSo5s1GEJj16OAo"
              alt="Boiseries et porte-manteau en laiton vintage — brasserie historique française"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Quote */}
      <div className="pt-32 text-center">
        <blockquote className="font-headline italic text-3xl md:text-5xl text-primary-container/80 max-w-4xl mx-auto">
          « Peut-être la plus belle brasserie du monde »
        </blockquote>
      </div>
    </section>
  )
}
