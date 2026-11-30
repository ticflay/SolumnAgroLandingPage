import type { Metadata } from 'next'
import NavWrapper from '@/components/layout/NavWrapper'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/layout/WhatsAppButton'
import LicenseChecklist from '@/components/sections/LicenseChecklist'
import { BASE_OPEN_GRAPH } from '@/lib/site'

const PATH = '/precisa-de-licenca-ambiental'
const TITLE = 'Seu imóvel ou atividade precisa de licença ambiental? Faça o checklist | Solumn'
const DESCRIPTION =
  'Responda 8 perguntas rápidas e descubra se a sua propriedade rural, agroindústria ou obra provavelmente precisa de licença ambiental, outorga ou autorização de supressão.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...BASE_OPEN_GRAPH, url: PATH, title: TITLE, description: DESCRIPTION },
}

const CHECKED_ITEMS = [
  'Tipo e porte da atividade',
  'Desmatamento e abertura de área',
  'Áreas de preservação (APP)',
  'Uso de água e outorga',
  'Efluentes e resíduos',
  'CAR e licenças existentes',
]

export default function ChecklistLicencaPage() {
  return (
    <main>
      <NavWrapper />

      <section className="relative overflow-hidden border-b border-line pt-[72px]">
        <svg
          width="900"
          height="700"
          viewBox="0 0 900 700"
          className="pointer-events-none absolute -right-[260px] top-0"
          aria-hidden="true"
        >
          <g fill="none" stroke="#DDE7DF" strokeWidth="1.5">
            <path d="M120 350 C120 170 320 80 500 110 C680 140 790 290 740 450 C690 610 430 640 290 560 C190 504 120 440 120 350Z" />
            <path d="M210 350 C210 220 360 160 490 180 C620 200 690 310 650 420 C610 530 430 550 330 490 C260 450 210 410 210 350Z" />
            <path d="M300 350 C300 270 400 230 480 245 C560 260 600 330 575 395 C550 460 440 470 380 430 C330 400 300 390 300 350Z" />
          </g>
        </svg>

        <div className="relative mx-auto grid w-full max-w-[1200px] items-start gap-12 px-6 py-14 md:py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="flex flex-col gap-6 lg:sticky lg:top-[112px]">
            <nav aria-label="Você está em" className="font-mono text-xs text-muted-soft">
              <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
                <li>
                  <a href="/" className="text-muted-soft no-underline hover:text-forest">
                    Início
                  </a>{' '}
                  /
                </li>
                <li aria-current="page" className="text-ink">
                  Checklist de licença ambiental
                </li>
              </ol>
            </nav>
            <span className="self-start rounded-sm bg-contour px-2.5 py-1.5 font-mono text-xs tracking-[0.06em] text-forest-dark">
              CHECKLIST GRATUITO · 2 MINUTOS
            </span>
            <h1 className="m-0 text-[clamp(34px,4.6vw,56px)] font-bold leading-[1.05] tracking-[-0.03em]">
              Seu imóvel ou atividade precisa de <span className="text-forest">licença ambiental</span>?
            </h1>
            <p className="m-0 max-w-[520px] text-lg leading-[1.7] text-muted">
              Responda 8 perguntas rápidas e veja se a sua propriedade, agroindústria ou obra
              provavelmente precisa de licença, outorga de água ou autorização para desmatar.
            </p>
            {/* No celular a lista fica oculta para o checklist aparecer logo. */}
            <div className="hidden flex-col gap-3 lg:flex">
              <span className="font-mono text-xs text-muted-soft">O QUE O CHECKLIST AVALIA</span>
              <ul className="m-0 grid list-none gap-x-6 gap-y-2 p-0 text-[15px] sm:grid-cols-2">
                {CHECKED_ITEMS.map((item) => (
                  <li key={item} className="border-t border-contour pt-2">
                    ✓ {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <LicenseChecklist />
        </div>
      </section>

      <section className="bg-sheet">
        <div className="mx-auto flex w-full max-w-[900px] flex-col gap-4 px-6 py-14 md:py-16">
          <h2 className="m-0 text-2xl font-bold tracking-[-0.01em]">Por que vale verificar agora</h2>
          <p className="m-0 leading-[1.7] text-muted">
            Operar sem a licença ou a autorização exigida pode render multa, embargo da área e
            bloqueio do crédito rural. As regras de enquadramento variam conforme o estado, o porte e
            o potencial poluidor da atividade. Este checklist é uma triagem inicial: para ter certeza
            do que o seu caso exige, nossa equipe analisa o enquadramento junto ao órgão ambiental
            competente, com ART inclusa.
          </p>
          <a href="/servicos/licenciamento-ambiental" className="self-start font-mono text-sm text-forest">
            Conheça o serviço de licenciamento ambiental →
          </a>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  )
}
