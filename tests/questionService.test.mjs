import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('contrato das perguntas com a API e o editor', async (t) => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' })
  try {
    const { default: api } = await vite.ssrLoadModule('/src/lib/api.ts')
    const { questionService } = await vite.ssrLoadModule('/src/services/questionService.ts')
    const { QuestionEditor } = await vite.ssrLoadModule('/src/components/QuestionEditor/QuestionEditor.tsx')
    const base = '/assessments/35/questions'
    const payload = {
      question: 'Pergunta de teste', type: 'MULTIPLE_CHOICE',
      options: [{ description: 'Sim', isCorrect: true }, { description: 'Não', isCorrect: false }],
    }
    const question = { id: 8, assessmentId: 35, correctAnswer: null, ...payload }
    const requests = []
    api.defaults.adapter = async (config) => {
      const body = config.data ? JSON.parse(config.data) : undefined
      requests.push({ method: config.method, url: config.url, body })
      const valid = (config.method === 'get' || config.method === 'post') ? config.url === base : config.url === base + '/8'
      if (!valid) throw new Error(`Cannot ${config.method.toUpperCase()} ${config.url}`)
      return { config, status: config.method === 'delete' ? 204 : 200, statusText: 'OK', headers: {}, data: config.method === 'get' ? [question] : question }
    }

    await t.test('consulta, cria, atualiza e exclui usando os endpoints individuais', async () => {
      assert.deepEqual(await questionService.list(35), [question])
      assert.equal((await questionService.create(35, payload)).id, 8)
      assert.equal((await questionService.update(35, 8, payload)).question, payload.question)
      await questionService.delete(35, 8)
      assert.deepEqual(requests.map(({ method, url }) => [method, url]), [
        ['get', base], ['post', base], ['put', base + '/8'], ['delete', base + '/8'],
      ])
      assert.deepEqual(requests[1].body, payload)
      assert.deepEqual(requests[2].body, payload)
    })

    await t.test('mantém o erro da API para a tela apresentar a mensagem', async () => {
      const failure = new Error('As questões são preservadas após o início da primeira tentativa')
      api.defaults.adapter = async () => { throw failure }
      await assert.rejects(questionService.update(35, 8, payload), (error) => error === failure)
    })

    await t.test('exibe a resposta de referência de uma discursiva sem exigir alternativas', () => {
      const html = renderToStaticMarkup(React.createElement(QuestionEditor, {
        question: { key: '8', id: 8, statement: 'Explique o conceito', type: 'DISCURSIVE', correctAnswer: 'Resposta de referência', options: [] },
        index: 0, canRemove: false, onChange: () => {}, onRemove: () => {},
      }))
      assert.ok(html.includes('Resposta de referência'))
      assert.ok(!html.includes('Adicionar alternativa'))
    })
  } finally {
    await vite.close()
  }
})
