type ResumoCardProps = {
  titulo: string
  valor: number | string
  icone: React.ReactNode
}

function ResumoCard({ titulo, valor, icone }: ResumoCardProps) {
  return (
    <article className="flex min-h-[60px] min-w-0 items-center gap-3 rounded-md border border-border bg-white px-3.5 py-3 text-foreground">
      <div className="grid size-[30px] shrink-0 place-items-center rounded-[5px] bg-secondary text-base text-primary [&_svg]:size-4">{icone}</div>
      <div className="min-w-0">
        <p className="mb-0.5 font-mono text-[9px] font-medium uppercase leading-[1.4] tracking-[0.06em] text-[#526783]">{titulo}</p>
        <strong className="block text-xl font-semibold leading-[1.1]">{valor}</strong>
      </div>
    </article>
  )
}

export default ResumoCard
