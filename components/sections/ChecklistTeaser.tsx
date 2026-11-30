import FadeIn from '@/components/ui/FadeIn'

const CHECKLIST_PATH = '/precisa-de-licenca-ambiental'

export default function ChecklistTeaser() {
  return (
    <section aria-labelledby="checklist-teaser-title">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:py-20">
        <FadeIn>
          <div className="relative grid gap-8 overflow-hidden rounded-lg bg-forest p-8 text-white md:p-12 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <svg
              width="420"
              height="300"
              viewBox="0 0 320 240"
              className="pointer-events-none absolute -bottom-12 -right-12"
              aria-hidden="true"
            >
              <g fill="none" stroke="#2F8A71" strokeWidth="1.5">
                <path d="M20 240 C40 140 160 90 320 110" />
                <path d="M80 240 C100 170 200 140 320 150" />
                <path d="M140 240 C160 200 240 185 320 190" />
              </g>
            </svg>
            <div className="relative flex flex-col gap-4">
              <span className="font-mono text-[13px] text-[#CDE6DA]">CHECKLIST GRATUITO · 2 MINUTOS</span>
              <h2
                id="checklist-teaser-title"
                className="m-0 text-[clamp(28px,3.6vw,42px)] font-bold leading-[1.1] tracking-[-0.02em]"
              >
                Seu imóvel ou atividade precisa de licença ambiental?
              </h2>
              <p className="m-0 max-w-[560px] text-lg leading-[1.6] text-[#D7EDE3]">
                Responda 8 perguntas e descubra se você precisa de licença, outorga de água ou
                autorização para desmatar antes de levar multa ou ter o crédito travado.
              </p>
            </div>
            <div className="relative flex flex-col gap-3">
              <a
                href={CHECKLIST_PATH}
                className="rounded bg-sheet px-6 py-[15px] text-center text-base font-semibold text-ink no-underline transition-colors duration-200 hover:bg-paper"
              >
                Fazer o checklist →
              </a>
              <span className="text-center font-mono text-xs text-[#CDE6DA]">Sem custo · Resultado na hora</span>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
