// Checklist "Seu imóvel ou atividade precisa de licença ambiental?".
// É uma triagem inicial, não um enquadramento oficial: as regras mudam de
// estado para estado e de município para município. Por isso o resultado
// sempre fala em probabilidade e leva para a conversa com um especialista.
//
// O mesmo arquivo é usado pela página (para mostrar o resultado) e pela
// rota /api/lead (que recalcula o resultado antes de mandar o e-mail).

export interface ChecklistOption {
  value: string
  label: string
  hint?: string
  points: number
}

export interface ChecklistQuestion {
  id: string
  question: string
  help?: string
  options: ChecklistOption[]
}

const YES_NO_UNSURE = (yesPoints: number): ChecklistOption[] => [
  { value: 'sim', label: 'Sim', points: yesPoints },
  { value: 'nao', label: 'Não', points: 0 },
  { value: 'nao-sei', label: 'Não sei', points: 1 },
]

export const CHECKLIST_QUESTIONS: ChecklistQuestion[] = [
  {
    id: 'atividade',
    question: 'Qual é a principal atividade do imóvel ou do empreendimento?',
    options: [
      { value: 'agricultura', label: 'Agricultura', hint: 'Lavouras, fruticultura, silvicultura', points: 1 },
      { value: 'pecuaria', label: 'Pecuária ou criação', hint: 'Bovinos, suínos, aves, peixes', points: 2 },
      {
        value: 'agroindustria',
        label: 'Agroindústria',
        hint: 'Laticínio, abate, beneficiamento, armazenagem',
        points: 3,
      },
      { value: 'mineracao', label: 'Extração mineral', hint: 'Areia, argila, cascalho, pedra', points: 4 },
      {
        value: 'empreendimento',
        label: 'Obra ou loteamento',
        hint: 'Construção, loteamento, infraestrutura',
        points: 3,
      },
      { value: 'outra', label: 'Outra atividade', points: 1 },
    ],
  },
  {
    id: 'porte',
    question: 'Qual o porte da atividade?',
    help: 'Pense na área ocupada, no número de animais ou no volume produzido.',
    options: [
      { value: 'pequeno', label: 'Pequeno', hint: 'Produção familiar ou de baixa escala', points: 0 },
      { value: 'medio', label: 'Médio', hint: 'Produção comercial regular', points: 1 },
      { value: 'grande', label: 'Grande', hint: 'Escala industrial, confinamento, áreas extensas', points: 2 },
    ],
  },
  {
    id: 'supressao',
    question: 'Vai desmatar ou abrir área nova com vegetação nativa?',
    help: 'Inclui retirada de mata, cerrado ou caatinga para plantio, pasto ou construção.',
    options: YES_NO_UNSURE(3),
  },
  {
    id: 'app',
    question: 'Existe intervenção perto de rio, nascente, açude ou encosta?',
    help: 'Essas faixas costumam ser Áreas de Preservação Permanente (APP).',
    options: YES_NO_UNSURE(3),
  },
  {
    id: 'agua',
    question: 'A atividade usa água de poço, rio ou barragem?',
    help: 'Por exemplo para irrigação, dessedentação em grande volume ou processo industrial.',
    options: YES_NO_UNSURE(2),
  },
  {
    id: 'residuos',
    question: 'A atividade gera efluentes, dejetos ou resíduos em volume?',
    help: 'Dejetos de suínos e aves, água de lavagem, embalagens de agrotóxico, resíduos de processo.',
    options: YES_NO_UNSURE(2),
  },
  {
    id: 'car',
    question: 'O imóvel já tem CAR (Cadastro Ambiental Rural)?',
    options: [
      { value: 'sim', label: 'Sim', points: 0 },
      { value: 'nao', label: 'Não', points: 1 },
      { value: 'nao-sei', label: 'Não sei', points: 1 },
      { value: 'nao-rural', label: 'Não é imóvel rural', points: 0 },
    ],
  },
  {
    id: 'licenca',
    question: 'A atividade já tem alguma licença ambiental?',
    options: [
      { value: 'valida', label: 'Sim, válida', points: 0 },
      { value: 'vencendo', label: 'Sim, vencida ou perto de vencer', points: 2 },
      { value: 'nao', label: 'Não tem', points: 1 },
      { value: 'nao-sei', label: 'Não sei', points: 1 },
    ],
  },
]

