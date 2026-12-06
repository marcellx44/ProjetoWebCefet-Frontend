# CursosCefet · Frontend

Plataforma de cursos online desenvolvida para a disciplina de Programação Web do CEFET-RJ. Este repositório contém o frontend; o backend fica em [Manudrel/Projeto-Web](https://github.com/Manudrel/Projeto-Web) e o Figma em [Design-System](https://www.figma.com/design/LAo0iNf6TD1rPP7bz3JzBx/CursosCefet?node-id=4-7&p=f&t=qZYe9w3DghaQfVrt-0).

A plataforma tem três perfis de acesso:

- **Aluno**: navega pelo catálogo, se matricula em cursos, assiste às aulas, faz avaliações e emite certificados.
- **Instrutor**: cria e edita cursos, módulos, aulas e avaliações e acompanha o progresso dos alunos.
- **Administrador**: gerencia usuários, perfis, permissões, categorias, cursos, matrículas e certificados.

## Tecnologias

- [React 19](https://react.dev) com [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) para desenvolvimento e build
- [Tailwind CSS v4](https://tailwindcss.com) para estilos
- Componentes no estilo [shadcn/ui](https://ui.shadcn.com) sobre [Base UI](https://base-ui.com)
- [React Router 7](https://reactrouter.com) para as rotas
- [Axios](https://axios-http.com) para a comunicação com a API
- [Lucide](https://lucide.dev) para os ícones
- [Oxlint](https://oxc.rs) para o lint

## Como rodar

Pré-requisitos: [Node.js](https://nodejs.org) 20 ou superior e o backend rodando em `http://localhost:3000`.

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/marcellx44/ProjetoWebCefet-Frontend.git
   cd ProjetoWebCefet-Frontend
   npm install
   ```

2. Suba o backend seguindo as instruções do [repositório dele](https://github.com/Manudrel/Projeto-Web).

3. Inicie o frontend:

   ```bash
   npm run dev
   ```

4. Acesse `http://localhost:5173`.

O backend só aceita requisições vindas de `http://localhost:5173` e `http://127.0.0.1:5173`. Se o Vite abrir em outra porta, libere a 5173 e rode de novo.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente a versão gerada pelo build |
| `npm run lint` | Roda o Oxlint |

## Estrutura de pastas

```
src/
├── assets/       imagens e logos
├── components/   componentes reutilizáveis
│   └── ui/       componentes base (botão, input, dialog, tabela...)
├── data/         dados simulados usados enquanto a integração não fica pronta
├── hooks/        hooks compartilhados
├── layouts/      layouts das páginas (sidebar, autenticação)
├── lib/          funções auxiliares (sessão, headers, mensagens de erro)
├── pages/        telas, separadas por perfil
│   ├── Admin/
│   ├── Aluno/
│   └── Instrutor/
├── services/     chamadas à API com Axios
├── types/        tipos TypeScript
└── routes.tsx    definição das rotas
```

## Principais rotas

| Rota | Tela |
| --- | --- |
| `/` | Página inicial |
| `/login`, `/register` | Entrar e criar conta |
| `/forgot-password`, `/reset-password` | Recuperação de senha |
| `/aluno/...` | Área do aluno |
| `/instrutor/...` | Área do instrutor |
| `/admin/...` | Área do administrador |
| `/403` | Acesso negado |

## Fluxo de trabalho

- Crie as branches a partir da `dev`, com prefixo `feat/`, `fix/`, `refactor/` ou `chore/` (ex.: `feat/delete-user`).
- Escreva as mensagens de commit no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br), em português (ex.: `feat: adiciona exclusão de usuário`).
- Abra o pull request para a `dev`. A `main` recebe a `dev` quando uma versão estiver estável.

## Equipe

- [Marcella Oliveira](https://github.com/marcellx44)
- [Emanuel Duarte](https://github.com/Manudrel)
- [Daniel Mota de Souza](https://github.com/DanielMdS007)
- [André De Martin Guiot](https://github.com/andreguiot)
- [dududs8](https://github.com/dududs8)
