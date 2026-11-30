'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { META_PIXEL_ID, conversionKindFromHref, trackConversion } from '@/lib/tracking'

// Escuta cliques em qualquer link de WhatsApp, telefone ou e-mail do site e
// registra a conversão. Assim, botões novos já entram no rastreamento sem
// precisar mexer em cada componente. Para nomear um botão nos relatórios,
// use o atributo data-track="nome-do-botao" no link.
export default function ConversionTracking() {
  const pathname = usePathname()
  const isFirstPage = useRef(true)

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target as Element | null
      const link = target?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link) return

      const kind = conversionKindFromHref(link.getAttribute('href') ?? '')
      if (!kind) return

      const local = link.dataset.track ?? link.parentElement?.closest('[id]')?.id ?? undefined
      trackConversion(kind, { local })
    }

    document.addEventListener('click', handleClick, { capture: true })
    return () => document.removeEventListener('click', handleClick, { capture: true })
  }, [])

  // O Pixel registra a primeira página ao carregar. Nas trocas de página
  // feitas pelo Next sem recarregar, registramos aqui.
  useEffect(() => {
    if (isFirstPage.current) {
      isFirstPage.current = false
      return
    }
    if (META_PIXEL_ID) window.fbq?.('track', 'PageView')
  }, [pathname])

  return null
}
