import { useEffect, useState } from 'react'
import { Award, Check, Copy, Eye, KeyRound, X } from 'lucide-react'
import { Navigate } from 'react-router'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { getAuthErrorMessage } from '../../../lib/authError'
import { getAuthSession } from '../../../lib/authSession'
import { certificateService } from '../../../services/certificateService'
import { courseService } from '../../../services/courseService'
import type { Certificate } from '../../../types/certificate'
import type { Course } from '../../../types/course'

const formatDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('pt-BR').format(date)
}

function Certificados() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [copiedCode, setCopiedCode] = useState('')
  const [selectedCertificateId, setSelectedCertificateId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!accessToken) return
    let active = true
    setLoading(true)

    Promise.all([
      certificateService.listMine(accessToken),
      courseService.list(accessToken, { page: 1, limit: 100 }),
    ]).then(([certificateData, courseData]) => {
      if (!active) return
      setCertificates(certificateData)
      setCourses(courseData)
      setError('')
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar seus certificados.'))
        setCertificates([])
      }
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [accessToken, retry])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  async function copyVerificationLink(code: string) {
    try {
      await navigator.clipboard.writeText(certificateService.verificationUrl(code))
      setCopiedCode(code)
      window.setTimeout(() => setCopiedCode((current) => current === code ? '' : current), 2000)
    } catch {
      setCopiedCode('')
    }
  }

  const featuredCertificate = certificates[0]
  const selectedCertificate = certificates.find(({ id }) => id === selectedCertificateId) ?? null
  const courseTitle = (courseId: number) => courses.find(({ id }) => id === courseId)?.title ?? `Curso ${courseId}`

  return (
    <LayoutAluno caminho="~/aluno/certificados" className="min-h-screen">
      <div className="px-6 pb-[30px] pt-5 max-[760px]:px-[14px] max-[760px]:pb-[26px]">
        <header>
          <p className="mb-[5px] font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// ALUNO · CERTIFICADOS</p>
          <h1 className="m-0 text-2xl font-semibold leading-[1.3] tracking-[-0.025em] text-[#111827]">Meus certificados</h1>
          <span className="mt-[5px] block text-[11px] text-[#64748b]">Certificados emitidos pelo administrador para os cursos concluídos.</span>
        </header>

        <Separator className="my-[18px]" />

        {loading ? <p className="my-7 text-center text-[13px] text-[#64748b]" role="status">Carregando certificados…</p>
          : error ? <div className="my-7 text-center text-[13px] text-destructive" role="alert">{error}<div><button className="mt-2 text-primary underline" type="button" onClick={() => { setLoading(true); setRetry((count) => count + 1) }}>Tentar novamente</button></div></div>
            : featuredCertificate ? (
              <div className="grid grid-cols-1 gap-[18px] min-[761px]:grid-cols-[minmax(0,2fr)_minmax(220px,0.88fr)]">
                <article className="grid min-h-[182px] min-w-0 grid-cols-[92px_minmax(0,1fr)] overflow-hidden rounded-[7px] border border-border bg-white min-[521px]:grid-cols-[165px_minmax(0,1fr)]">
                  <div className="flex justify-center bg-[#102a49] bg-[linear-gradient(#17375c_1px,transparent_1px),linear-gradient(90deg,#17375c_1px,transparent_1px)] bg-size-[15px_15px] pt-[18px]" aria-hidden="true">
                    <span className="grid size-[42px] place-items-center rounded-[5px] bg-[#ffab00] text-[#0d2a42] [&_svg]:size-[23px] [&_svg]:stroke-2"><Award /></span>
                  </div>
                  <div className="p-[17px] min-[521px]:px-6 min-[521px]:py-5">
                    <p className="m-0 font-mono text-[9px] tracking-[0.04em] text-[#9a5b00]">// CERTIFICADO DE CONCLUSÃO</p>
                    <h2 className="mb-[7px] mt-2 text-xl font-semibold leading-[1.25] tracking-[-0.02em] text-[#111827] min-[521px]:text-2xl">{session.user.name}</h2>
                    <p className="m-0 text-xs text-[#64748b]">concluiu o curso {courseTitle(featuredCertificate.courseId)}</p>
                    <dl className="my-[14px] grid grid-cols-1 gap-2 min-[521px]:my-[18px] min-[521px]:grid-cols-2 min-[521px]:gap-[18px]">
                      <div><dt className="mb-[3px] font-mono text-[8px] text-[#64748b]">EMITIDO_EM</dt><dd className="m-0 font-mono text-[9px] text-foreground">{formatDate(featuredCertificate.issuedAt)}</dd></div>
                      <div><dt className="mb-[3px] font-mono text-[8px] text-[#64748b]">CÓDIGO</dt><dd className="m-0 font-mono text-[9px] text-foreground">{featuredCertificate.code}</dd></div>
                    </dl>
                    <span className={`inline-flex min-h-4 items-center gap-1 rounded-[3px] px-1.5 py-0.5 font-mono text-[8px] leading-[1.2] ${featuredCertificate.status === 'VALID' ? 'bg-[#d9f8e7] text-[#008747]' : 'bg-[#ffe0e0] text-[#c62828]'}`}><i className="size-1 rounded-full bg-current" aria-hidden="true" />{featuredCertificate.status === 'VALID' ? 'VÁLIDO' : 'REVOGADO'}</span>
                  </div>
                </article>

                <aside className="rounded-[7px] border border-border bg-white p-4 max-[760px]:order-1 min-[761px]:py-[17px]">
                  <h2 className="m-0 font-mono text-[9px] font-normal tracking-[0.04em] text-[#64748b]">// LINK PÚBLICO DE VERIFICAÇÃO</h2>
                  <p className="my-2.5 break-all font-mono text-[9px] leading-[1.6] text-primary">/certificates/verify/{featuredCertificate.code}</p>
                  <button className="inline-flex min-h-[34px] w-full cursor-pointer items-center justify-center gap-[7px] rounded-[5px] border border-[#cbd5e1] bg-white font-sans text-[10px] text-foreground hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] [&_svg]:size-[14px]" type="button" onClick={() => copyVerificationLink(featuredCertificate.code)}>
                    {copiedCode === featuredCertificate.code ? <Check aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
                    {copiedCode === featuredCertificate.code ? 'Link copiado' : 'Copiar link'}
                  </button>
                  <p className="mb-0 mt-3 font-mono text-[8px] text-[#64748b]">GET /certificates/verify/:code · público</p>
                </aside>
              </div>
            ) : (
              <p className="m-0 rounded-md border border-border bg-white p-[18px] text-xs text-[#64748b]">Você ainda não possui certificados. Após cumprir os requisitos, o administrador poderá emitir o certificado para sua conta.</p>
            )}

        <section className="mt-[18px]" aria-labelledby="certificados-lista-titulo">
          <div className="mb-[14px] flex items-center justify-between gap-3 max-[480px]:items-start max-[480px]:flex-col">
            <h2 className="m-0 text-xs font-medium text-foreground" id="certificados-lista-titulo">Todos os certificados</h2>
            <span className="font-mono text-[8px] text-[#64748b]">GET /certificates</span>
          </div>
          <div className="overflow-x-auto rounded-md border border-border bg-white">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead><tr>
                <th className="h-[30px] whitespace-nowrap bg-muted px-3 font-mono text-[8px] font-normal text-[#64748b]" scope="col">CURSO</th>
                <th className="h-[30px] whitespace-nowrap bg-muted px-3 font-mono text-[8px] font-normal text-[#64748b]" scope="col">CÓDIGO</th>
                <th className="h-[30px] whitespace-nowrap bg-muted px-3 font-mono text-[8px] font-normal text-[#64748b]" scope="col">EMITIDO EM</th>
                <th className="h-[30px] whitespace-nowrap bg-muted px-3 font-mono text-[8px] font-normal text-[#64748b]" scope="col">STATUS</th>
                <th className="h-[30px] w-[10%] whitespace-nowrap bg-muted px-3 text-center font-mono text-[8px] font-normal text-[#64748b]" scope="col">AÇÕES</th>
              </tr></thead>
              <tbody>
                {certificates.map((certificate) => (
                  <tr key={certificate.id}>
                    <td className="h-[46px] whitespace-nowrap border-t border-[#e4eaf1] px-3 text-[10px] text-foreground">{courseTitle(certificate.courseId)}</td>
                    <td className="h-[46px] whitespace-nowrap border-t border-[#e4eaf1] px-3 font-mono text-[9px] text-foreground">{certificate.code}</td>
                    <td className="h-[46px] whitespace-nowrap border-t border-[#e4eaf1] px-3 font-mono text-[9px] text-foreground">{formatDate(certificate.issuedAt)}</td>
                    <td className="h-[46px] whitespace-nowrap border-t border-[#e4eaf1] px-3 text-[10px] text-foreground"><span className={`inline-flex min-h-4 items-center gap-1 rounded-[3px] px-1.5 py-0.5 font-mono text-[8px] leading-[1.2] ${certificate.status === 'VALID' ? 'bg-[#d9f8e7] text-[#008747]' : 'bg-[#ffe0e0] text-[#c62828]'}`}><i className="size-1 rounded-full bg-current" aria-hidden="true" />{certificate.status === 'VALID' ? 'VÁLIDO' : 'REVOGADO'}</span></td>
                    <td className="h-[46px] whitespace-nowrap border-t border-[#e4eaf1] px-3 text-center text-[10px] text-foreground">
                      <button type="button" className="inline-grid size-[26px] cursor-pointer place-items-center rounded bg-transparent text-[#64748b] hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] [&_svg]:size-[13px]" aria-label={`Ver certificado de ${courseTitle(certificate.courseId)}`} onClick={() => setSelectedCertificateId(certificate.id)}><Eye aria-hidden="true" /></button>
                    </td>
                  </tr>
                ))}
                {!loading && !error && !certificates.length && <tr><td className="px-3 py-4 text-[10px] text-foreground" colSpan={5}>Você ainda não possui certificados.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {selectedCertificate && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-[rgb(15_27_42_/_45%)] p-5" onMouseDown={() => setSelectedCertificateId(null)}>
          <section className="relative w-full max-w-[420px] rounded-lg border border-border bg-white p-[26px] shadow-[0_24px_48px_-12px_rgb(13_42_66_/_25%)]" role="dialog" aria-modal="true" aria-labelledby="certificado-modal-titulo" onMouseDown={(event) => event.stopPropagation()}>
            <button className="absolute right-3 top-3 grid size-[30px] cursor-pointer place-items-center rounded bg-transparent text-[#64748b] hover:bg-muted focus-visible:outline-2 focus-visible:outline-[#589edb] [&_svg]:size-[17px]" type="button" onClick={() => setSelectedCertificateId(null)} aria-label="Fechar"><X aria-hidden="true" /></button>
            <p className="mb-2 mt-0 font-mono text-[9px] text-[#008747]">// CERTIFICADO {selectedCertificate.status === 'VALID' ? 'VÁLIDO' : 'REVOGADO'}</p>
            <h2 className="mb-2 mt-0 text-xl" id="certificado-modal-titulo">{courseTitle(selectedCertificate.courseId)}</h2>
            <span className="block text-xs text-[#64748b]">Emitido para {session.user.name} em {formatDate(selectedCertificate.issuedAt)}.</span>
            <code className="my-[14px] block font-mono text-[11px] text-foreground">{selectedCertificate.code}</code>
            <button className="inline-flex min-h-[34px] w-full cursor-pointer items-center justify-center gap-[7px] rounded-[5px] border border-[#cbd5e1] bg-white font-sans text-[10px] text-foreground hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] [&_svg]:size-[14px]" type="button" onClick={() => copyVerificationLink(selectedCertificate.code)}>
              {copiedCode === selectedCertificate.code ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copiedCode === selectedCertificate.code ? 'Link copiado' : 'Copiar link de verificação'}
            </button>
          </section>
        </div>
      )}
    </LayoutAluno>
  )
}

export default Certificados
