'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, Loader2, MessageCircle, RotateCcw } from 'lucide-react'
import { WHATSAPP_NUMBER } from '@/lib/constants'
import {
  CHECKLIST_QUESTIONS,
  evaluateChecklist,
  formatWhatsApp,
  isValidWhatsApp,
  type ChecklistAnswers,
  type ChecklistResult,
} from '@/lib/license-checklist'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

const inputBase =
  'w-full rounded border bg-sheet px-3.5 py-[13px] font-sans text-base text-ink outline-none transition-colors duration-200 focus:border-2 focus:border-forest focus:px-[13px] focus:py-3 focus-visible:outline-none'
const inputClass = `${inputBase} border-line-strong`
const inputErrorClass = `${inputBase} border-[#B3261E]`
const errorClass = 'mt-1 text-[13px] text-[#B3261E]'

const TOTAL = CHECKLIST_QUESTIONS.length
const LEAD_STEP = TOTAL

const LEVEL_STYLE: Record<ChecklistResult['level'], { tag: string; tagClass: string; bar: string }> = {
  alta: { tag: 'ALTA CHANCE', tagClass: 'bg-marker text-ink', bar: 'border-marker' },
  media: { tag: 'PODE PRECISAR', tagClass: 'bg-contour text-forest-dark', bar: 'border-forest' },
  baixa: { tag: 'BAIXA CHANCE', tagClass: 'bg-contour text-forest-dark', bar: 'border-varzea' },
}

interface LeadFields {
  nome: string
  whatsapp: string
  cidade: string
}

interface LeadErrors {
  nome?: string
  whatsapp?: string
}

