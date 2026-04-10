'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { sendMessage } from '@/lib/chat'

interface Message {
  role: 'user' | 'assistant'
  content: string
  isReservation?: boolean
}

interface ChatSectionProps {
  sessionId: string
}

const SUGGESTIONS = [
  'Consulter les suggestions du chef',
  'Organiser un événement privé',
  "L'histoire des céramiques",
]

export default function ChatSection({ sessionId }: ChatSectionProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return
    setMessages((prev) => [...prev, { role: 'user', content: text }])
    setInput('')
    setIsLoading(true)

    try {
      const response = await sendMessage(text, sessionId)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.output,
          isReservation: response.has_reservation,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            "Je suis désolé, je rencontre une difficulté technique. N'hésitez pas à nous appeler au +33 2 40 69 76 31.",
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend(input)
    }
  }

  return (
    <section className="bg-background py-32 px-6 md:px-12">
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        {/* Art Nouveau ornament */}
        <div className="text-primary-container mb-8">
          <span
            className="material-symbols-outlined text-6xl"
            style={{ fontVariationSettings: "'opsz' 48" }}
          >
            local_florist
          </span>
        </div>

        <div className="relative w-full max-w-2xl bg-surface-container-low rounded-3xl p-8 md:p-12 shadow-inner">
          {/* Greeting bubble */}
          <div className="flex items-start gap-6 mb-8">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden bg-primary-fixed border-4 border-white shadow-lg shrink-0 relative">
              <Image
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAksNen5WAAOr7VV0NzBQPz3jz1zbj16_WNQHhCTNoWKwU6OLXsZ779K0JbG1u6cAPFawwwGNtSkESsMLdbhl0t1ts__qZmJ6fySIDPW5qGHbfnE39vLKaDfqbt2KGh-ozTxan0Twm0oMtEI_If3MgD_KNGdmsekMZaH4dVxBF9xi67mchvpB6DzI8sRssyGP54kkW7HUtpZFHV8nnQsN9RhWE9uET4zP-c3J-g8T2vPE9DjWgctZqZufspB_a7vQHiIBVCEjxLul4"
                alt="Concierge numérique de La Cigale"
                fill
                className="object-cover"
              />
            </div>
            <div className="bg-white p-5 rounded-2xl rounded-tl-none shadow-md border border-outline-variant/10">
              <p className="font-headline text-base md:text-lg text-primary">
                « Bonjour, je suis votre concierge numérique. Comment puis-je parfaire votre
                expérience à La Cigale aujourd&apos;hui ? »
              </p>
            </div>
          </div>

          {/* Messages */}
          {messages.length > 0 && (
            <div className="max-h-80 overflow-y-auto mb-6 space-y-4 pr-2">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-primary-container text-white rounded-tr-none'
                        : msg.isReservation
                          ? 'bg-primary-fixed/30 text-primary border border-primary-container/20 rounded-tl-none'
                          : 'bg-white text-on-surface shadow-sm border border-outline-variant/10 rounded-tl-none'
                    }`}
                  >
                    {msg.isReservation && (
                      <div className="flex items-center gap-2 mb-2 font-bold text-primary-container text-xs uppercase tracking-widest">
                        <span className="material-symbols-outlined text-sm">check_circle</span>
                        Réservation confirmée
                      </div>
                    )}
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-outline-variant/10">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary-container rounded-full animate-bounce [animation-delay:0ms]" />
                      <span className="w-2 h-2 bg-primary-container rounded-full animate-bounce [animation-delay:150ms]" />
                      <span className="w-2 h-2 bg-primary-container rounded-full animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Suggestions — shown only before first message */}
          {messages.length === 0 && (
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  disabled={isLoading}
                  className="px-5 py-2 rounded-full bg-white border border-primary-container/20 text-primary text-sm hover:bg-primary-container hover:text-white transition-all disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="Posez une question à notre maître d'hôtel..."
              className="w-full bg-white border-none shadow-lg rounded-full py-4 px-6 pr-16 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-outline/60 disabled:opacity-60"
            />
            <button
              onClick={() => handleSend(input)}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1.5 bottom-1.5 bg-primary-container text-white px-5 rounded-full hover:bg-primary transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-base">send</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
