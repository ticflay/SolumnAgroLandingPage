import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

interface ContactPayload {
  nome?: string
  email?: string
  telefone?: string
  /** Campo antigo (e-mail ou telefone num só), aceito para versões em cache do site. */
  contato?: string
  servico?: string
  detalhes?: string
  aceitaEmails?: boolean
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(body: ContactPayload): string | null {
  if (!body.nome?.trim()) return 'Nome é obrigatório.'
  if (!body.servico?.trim()) return 'Tipo de serviço é obrigatório.'
  const email = body.email?.trim()
  if (email && !EMAIL_REGEX.test(email)) return 'Informe um e-mail válido.'
  if (!email && !body.telefone?.trim() && !body.contato?.trim()) return 'Informe e-mail ou telefone.'
  return null
}

// Os campos vêm de um formulário público; escapar evita HTML injetado no e-mail.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function row(label: string, value: string | undefined) {
  if (!value?.trim()) return ''
  return `<tr><td style="padding:8px 0;color:#6b7280;width:140px;vertical-align:top">${label}</td><td style="padding:8px 0;font-weight:500">${escapeHtml(value.trim())}</td></tr>`
}

export async function POST(req: NextRequest) {
  let body: ContactPayload
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
  }

  const error = validate(body)
  if (error) {
    return NextResponse.json({ error }, { status: 400 })
  }

  const email = body.email?.trim() ?? ''
  const aceitaEmails = body.aceitaEmails === true && !!email

  const resend = new Resend(process.env.RESEND_API_KEY)

  const html = `
    <h2 style="color:#14532d">Novo orçamento solicitado</h2>
    <table style="border-collapse:collapse;width:100%;max-width:520px">
      ${row('Nome', body.nome)}
      ${row('E-mail', email)}
      ${row('Telefone', body.telefone)}
      ${row('Contato', body.contato)}
      ${row('Serviço', body.servico)}
      ${row('Detalhes', body.detalhes)}
      ${row('Aceita e-mails', email ? (aceitaEmails ? 'Sim' : 'Não') : undefined)}
    </table>
  `

  await resend.emails.send({
    from: 'Solum Agro — Site <onboarding@resend.dev>',
    to: 'consultoriasolum@gmail.com',
    ...(email ? { replyTo: email } : {}),
    subject: `Novo orçamento: ${body.servico?.trim()} — ${body.nome?.trim()}`,
    html,
  })

  // Quem marcou a caixa de consentimento entra na lista de e-mail marketing
  // (segmento do Resend). Só roda quando RESEND_SEGMENT_ID está configurado na
  // Vercel; uma falha aqui não impede o envio do orçamento.
  const segmentId = process.env.RESEND_SEGMENT_ID
  if (aceitaEmails && segmentId) {
    try {
      const { error: contactError } = await resend.contacts.create({
        email,
        firstName: body.nome?.trim().split(/\s+/)[0],
        unsubscribed: false,
        segments: [{ id: segmentId }],
      })
      if (contactError) console.error('Falha ao adicionar contato à lista de e-mails', contactError)
    } catch (err) {
      console.error('Falha ao adicionar contato à lista de e-mails', err)
    }
  }

  return NextResponse.json({ success: true })
}
