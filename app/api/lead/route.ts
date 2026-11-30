import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import {
  CHECKLIST_QUESTIONS,
  evaluateChecklist,
  formatWhatsApp,
  getOptionLabel,
  isChecklistComplete,
  isValidWhatsApp,
  normalizeWhatsApp,
  type ChecklistAnswers,
} from '@/lib/license-checklist'

interface LeadPayload {
  nome?: string
  whatsapp?: string
  cidade?: string
  answers?: ChecklistAnswers
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function POST(req: NextRequest) {
  let body: LeadPayload
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
  }

  const nome = body.nome?.trim().slice(0, 120) ?? ''
  const cidade = body.cidade?.trim().slice(0, 120) ?? ''
  const whatsapp = body.whatsapp ?? ''
  const answers = body.answers ?? {}

  if (!nome) return NextResponse.json({ error: 'Nome é obrigatório.' }, { status: 400 })
  if (!isValidWhatsApp(whatsapp)) {
    return NextResponse.json({ error: 'Informe um WhatsApp com DDD.' }, { status: 400 })
  }
  if (!isChecklistComplete(answers)) {
    return NextResponse.json({ error: 'Responda todas as perguntas.' }, { status: 400 })
  }

  // O resultado é recalculado aqui para o e-mail não depender do navegador.
  const result = evaluateChecklist(answers)
  const phone = normalizeWhatsApp(whatsapp)
  const waLink = `https://wa.me/55${phone}`

  const answerRows = CHECKLIST_QUESTIONS.map(
    (q) =>
      `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;vertical-align:top">${escapeHtml(q.question)}</td><td style="padding:6px 0;font-weight:500;vertical-align:top">${escapeHtml(getOptionLabel(q.id, answers[q.id]))}</td></tr>`,
  ).join('')

  const findings = result.findings.length
    ? `<ul style="padding-left:18px;margin:8px 0">${result.findings.map((f) => `<li style="margin:4px 0">${escapeHtml(f)}</li>`).join('')}</ul>`
    : ''

  const html = `
    <h2 style="color:#14532d;margin-bottom:4px">Novo lead: checklist de licença ambiental</h2>
    <p style="margin:0 0 16px;color:#6b7280">Resultado: <strong style="color:#13261C">${escapeHtml(result.title)}</strong></p>
    <table style="border-collapse:collapse;width:100%;max-width:560px">
      <tr><td style="padding:6px 12px 6px 0;color:#6b7280;width:160px">Nome</td><td style="padding:6px 0;font-weight:500">${escapeHtml(nome)}</td></tr>
      <tr><td style="padding:6px 12px 6px 0;color:#6b7280">WhatsApp</td><td style="padding:6px 0;font-weight:500"><a href="${waLink}">${escapeHtml(formatWhatsApp(phone))}</a></td></tr>
      ${cidade ? `<tr><td style="padding:6px 12px 6px 0;color:#6b7280">Cidade/UF</td><td style="padding:6px 0;font-weight:500">${escapeHtml(cidade)}</td></tr>` : ''}
    </table>
    ${findings ? `<h3 style="margin:20px 0 0;font-size:15px">Pontos de atenção</h3>${findings}` : ''}
    <h3 style="margin:20px 0 8px;font-size:15px">Respostas</h3>
    <table style="border-collapse:collapse;width:100%;max-width:560px;font-size:14px">${answerRows}</table>
  `

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error } = await resend.emails.send({
      from: 'Solum Agro — Site <onboarding@resend.dev>',
      to: 'consultoriasolum@gmail.com',
      subject: `Lead checklist de licença: ${nome} (${result.level === 'alta' ? 'alta chance' : result.level === 'media' ? 'pode precisar' : 'baixa chance'})`,
      html,
    })
    if (error) throw new Error(error.message)
  } catch (err) {
    console.error('Falha ao enviar lead do checklist', err)
    return NextResponse.json({ error: 'Não foi possível registrar agora.' }, { status: 502 })
  }

  return NextResponse.json({ success: true })
}
