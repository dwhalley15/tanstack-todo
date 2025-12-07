import { getClient } from '@/server/db'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/db-test')({
  server: {
    handlers: {
      GET: async () => {
        const sql = await getClient()
        if (!sql) {
          return new Response('Database client not available', { status: 500 })
        }
        try {
          const result = await sql`SELECT NOW()`
          return new Response(JSON.stringify(result), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error) {
          console.error(error)
          return new Response('Error querying database', { status: 500 })
        }
      },
    },
  },
})
