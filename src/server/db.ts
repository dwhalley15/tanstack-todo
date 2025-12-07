import { neon } from '@neondatabase/serverless'

let client: ReturnType<typeof neon>

export async function getClient() {
  if (!process.env.DATABASE_URL) {
    return undefined
  }
  if (!client) {
    client = await neon(process.env.DATABASE_URL!)
  }
  return client
}

export async function getTodos() {
  const client = await getClient()
  if (!client) {
    return []
  }
  const todos = await client.query('SELECT * FROM todos ORDER BY id DESC')
  
  const rows = 'rows' in todos ? todos.rows : Array.isArray(todos) ? todos : [];

  return rows.map((todo: any) => ({
    id: String(todo.id),
    name: todo.name || '',       
    isComplete: !!todo.isComplete || false,
    createdAt: todo.createdAt ? new Date(todo.createdAt) : new Date(),
  }));
}

export async function addTodo(name: string) {
  const client = await getClient()
  if (!client) {
    throw new Error('Database client not available')
  }
  const result = await client.query('INSERT INTO todos ("name", "isComplete") VALUES ($1, $2) RETURNING *', [name, false])

  return result
}

export async function getTodo(id: number) {
  const client = await getClient()
  if (!client) {
    console.error('Database client not available')
    return null
  }
  const result = await client.query('SELECT * FROM todos WHERE "id" = $1', [id]) as any
  
  const todoRow = result[0];

  return {
    id: String(todoRow.id),
    name: String(todoRow.name || ''),
    isComplete: Boolean(todoRow.iscomplete || todoRow.isComplete) || false, 
    createdAt: todoRow.createdAt instanceof Date 
        ? todoRow.createdAt 
        : new Date(todoRow.createdAt),
  }
}

export async function updateTodo(id: number, name: string, isComplete: boolean) {
  const client = await getClient()
  if (!client) {
    throw new Error('Database client not available')
  }
  const result = await client.query(
    'UPDATE todos SET "name" = $1, "isComplete" = $2 WHERE "id" = $3 RETURNING *',
    [name, isComplete, id]
  )
  return result
}

export async function deleteTodo(id: number) {
  const client = await getClient()
  if (!client) {
    throw new Error('Database client not available')
  }
  await client.query('DELETE FROM todos WHERE "id" = $1', [id])
}


