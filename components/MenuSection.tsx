import Image from 'next/image'

const dishes = [
  {
    name: "Plateau de l'Écailler",
    description: 'Sélection de fruits de mer frais, huîtres de Bretagne, langoustines.',
    price: '42 €',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD5WkGrHmYpqlZIfECQQTJJRmGUqKsAV_FYUePfLHKQfsQZN5jdd4Bqpp23lRPBUVA29_PynrmTLvziOu8zcyH6gDHzyLJYv_FEpagHwnSdFoduLgW3P2RpEb8Dajjzm8eKRVoCV16EPHfvA7sFD032zbMEgmsqdEXdcZrljtW9XJ3r05kXENTOnD97-vShOcghKd8Ary7BEnO2qOD2f3jVbb_DA0ypkiPDsENPxnsJbS_d5-R-dcWVdC4ESoSJFQS_eg0qfbNZ3vc',
    alt: 'Plateau de fruits de mer — huîtres, crevettes et langoustines sur glace pilée',
  },
  {
    name: 'Tartare de bœuf',
    description: 'Préparé à la commande, frites maison au couteau.',
    price: '24 €',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAHmV4PP4Zuih-nlsnDtfmeFnP3q_1oGS2UjilqvsiGtvloTo2_sabs6qHdobIl9CEqzf-ox8201_EwZTmTztL0Yva41u4zkbGdOuTswstz_0VI7AcP1QQqdgqABqYUzr13QxNsaKBhjX92t8FH848VGiJxtmq5aRNqSL2T0B0s0icjag1MP0Y0yLnPVMYRIQbwSUNRqAmG_g0_gLobUhLczdjNiVHF9RaZ_npUdamHyAAe1hORv_1KaBhND0BZ_hGCYotDnbxbAss',
    alt: "Tartare de bœuf classique avec câpres, oignons et jaune d'œuf, servi avec des frites",
  },
  {
    name: 'Saucisse artisanale',
    description: 'Purée de pommes de terre grand-mère au beurre demi-sel.',
    price: '19 €',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBUv5uG2sEuoz83xIhpQTwNfGOGTGbC_6Y0hybQuASgLtp_rc8FAWlvRr1fcb9fGNnf4PV8cX0j9jBX7jtPZuyQ6Qtrzms6pAdxd06pANR4OP84peIZbOvYZ1QQOEovezy87CjsThbjDLlWr3P91KUBWoYnk3vSftTgFj6f3OLyvQM9Muv3HQNqwI9ScS3AIbj-Ndd3RrYd7KEBBr2dF95LgyWKdPf9gjuKMOPq-6BsFVZZ3MT4rTCZzo-AwdItcQjmMpzgfZ-LiNw',
    alt: 'Saucisse artisanale avec purée de pommes de terre et sauce aux oignons',
  },
  {
    name: 'Profiteroles',
    description: 'Choux maison, glace vanille artisanale, chocolat chaud.',
    price: '12 €',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB5f-0RZJRDv5h6YoWlrv3ipoGzQ5HvjWiKLttP85PQrdKjlixeulTTqJOPnwHkktaAwm6q1xWGXLDrMIyeOCFxN04VjMvS4b1xZKs3CUuZ-MtG3rKppNeH9Tzb7aWN0fv-kgEUuDJS9QkgR-EpqtCvW8x9SNAQDdzeQEqzMPP2GxoUY0YWV2C2oyqUTYUgwDbOdiXO67ycuaPMI4mi3jo0NYQxAs5Y8ueWWpbaJm8L7hsLt0MeYp7uUfVfXfzQcpleuUzJi2sfUSM',
    alt: 'Profiteroles avec sauce chocolat noir et glace vanille',
  },
]

export default function MenuSection() {
  return (
    <section id="carte" className="bg-dark-bg py-32 px-6 md:px-12">
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-24">
          <span className="text-primary-fixed-dim font-bold tracking-[0.3em] uppercase text-xs">
            Gastronomie
          </span>
          <h2 className="font-headline text-5xl text-secondary-fixed mt-4">
            La Carte Signature
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {dishes.map((dish) => (
            <div key={dish.name} className="group">
              <div className="aspect-[4/5] mb-6 overflow-hidden rounded-lg relative">
                <Image
                  src={dish.image}
                  alt={dish.alt}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <h3 className="font-headline text-2xl text-secondary-fixed mb-2">{dish.name}</h3>
              <p className="text-secondary-fixed/60 text-sm mb-4">{dish.description}</p>
              <span className="text-primary-fixed font-headline text-lg">{dish.price}</span>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <button className="border border-primary-fixed-dim text-primary-fixed-dim px-12 py-4 rounded-lg font-headline tracking-widest uppercase hover:bg-primary-fixed-dim hover:text-dark-bg transition-all">
            Voir la carte complète
          </button>
        </div>
      </div>
    </section>
  )
}