function buildWhatsAppUrl(nome: string, cidade: string, result: ChecklistResult) {
  const lines = [
    'Olá! Fiz o checklist de licença ambiental no site.',
    `Nome: ${nome}`,
    cidade ? `Cidade/UF: ${cidade}` : '',
    `Resultado: ${result.title}`,
    'Gostaria de falar com um especialista.',
  ].filter(Boolean)
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`
}

export default function LicenseChecklist() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<ChecklistAnswers>({})
  const [fields, setFields] = useState<LeadFields>({ nome: '', whatsapp: '', cidade: '' })
  const [errors, setErrors] = useState<LeadErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<ChecklistResult | null>(null)
  const [leadFailed, setLeadFailed] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)

  function goTo(next: number) {
    setStep(next)
    // Em telas pequenas, mantém o card à vista ao trocar de etapa.
    const top = topRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function choose(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
    if (step === 0) window.gtag?.('event', 'checklist_start')
    // Pequena pausa para a pessoa ver a opção marcada antes de avançar.
    window.setTimeout(() => goTo(step + 1), 180)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name } = e.target
    const value = name === 'whatsapp' ? formatWhatsApp(e.target.value) : e.target.value
    setFields((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: LeadErrors = {}
    if (!fields.nome.trim()) errs.nome = 'Informe seu nome.'
    if (!isValidWhatsApp(fields.whatsapp)) errs.whatsapp = 'Informe um WhatsApp com DDD.'
    if (errs.nome || errs.whatsapp) {
      setErrors(errs)
      return
    }

    setIsSubmitting(true)
    const evaluated = evaluateChecklist(answers)
    let failed = false
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, answers }),
      })
      if (!res.ok) failed = true
    } catch {
      failed = true
    }
    if (!failed) window.gtag?.('event', 'generate_lead', { lead_source: 'checklist_licenca', result: evaluated.level })

    // O resultado aparece mesmo se o envio falhar: a pessoa não fica sem
    // resposta, e o botão do WhatsApp leva os dados até a equipe.
    setLeadFailed(failed)
    setResult(evaluated)
    setIsSubmitting(false)
    goTo(LEAD_STEP + 1)
  }

  function restart() {
    setAnswers({})
    setResult(null)
    setLeadFailed(false)
    goTo(0)
  }

  const progress = Math.min(step, TOTAL) / TOTAL
  const question = CHECKLIST_QUESTIONS[step]

  return (
    <div ref={topRef} className="scroll-mt-[96px] rounded-lg border border-line bg-sheet shadow-[0_10px_30px_rgba(19,38,28,0.08)]">
      {/* Progresso */}
      {step <= LEAD_STEP && (
        <div className="flex flex-col gap-3 border-b border-line px-6 pb-5 pt-6 md:px-8">
          <div className="flex items-center justify-between gap-4 font-mono text-xs text-muted-soft">
            <span>
              {step < TOTAL ? `PERGUNTA ${String(step + 1).padStart(2, '0')} DE ${String(TOTAL).padStart(2, '0')}` : 'ÚLTIMA ETAPA'}
            </span>
            {step > 0 && (
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                className="flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-mono text-xs text-muted-soft hover:text-forest"
              >
                <ArrowLeft size={14} /> VOLTAR
              </button>
            )}
          </div>
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-contour"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOTAL}
            aria-valuenow={Math.min(step, TOTAL)}
            aria-label="Progresso do checklist"
          >
            <div className="h-full bg-forest transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      )}

      <div className="px-6 py-7 md:px-8 md:py-8">
        {/* Perguntas */}
        {question && (
          <fieldset key={question.id} className="m-0 flex flex-col gap-5 border-0 p-0">
            <legend className="mb-1 p-0">
              <span className="block text-[clamp(22px,2.6vw,28px)] font-bold leading-[1.2] tracking-[-0.01em]">
                {question.question}
              </span>
              {question.help && (
                <span className="mt-2 block text-[15px] leading-[1.6] text-muted">{question.help}</span>
              )}
            </legend>
            <div className={`grid gap-3 ${question.options.length > 4 ? 'sm:grid-cols-2' : ''}`}>
              {question.options.map((opt) => {
                const isSelected = answers[question.id] === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => choose(question.id, opt.value)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[56px] cursor-pointer flex-col items-start justify-center gap-0.5 rounded border px-4 py-3 text-left font-sans transition-colors duration-150 ${
                      isSelected
                        ? 'border-2 border-forest bg-contour px-[15px] py-[11px]'
                        : 'border-line-strong bg-paper hover:border-forest hover:bg-contour/50'
                    }`}
                  >
                    <span className="text-base font-semibold text-ink">{opt.label}</span>
                    {opt.hint && <span className="text-[13px] leading-[1.4] text-muted">{opt.hint}</span>}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        {/* Captação do lead */}
        {step === LEAD_STEP && (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-[clamp(22px,2.6vw,28px)] font-bold leading-[1.2] tracking-[-0.01em]">
                Seu resultado está pronto
              </span>
              <span className="text-[15px] leading-[1.6] text-muted">
                Informe seu nome e WhatsApp para ver o resultado. Se quiser, um especialista da Solumn
                entra em contato para tirar suas dúvidas, sem compromisso.
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="lead-nome" className="text-sm font-semibold">
                Nome
              </label>
              <input
                id="lead-nome"
                name="nome"
                autoComplete="name"
                className={errors.nome ? inputErrorClass : inputClass}
                placeholder="Seu nome"
                value={fields.nome}
                onChange={handleChange}
                aria-invalid={!!errors.nome}
              />
              {errors.nome && <p className={errorClass}>{errors.nome}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="lead-whatsapp" className="text-sm font-semibold">
                WhatsApp com DDD
              </label>
              <input
                id="lead-whatsapp"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                className={errors.whatsapp ? inputErrorClass : inputClass}
                placeholder="(00) 00000-0000"
                value={fields.whatsapp}
                onChange={handleChange}
                aria-invalid={!!errors.whatsapp}
              />
              {errors.whatsapp && <p className={errorClass}>{errors.whatsapp}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="lead-cidade" className="text-sm font-semibold">
                Cidade e estado <span className="font-normal text-muted-soft">(opcional)</span>
              </label>
              <input
                id="lead-cidade"
                name="cidade"
                autoComplete="address-level2"
                className={inputClass}
                placeholder="Ex.: Petrolina/PE"
                value={fields.cidade}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded border-0 bg-forest px-[22px] py-4 font-sans text-base font-semibold text-white transition-colors duration-200 hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Calculando...
                </>
              ) : (
                'Ver meu resultado →'
              )}
            </button>
            <span className="text-[13px] text-muted-soft">
              Seus dados são usados apenas para responder sobre este resultado.
            </span>
          </form>
        )}

        {/* Resultado */}
        {step > LEAD_STEP && result && (
          <div className="flex flex-col gap-6" aria-live="polite">
            <div className={`flex flex-col gap-3 border-l-4 pl-5 ${LEVEL_STYLE[result.level].bar}`}>
              <span
                className={`self-start rounded-sm px-2 py-1 font-mono text-[11px] tracking-[0.06em] ${LEVEL_STYLE[result.level].tagClass}`}
              >
                {LEVEL_STYLE[result.level].tag}
              </span>
              <h2 className="m-0 text-[clamp(24px,3vw,32px)] font-bold leading-[1.15] tracking-[-0.02em]">
                {result.title}
              </h2>
              <p className="m-0 text-base leading-[1.7] text-muted">{result.summary}</p>
            </div>

            {result.findings.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="font-mono text-xs text-muted-soft">PONTOS DE ATENÇÃO</span>
                <ul className="m-0 flex list-none flex-col border-b border-contour p-0">
                  {result.findings.map((f) => (
                    <li key={f} className="flex gap-3 border-t border-contour py-3 text-[15px] leading-[1.6]">
                      <span aria-hidden="true" className="font-mono text-forest">
                        →
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col gap-3 rounded-lg bg-paper p-5">
              <span className="text-base font-semibold">Quer saber exatamente o que o seu caso exige?</span>
              <span className="text-[15px] leading-[1.6] text-muted">
                {leadFailed
                  ? 'Não conseguimos registrar seus dados agora. Fale com a gente pelo WhatsApp e já levamos seu resultado.'
                  : 'Recebemos suas respostas. Um especialista pode analisar o enquadramento no seu estado e indicar o caminho, com ART inclusa.'}
              </span>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={buildWhatsAppUrl(fields.nome.trim(), fields.cidade.trim(), result)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <MessageCircle size={18} /> Falar com especialista
                </a>
                <a href="/#contato" className="btn-outline">
                  Solicitar orçamento
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] leading-[1.5] text-muted-soft">
                Triagem inicial, não substitui a análise técnica nem a consulta ao órgão ambiental.
              </span>
              <button
                type="button"
                onClick={restart}
                className="flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-mono text-xs text-muted-soft hover:text-forest"
              >
                <RotateCcw size={14} /> REFAZER
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
