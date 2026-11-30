import {
  type LucideIcon,
  FileText,
  TreePine,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ClipboardList,
  FileCheck,
} from 'lucide-react'

export interface NavSubItem {
  label: string
  href: string
}

export interface NavSubGroup {
  label: string
  href: string
  items: NavSubItem[]
}

export interface NavLink {
  label: string
  href: string
  subGroups?: NavSubGroup[]
  /** Só aparece quando a seção de depoimentos está habilitada. */
  requiresReviews?: boolean
}

export const NAV_LINKS: NavLink[] = [
  {
    label: 'Serviços',
    href: '/servicos',
    subGroups: [
      {
        label: 'Projetos Ambientais',
        href: '/servicos#projetos-ambientais',
        items: [
          { label: 'PRAD', href: '/servicos/prad-recuperacao-de-areas-degradadas' },
          { label: 'CAR', href: '/servicos/car-cadastro-ambiental-rural' },
          { label: 'Licenciamento Ambiental', href: '/servicos/licenciamento-ambiental' },
          { label: 'Regularização Fundiária', href: '/servicos/regularizacao-fundiaria' },
          { label: 'Laudos para Licenciamento', href: '/servicos/laudos-para-licenciamento-ambiental' },
        ],
      },
      {
        label: 'Laudos Agronômicos',
        href: '/servicos#laudos-agronomicos',
        items: [
          { label: 'Viabilidade Agrícola', href: '/servicos/laudo-de-viabilidade-agricola' },
          { label: 'Financiamento Rural', href: '/servicos/laudo-para-financiamento-rural' },
          { label: 'Receituário Agronômico', href: '/servicos/receituario-agronomico' },
        ],
      },
      {
        label: 'Outros Serviços',
        href: '/servicos#outros-servicos',
        items: [],
      },
    ],
  },
  { label: 'Como funciona', href: '/#processo' },
  { label: 'Depoimentos', href: '/#depoimentos', requiresReviews: true },
]

interface Service {
  id: string
  icon: LucideIcon
  title: string
  desc: string
  items: string[]
  isMostContracted?: boolean
  pageHref: string
}

export const SERVICES: Service[] = [
  {
    id: 'projetos',
    icon: TreePine,
    title: 'Projetos ambientais',
    desc: 'Soluções completas em regularização ambiental e fundiária, com acompanhamento técnico do início à aprovação nos órgãos competentes.',
    items: [
      'PRAD — Recuperação de áreas degradadas',
      'Regularização fundiária',
      'CAR — Cadastro Ambiental Rural',
      'Compensação e licenciamento ambiental',
    ],
    isMostContracted: true,
    pageHref: '/servicos#projetos-ambientais',
  },
  {
    id: 'laudos',
    icon: FileText,
    title: 'Laudos agronômicos',
    desc: 'Elaboração de laudos técnicos com emissão de ART para licenciamento ambiental, financiamentos, órgãos reguladores e processos judiciais.',
    items: [
      'Laudos de viabilidade agrícola',
      'Laudos para licenciamento',
      'Receituário agronômico',
      'Laudos para financiamento rural',
    ],
    pageHref: '/servicos#laudos-agronomicos',
  },
]

interface ProcessStep {
  num: string
  icon: LucideIcon
  title: string
  desc: string
  bullet: string
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    num: '01',
    icon: MessageCircle,
    title: 'Contato',
    desc: 'Preencha o formulário ou fale via WhatsApp. Entendemos sua necessidade com agilidade.',
    bullet: 'Sem compromisso, retorno em até 24h',
  },
  {
    num: '02',
    icon: ClipboardList,
    title: 'Diagnóstico',
    desc: 'Avaliamos o escopo e elaboramos uma proposta técnica e comercial personalizada.',
    bullet: 'Proposta detalhada com prazo e valor',
  },
  {
    num: '03',
    icon: MapPin,
    title: 'Execução',
    desc: 'Visitas de campo, coletas, análises e toda a elaboração técnica necessária.',
    bullet: 'Visitas in loco com relatório fotográfico',
  },
  {
    num: '04',
    icon: FileCheck,
    title: 'Entrega',
    desc: 'Documentação completa com ART, pronta para uso junto a órgãos e instituições.',
    bullet: 'ART inclusa e documentação completa',
  },
]

export const PROCESS_DELIVERABLES = [
  'Laudo técnico assinado',
  'ART emitida',
  'Memorial descritivo',
  'Relatório fotográfico',
]

export const TESTIMONIALS = [
  {
    text: 'A Solumn Soluções Ambientais entregou o PRAD no prazo e com uma qualidade técnica que nos surpreendeu. O órgão ambiental aprovou sem ressalvas.',
    author: 'Ricardo Mendes',
    role: 'Diretor de operações',
    company: 'Construtora Atlântica',
  },
  {
    text: 'Precisávamos de laudos agronômicos para um projeto de loteamento e a equipe foi extremamente ágil e profissional do início ao fim.',
    author: 'Fernanda Costa',
    role: 'Gerente de projetos',
    company: 'Grupo Terras do Norte',
  },
  {
    text: 'O suporte durante todo o processo de regularização fundiária foi impecável. Recomendo sem hesitar para qualquer empresa do setor.',
    author: 'Carlos Eduardo',
    role: 'Sócio-diretor',
    company: 'CE Empreendimentos',
  },
  {
    text: 'Contratamos a Solumn Soluções Ambientais para o CAR de uma área extensa e o processo foi conduzido com total segurança jurídica. Aprovação sem nenhuma pendência.',
    author: 'Marcelo Teixeira',
    role: 'Diretor financeiro',
    company: 'Agropecuária Teixeira',
  },
]

interface ContactItem {
  icon: LucideIcon
  text: string
  href?: string
}

export const CONTACT_INFO: ContactItem[] = [
  { icon: Phone, text: '(81) 98417-2325', href: 'tel:+5581984172325' },
  { icon: Mail, text: 'consultoriasolum@gmail.com', href: 'mailto:consultoriasolum@gmail.com' },
  { icon: MapPin, text: 'Atendimento em todo o Brasil' },
]

export const FOOTER_SERVICES = [
  { label: 'CAR', href: '/servicos/car-cadastro-ambiental-rural' },
  { label: 'PRAD', href: '/servicos/prad-recuperacao-de-areas-degradadas' },
  { label: 'Regularização fundiária', href: '/servicos/regularizacao-fundiaria' },
  { label: 'Laudos agronômicos', href: '/servicos#laudos-agronomicos' },
]

export const FOOTER_COMPANY = [
  { label: 'Como funciona', href: '/#processo' },
  { label: 'Depoimentos', href: '/#depoimentos', requiresReviews: true },
  { label: 'Checklist de licença ambiental', href: '/precisa-de-licenca-ambiental' },
  { label: 'Contato', href: '/#contato' },
]

export const WHATSAPP_NUMBER = '5581984172325'
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Olá, vim do site e gostaria de saber mais informações')}`
