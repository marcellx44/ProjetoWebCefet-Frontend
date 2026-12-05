import { Link } from 'react-router'

export function Footer() {
  return (
    <footer className="flex min-h-44 w-full items-center bg-sidebar px-[clamp(24px,5.6vw,80px)] py-8 text-sidebar-foreground max-[520px]:min-h-40 max-[520px]:px-6 max-[520px]:py-7">
      <div className="flex w-full items-center justify-between gap-8 max-[520px]:items-start max-[520px]:flex-col max-[520px]:gap-5">
        <div>
          <Link className="inline-flex items-center gap-2 text-inherit no-underline" to="/" aria-label="Cursos Cefet, página inicial">
            <span className="grid size-8 place-items-center rounded-lg bg-primary font-mono text-mono-label font-bold text-highlight" aria-hidden="true">&gt;_</span>
            <span className="text-base tracking-[-0.03em]"><strong>Cursos</strong><span className="text-chart-3">Cefet</span></span>
          </Link>
          <p className="mt-2.5 text-body-sm leading-[18px] text-chart-3">Plataforma de cursos online · Projeto Web CEFET-RJ</p>
        </div>

        <Link className="text-label-sm text-sidebar-foreground no-underline hover:text-chart-3 hover:underline hover:underline-offset-4" to="/aluno/certificados">
          Verificar certificado
        </Link>
      </div>
    </footer>
  )
}

export default Footer
