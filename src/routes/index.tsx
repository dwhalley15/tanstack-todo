import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getTodos } from '../server/db'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TodoListTable } from '@/components/todo-list-table/todo-list-table'
import { PlusIcon } from 'lucide-react'

const serverLoader = createServerFn({ method: 'GET' }).handler(() => {
  return getTodos()
})

export const Route = createFileRoute('/')({
  component: App,
  loader: async () => {
    const result = await serverLoader()
    return result
  },
})

function App() {
  const todos = Route.useLoaderData()

  const completedTodos = todos.filter((t) => t.isComplete).length

  const totalCount = todos.length

  return (
    <section className="min-h-screen container space-y-8">
      <div className="flex justify-between items-center gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Todo List</h1>
          {totalCount > 0 && (
            <Badge variant="outline">
              {completedTodos} of {totalCount} completed
            </Badge>
          )}
        </div>
        <div>
          <Button size="sm" asChild>
            <Link to="/todos/new">
              <PlusIcon />
              Add Todo
            </Link>
          </Button>
        </div>
      </div>
      <TodoListTable todos={todos} />
    </section>
  )
}

