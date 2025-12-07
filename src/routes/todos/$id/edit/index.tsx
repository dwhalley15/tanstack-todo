import { createFileRoute, notFound } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Link } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import { TodoForm } from '@/components/todo-form/todo-form'
import { createServerFn } from '@tanstack/react-start'
import z from 'zod'
import { getTodo } from '../../../../server/db'

const loaderFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    const todoId = Number(data.id)
    const todo = await getTodo(todoId)
    if (!todo) {
      throw notFound()
    }
    return todo
  })

export const Route = createFileRoute('/todos/$id/edit/')({
  component: RouteComponent,
    loader: async ({ params }) => loaderFn({data: params})
})

function RouteComponent() {
    const todo = Route.useLoaderData()
  return (
    <section className="container space-y-2">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
      >
        <Link to="/">
          <ArrowLeftIcon /> Todo List
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Edit Todo</CardTitle>
          <CardDescription>Edit the details of your todo item</CardDescription>
        </CardHeader>
        <CardContent>
          <TodoForm todo={todo} />
        </CardContent>
      </Card>
    </section>
  )
}