export type ChecklistAnswers = Record<string, string>

export type ResultLevel = 'alta' | 'media' | 'baixa'

export interface ChecklistResult {
  level: ResultLevel
  title: string
  summary: string
  /** Pontos de atenção específicos das respostas dadas. */
  findings: string[]
  score: number
}

const RESULT_TEXT: Record<ResultLevel, { title: string; summary: string }> = {
  alta: {
    title: 'Grande chance de precisar de licença ambiental',
    summary:
      'Pelas suas respostas, a atividade tem características que normalmente exigem licenciamento ou autorizações do órgão ambiental. Operar sem elas pode gerar multa, embargo e bloqueio de crédito rural.',
  },
  media: {
    title: 'Pode precisar de licença: vale confirmar o enquadramento',
    summary:
      'Algumas respostas indicam exigências ambientais. Dependendo do porte e das regras do seu estado, pode ser necessária uma licença, uma autorização específica ou uma declaração de dispensa.',
  },
  baixa: {
    title: 'Baixa chance de precisar de licença completa',
    summary:
      'Pelas suas respostas, a atividade parece de baixo impacto. Mesmo assim, muitos órgãos pedem uma declaração de dispensa ou o CAR em dia, e uma mudança no projeto pode alterar esse quadro.',
  },
}

export function isChecklistComplete(answers: ChecklistAnswers): boolean {
  return CHECKLIST_QUESTIONS.every((q) => q.options.some((o) => o.value === answers[q.id]))
}

export function getOptionLabel(questionId: string, value: string | undefined): string {
  const q = CHECKLIST_QUESTIONS.find((item) => item.id === questionId)
  return q?.options.find((o) => o.value === value)?.label ?? '—'
}

export function evaluateChecklist(answers: ChecklistAnswers): ChecklistResult {
  let score = 0
  for (const q of CHECKLIST_QUESTIONS) {
    score += q.options.find((o) => o.value === answers[q.id])?.points ?? 0
  }

  const findings: string[] = []
  if (['agroindustria', 'mineracao', 'empreendimento'].includes(answers.atividade)) {
    findings.push('Esse tipo de atividade costuma estar na lista das que exigem licenciamento ambiental.')
  }
  if (answers.supressao === 'sim') {
    findings.push('Desmatar ou abrir área nova exige Autorização de Supressão de Vegetação (ASV) antes de começar.')
  }
  if (answers.app === 'sim') {
    findings.push('Intervir em APP só é permitido em casos específicos e com autorização do órgão ambiental.')
  }
  if (answers.agua === 'sim') {
    findings.push('Captar água de poço, rio ou barragem normalmente exige outorga de uso da água.')
  }
  if (answers.residuos === 'sim') {
    findings.push('Efluentes e resíduos precisam de destinação correta, geralmente avaliada no licenciamento.')
  }
  if (answers.car === 'nao' || answers.car === 'nao-sei') {
    findings.push('Todo imóvel rural precisa estar inscrito no CAR. Ele é exigido para crédito rural e para licenciar.')
  }
  if (answers.licenca === 'vencendo') {
    findings.push('A renovação deve ser pedida com pelo menos 120 dias de antecedência do vencimento.')
  }
  const unsure = CHECKLIST_QUESTIONS.filter((q) => answers[q.id] === 'nao-sei').length
  if (unsure >= 2) {
    findings.push('Algumas respostas ficaram em aberto. Uma visita técnica esclarece esses pontos.')
  }

  // Desmatamento ou intervenção em APP já pedem autorização por si só.
  const hasDirectTrigger = answers.supressao === 'sim' || answers.app === 'sim'
  let level: ResultLevel
  if (score >= 7 || hasDirectTrigger) level = 'alta'
  else if (score >= 4) level = 'media'
  else level = 'baixa'

  return { level, ...RESULT_TEXT[level], findings, score }
}

/** Deixa só os dígitos e tira o 55 do começo, se houver. */
export function normalizeWhatsApp(value: string): string {
  const digits = value.replace(/\D/g, '')
  return digits.length > 11 && digits.startsWith('55') ? digits.slice(2) : digits
}

export function isValidWhatsApp(value: string): boolean {
  const digits = normalizeWhatsApp(value)
  return digits.length === 10 || digits.length === 11
}

export function formatWhatsApp(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}
