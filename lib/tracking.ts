// Rastreamento de conversões para Google Analytics 4, Google Ads e Meta Ads.
//
// Os IDs de anúncio vêm de variáveis de ambiente na Vercel. Enquanto uma
// variável estiver vazia, a plataforma correspondente fica desligada e o site
// funciona normalmente.
//
//   NEXT_PUBLIC_META_PIXEL_ID              ID do Pixel da Meta (só números)
//   NEXT_PUBLIC_GOOGLE_ADS_ID              ID da tag do Google Ads (AW-XXXXXXXXX)
//   NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP  rótulo da conversão "Clique no WhatsApp"
//   NEXT_PUBLIC_GOOGLE_ADS_LABEL_LEAD      rótulo da conversão "Envio do formulário"
//   NEXT_PUBLIC_GOOGLE_ADS_LABEL_PHONE     rótulo da conversão "Clique no telefone"
//
// Sem os rótulos do Google Ads, dá para importar as conversões direto do GA4:
// marque os eventos abaixo como "evento principal" no GA4 e importe no Google Ads.

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
  }
}

export const GA_MEASUREMENT_ID = 'G-KRNJDTYQKY'
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? ''
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? ''

export type ConversionKind = 'whatsapp' | 'phone' | 'email' | 'lead'

// Nome do evento no GA4 para cada tipo de conversão.
const GA4_EVENTS: Record<ConversionKind, string> = {
  whatsapp: 'clique_whatsapp',
  phone: 'clique_telefone',
  email: 'clique_email',
  lead: 'envio_formulario',
}

// Evento padrão da Meta para cada tipo de conversão.
const META_EVENTS: Record<ConversionKind, string> = {
  whatsapp: 'Contact',
  phone: 'Contact',
  email: 'Contact',
  lead: 'Lead',
}

const GOOGLE_ADS_LABELS: Partial<Record<ConversionKind, string | undefined>> = {
  whatsapp: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP,
  lead: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_LEAD,
  phone: process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_PHONE,
}

export interface ConversionParams {
  /** Onde o clique aconteceu (ex.: botao-flutuante, hero, contato). */
  local?: string
  /** Serviço escolhido no formulário ou página de serviço visitada. */
  servico?: string
}

export function trackConversion(kind: ConversionKind, params: ConversionParams = {}) {
  if (typeof window === 'undefined') return

  // Nas páginas /servicos/<slug>, o serviço vem do próprio endereço.
  const servicoDaPagina = window.location.pathname.match(/^\/servicos\/([^/]+)/)?.[1]

  const data = {
    local: params.local ?? 'pagina',
    servico: params.servico ?? servicoDaPagina,
    pagina: window.location.pathname,
  }

  try {
    window.gtag?.('event', GA4_EVENTS[kind], data)

    const label = GOOGLE_ADS_LABELS[kind]
    if (GOOGLE_ADS_ID && label) {
      window.gtag?.('event', 'conversion', { send_to: `${GOOGLE_ADS_ID}/${label}` })
    }

    if (META_PIXEL_ID) {
      window.fbq?.('track', META_EVENTS[kind], {
        content_name: data.servico ?? data.local,
      })
    }
  } catch {
    // Rastreamento nunca pode quebrar o clique ou o envio do formulário.
  }
}

/** Identifica links de WhatsApp, telefone e e-mail. */
export function conversionKindFromHref(href: string): ConversionKind | null {
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href)) return 'whatsapp'
  if (href.startsWith('tel:')) return 'phone'
  if (href.startsWith('mailto:')) return 'email'
  return null
}
