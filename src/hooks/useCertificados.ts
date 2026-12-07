import { useEffect, useState } from 'react'
import { isAxiosError } from 'axios'
import type { CertificateFormError } from '@/components/CertificateForm/CertificateForm'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { certificateService, type CertificateFilters } from '@/services/certificateService'
import type { Certificate, CreateCertificatePayload, PaginatedCertificates } from '@/types/certificate'

const LIMITE = 10

export interface FiltrosCertificados {
    userId: string
    courseId: number | 'all'
    status: Certificate['status'] | 'all'
}

const filtrosIniciais: FiltrosCertificados = { userId: '', courseId: 'all', status: 'all' }

export function useCertificados() {
    const accessToken = getAuthSession()?.tokens.accessToken
    const [pagina, setPagina] = useState(1)
    const [filtros, setFiltros] = useState(filtrosIniciais)
    const [filtrosAplicados, setFiltrosAplicados] = useState<CertificateFilters>({})
    const [lista, setLista] = useState<PaginatedCertificates>()
    const [alunos, setAlunos] = useState(new Map<number, string>())
    const [cursos, setCursos] = useState<Map<number, string>>()
    const [erroLista, setErroLista] = useState('')
    const [erroCursos, setErroCursos] = useState('')
    const [atualizacao, setAtualizacao] = useState(0)
    const [emitindo, setEmitindo] = useState(false)
    const [mensagem, setMensagem] = useState('')

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        const { signal } = controller
        certificateService.list(pagina, LIMITE, signal, filtrosAplicados)
            .then(async (resposta) => {
                if (signal.aborted) return
                setLista(resposta)
                const nomes = await certificateService.listStudentNames(resposta.data.map(({ userId }) => userId), signal)
                if (!signal.aborted) setAlunos(nomes)
            })
            .catch((falha: unknown) => {
                if (!signal.aborted) setErroLista(getAuthErrorMessage(falha, 'Não foi possível listar os certificados.'))
            })
        return () => controller.abort()
    }, [accessToken, pagina, atualizacao, filtrosAplicados])

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        const { signal } = controller
        certificateService.listCourses(signal)
            .then((itens) => {
                if (!signal.aborted) setCursos(itens)
            })
            .catch((falha: unknown) => {
                if (!signal.aborted) setErroCursos(getAuthErrorMessage(falha, 'Não foi possível carregar os cursos.'))
            })
        return () => controller.abort()
    }, [accessToken])

    function aplicarFiltros() {
        setLista(undefined)
        setErroLista('')
        setPagina(1)
        setFiltrosAplicados({
            userId: filtros.userId.trim() ? Number(filtros.userId) : undefined,
            courseId: filtros.courseId === 'all' ? undefined : filtros.courseId,
            status: filtros.status === 'all' ? undefined : filtros.status,
        })
    }

    function mudarPagina(proxima: number) {
        if (proxima === pagina) return
        setLista(undefined)
        setErroLista('')
        setPagina(proxima)
    }

    async function emitir(dados: CreateCertificatePayload): Promise<CertificateFormError | void> {
        if (!accessToken || emitindo) return
        setMensagem('')
        setEmitindo(true)
        try {
            const certificado = await certificateService.create(dados)
            setMensagem(`Certificado ${certificado.code} emitido.`)
            setLista(undefined)
            setErroLista('')
            setPagina(1)
            setAtualizacao((valor) => valor + 1)
        } catch (falha) {
            const status = isAxiosError(falha) ? falha.response?.status : undefined
            return {
                titulo: status ? String(status) : 'Erro de emissão',
                mensagem: getAuthErrorMessage(falha, 'Não foi possível emitir o certificado.'),
            }
        } finally {
            setEmitindo(false)
        }
    }

    return {
        accessToken, lista, alunos, cursos, erroLista, erroCursos, emitindo, mensagem,
        filtros, setFiltros, aplicarFiltros, mudarPagina, emitir,
    }
}
