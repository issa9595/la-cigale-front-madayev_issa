export interface ChatResponse {
  output: string
  has_reservation: boolean
  reservation: {
    nom: string
    prenom: string
    date_reservation: string
    heure_reservation: string
    nombre_personne: number
    autre_info: string
  } | null
}

export async function sendMessage(
  message: string,
  sessionId: string
): Promise<ChatResponse> {
  const url = process.env.NEXT_PUBLIC_AGENT_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_AGENT_URL is not defined')
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId }),
  })

  if (!response.ok) {
    throw new Error(`Webhook error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}
