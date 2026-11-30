export type Usuario = {
  id: number
  nome: string
  iniciais: string
  funcao: string
}

const usuariosDemo: Usuario[] = [
  { id: 42, nome: 'Ana Souza', iniciais: 'AS', funcao: 'Aluna' },
]

export function obterUsuarioAtual(): Usuario {
  if (typeof window !== 'undefined') {
    const usuarioId = Number(window.sessionStorage.getItem('cursoscefet:usuario-id'))
    const usuarioDaSessao = usuariosDemo.find((usuario) => usuario.id === usuarioId)
    if (usuarioDaSessao) return usuarioDaSessao
  }

  return usuariosDemo[0]
}
