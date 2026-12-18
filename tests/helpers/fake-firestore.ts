import { FieldValue } from 'firebase-admin/firestore'

/**
 * Firestore em memória com o subconjunto do Admin SDK que o servidor usa.
 * Imita o que costuma esconder bug: update em documento inexistente falha, valor
 * undefined falha, transação exige leituras antes das escritas e tenta de novo
 * quando outro processo mudou o que ela leu.
 */
type Data = Record<string, unknown>
type Op = '==' | 'in'

const tick = () => new Promise<void>((resolve) => setImmediate(resolve))

export class FakeSnapshot {
  constructor(
    readonly ref: FakeDoc,
    private readonly value: Data | undefined
  ) {}
  get id() {
    return this.ref.id
  }
  get exists() {
    return this.value !== undefined
  }
  data() {
    return this.value && structuredClone(this.value)
  }
}

export class FakeDoc {
  constructor(
    private readonly store: FakeFirestore,
    readonly collectionName: string,
    readonly id: string
  ) {}
  get path() {
    return `${this.collectionName}/${this.id}`
  }
  async get() {
    await tick()
    return this.store.snapshot(this)
  }
  async update(data: Data) {
    await tick()
    this.store.write(this, data, 'update')
  }
  async set(data: Data, options?: { merge?: boolean }) {
    await tick()
    this.store.write(this, data, options?.merge ? 'merge' : 'set')
  }
  async delete() {
    await tick()
    this.store.remove(this)
  }
}

export class FakeQuery {
  constructor(
    protected readonly store: FakeFirestore,
    readonly collectionName: string,
    private readonly filters: [string, Op, unknown][] = []
  ) {}
  where(field: string, op: Op, value: unknown) {
    return new FakeQuery(this.store, this.collectionName, [...this.filters, [field, op, value]])
  }
  run() {
    const docs = this.store
      .all(this.collectionName)
      .filter((d) => this.filters.every(([f, op, v]) => (op === 'in' ? (v as unknown[]).includes(d.data()![f]) : d.data()![f] === v)))
    return { docs, size: docs.length, empty: docs.length === 0 }
  }
  async get() {
    await tick()
    return this.run()
  }
}

class FakeCollection extends FakeQuery {
  doc(id: string) {
    return new FakeDoc(this.store, this.collectionName, id)
  }
  async add(data: Data) {
    const ref = this.doc(this.store.nextId())
    await ref.set(data)
    return ref
  }
}

class FakeTransaction {
  readonly reads = new Map<string, number>()
  readonly writes: (() => void)[] = []
  constructor(private readonly store: FakeFirestore) {}

  async get(target: FakeDoc | FakeQuery) {
    if (this.writes.length) throw new Error('Firestore transactions require all reads to be executed before all writes.')
    await tick()
    const key = target instanceof FakeDoc ? target.path : target.collectionName
    this.reads.set(key, this.store.version(key))
    return target instanceof FakeDoc ? this.store.snapshot(target) : target.run()
  }
  async getAll(...refs: FakeDoc[]) {
    return Promise.all(refs.map((r) => this.get(r) as Promise<FakeSnapshot>))
  }
  update(ref: FakeDoc, data: Data) {
    this.writes.push(() => this.store.write(ref, data, 'update'))
    return this
  }
  set(ref: FakeDoc, data: Data, options?: { merge?: boolean }) {
    this.writes.push(() => this.store.write(ref, data, options?.merge ? 'merge' : 'set'))
    return this
  }
}

export class FakeFirestore {
  private readonly docs = new Map<string, Data>()
  private readonly versions = new Map<string, number>()
  private ids = 0

  collection(name: string) {
    return new FakeCollection(this, name)
  }
  async getAll(...refs: FakeDoc[]) {
    await tick()
    return refs.map((r) => this.snapshot(r))
  }
  async runTransaction<T>(fn: (tx: FakeTransaction) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const tx = new FakeTransaction(this)
      const result = await fn(tx)
      await tick()
      if ([...tx.reads].every(([key, version]) => this.version(key) === version)) {
        tx.writes.forEach((w) => w())
        return result
      }
    }
    throw new Error('Transação falhou por contenção')
  }

  /* ─── usado pelas classes acima ─── */
  nextId() {
    return `auto${++this.ids}`
  }
  version(key: string) {
    return this.versions.get(key) ?? 0
  }
  snapshot(ref: FakeDoc) {
    return new FakeSnapshot(ref, this.docs.get(ref.path))
  }
  all(name: string) {
    return [...this.docs.keys()].filter((p) => p.startsWith(`${name}/`)).map((p) => this.snapshot(new FakeDoc(this, name, p.slice(name.length + 1))))
  }
  write(ref: FakeDoc, data: Data, mode: 'set' | 'merge' | 'update') {
    const current = this.docs.get(ref.path)
    if (mode === 'update' && !current) throw new Error(`NOT_FOUND: ${ref.path}`)
    const next: Data = mode === 'set' ? {} : { ...current }
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) throw new Error(`Valor undefined em ${ref.path}.${key}`)
      if (value instanceof FieldValue) {
        if (value.isEqual(FieldValue.serverTimestamp())) next[key] = new Date()
        else if (value.isEqual(FieldValue.delete())) delete next[key]
        else throw new Error(`FieldValue não suportado no teste: ${key}`)
      } else next[key] = structuredClone(value)
    }
    this.docs.set(ref.path, next)
    this.bump(ref)
  }
  remove(ref: FakeDoc) {
    this.docs.delete(ref.path)
    this.bump(ref)
  }
  private bump(ref: FakeDoc) {
    for (const key of [ref.path, ref.collectionName]) this.versions.set(key, this.version(key) + 1)
  }

  /* ─── usado pelos testes ─── */
  seed(path: string, data: Data) {
    const [name, id] = path.split('/')
    this.write(new FakeDoc(this, name, id), data, 'set')
  }
  read(path: string) {
    const data = this.docs.get(path)
    return data && structuredClone(data)
  }
  list(name: string) {
    return this.all(name).map((d) => ({ id: d.id, ...(d.data() as Data) }) as Data & { id: string })
  }
  clear() {
    this.docs.clear()
    this.versions.clear()
  }
}
