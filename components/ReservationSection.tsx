'use client'

import { useState } from 'react'
import { sendMessage } from '@/lib/chat'

interface ReservationSectionProps {
  sessionId: string
}

const TIME_OPTIONS = [
  '07:30', '08:00', '12:00', '12:30', '13:00',
  '19:30', '20:00', '20:30', '21:00', '21:30', '22:00',
]
const COVERS_OPTIONS = [
  '1 personne', '2 personnes', '3 personnes', '4 personnes',
  '5 personnes', '6 personnes', '7 personnes', '8 personnes',
]
const BADGES = [
  { icon: 'schedule', label: 'Horaires Étendus', desc: "Petit-déjeuner, déjeuner et dîner jusqu'à minuit." },
  { icon: 'restaurant', label: 'Cuisine Maison', desc: 'Produits frais et recettes traditionnelles.' },
  { icon: 'star', label: "Service d'Élite", desc: "L'exigence du service brasserie historique." },
]

type Step = 'search' | 'details' | 'loading' | 'success' | 'error'

export default function ReservationSection({ sessionId }: ReservationSectionProps) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('12:30')
  const [covers, setCovers] = useState('2 personnes')
  const [name, setName] = useState('')
  const [firstName, setFirstName] = useState('')
  const [notes, setNotes] = useState('')
  const [step, setStep] = useState<Step>('search')
  const [confirmationMessage, setConfirmationMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!date) return
    setStep('details')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStep('loading')
    const message = `Je voudrais réserver une table pour ${firstName} ${name}, le ${date} à ${time}, pour ${covers}.${notes ? ` Notes : ${notes}` : ''}`
    try {
      const response = await sendMessage(message, sessionId)
      setConfirmationMessage(response.output)
      setStep('success')
    } catch {
      setErrorMessage(
        "Une erreur est survenue. Veuillez réessayer ou nous appeler au +33 2 40 69 76 31."
      )
      setStep('error')
    }
  }

  const handleReset = () => {
    setStep('search')
    setDate('')
    setName('')
    setFirstName('')
    setNotes('')
    setConfirmationMessage('')
    setErrorMessage('')
  }

  const showForm = step === 'search' || step === 'details'

  return (
    <section id="reservation" className="bg-[#F5E9C8] py-32 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-headline text-5xl text-primary mb-4">Réserver votre table</h2>
          <p className="text-on-secondary-container/80 tracking-wide">
            Vivez un moment d&apos;exception au cœur de Nantes
          </p>
        </div>

        <div className="bg-surface-container-lowest p-8 md:p-10 rounded-xl shadow-xl">
          {/* Step 1 — date / time / covers */}
          {showForm && (
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">
                    Heure
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">
                    Convives
                  </label>
                  <select
                    value={covers}
                    onChange={(e) => setCovers(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface"
                  >
                    {COVERS_OPTIONS.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-primary-container text-white h-12 rounded-lg font-headline uppercase text-sm tracking-widest hover:bg-primary transition-all"
                  >
                    Trouver
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Step 2 — name + notes */}
          {step === 'details' && (
            <form onSubmit={handleSubmit} className="border-t border-outline-variant/20 pt-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">
                    Nom
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Dupont"
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface placeholder:text-outline/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">
                    Prénom
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    placeholder="Marie"
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface placeholder:text-outline/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-outline">
                  Informations complémentaires
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergie, anniversaire, demande spéciale..."
                  className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface placeholder:text-outline/50"
                />
              </div>
              <button
                type="submit"
                className="w-full md:w-auto bg-primary-container text-white px-12 py-4 rounded-lg font-headline uppercase text-sm tracking-widest hover:bg-primary transition-all"
              >
                Confirmer la réservation
              </button>
            </form>
          )}

          {/* Loading */}
          {step === 'loading' && (
            <div className="py-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-primary-container border-t-transparent rounded-full animate-spin mb-4" />
              <p className="font-headline text-primary">Traitement de votre réservation...</p>
            </div>
          )}

          {/* Success */}
          {step === 'success' && (
            <div className="py-8 text-center space-y-4">
              <span className="material-symbols-outlined text-5xl text-primary-container">
                check_circle
              </span>
              <p className="font-headline text-xl text-primary">{confirmationMessage}</p>
              <button onClick={handleReset} className="text-sm text-primary-container underline">
                Faire une nouvelle réservation
              </button>
            </div>
          )}

          {/* Error */}
          {step === 'error' && (
            <div className="py-8 text-center space-y-4">
              <span className="material-symbols-outlined text-5xl text-error">error</span>
              <p className="font-headline text-lg text-on-surface">{errorMessage}</p>
              <button
                onClick={() => setStep('details')}
                className="text-sm text-primary-container underline"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Badges */}
          {showForm && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-12 border-t border-outline-variant/20 mt-8">
              {BADGES.map(({ icon, label, desc }) => (
                <div key={label} className="flex flex-col items-center text-center gap-3">
                  <span className="material-symbols-outlined text-primary text-3xl">{icon}</span>
                  <div className="text-xs font-bold uppercase tracking-widest text-primary">
                    {label}
                  </div>
                  <p className="text-sm text-on-surface-variant">{desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
