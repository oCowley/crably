import { beforeEach, expect, test, vi } from 'vitest'
import { as, db, emailsIn, firebaseAdminMock, post, stubHttp, type HttpCall } from './helpers/server'

vi.mock('@/lib/firebase-admin', () => firebaseAdminMock())

const { POST } = await import('@/app/api/tickets/[id]/notify/route')

let calls: HttpCall[]
const notify = (id = 't1', uid = 'ana') => POST(post(`/api/tickets/${id}/notify`, {}, as(uid)), { params: Promise.resolve({ id }) })

beforeEach(() => {
  db.clear()
  db.seed('users/ana', { name: 'Ana', email: 'ana@exemplo.com' })
  db.seed('tickets/t1', { userId: 'ana', subject: 'Site fora do ar', description: 'Desde <b>ontem</b>', category: 'problema_tecnico', orderId: null })
  vi.stubEnv('RESEND_API_KEY', 're_teste')
  vi.stubEnv('TEAM_EMAIL', 'equipe@exemplo.com')
  calls = stubHttp([[/resend/, () => ({ json: { id: 'email' } })]])
})

test('avisa a equipe com resposta direta para o cliente', async () => {
  expect((await notify()).status).toBe(200)
  expect(emailsIn(calls)).toMatchObject([{ to: 'equipe@exemplo.com', subject: 'Chamado: Site fora do ar', reply_to: 'ana@exemplo.com' }])
})

test('texto do cliente vai escapado no HTML', async () => {
  await notify()
  const [email] = emailsIn(calls)
  expect(email.text).toContain('Desde <b>ontem</b>')
  expect(email.html).not.toContain('<b>')
})

test('cada chamado avisa uma vez só', async () => {
  await Promise.all([notify(), notify(), notify()])
  expect(emailsIn(calls)).toHaveLength(1)
})

test('só o dono dispara o aviso', async () => {
  expect((await notify('t1', 'bruno')).status).toBe(403)
  expect((await notify('nao-existe')).status).toBe(404)
  expect(emailsIn(calls)).toHaveLength(0)
})

test('limita avisos por conta', async () => {
  for (let i = 0; i < 12; i++) db.seed(`tickets/x${i}`, { userId: 'ana', subject: `n${i}`, description: '' })
  for (let i = 0; i < 12; i++) await notify(`x${i}`)
  expect(emailsIn(calls)).toHaveLength(10)
})
