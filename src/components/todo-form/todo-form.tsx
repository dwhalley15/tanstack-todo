import { Input } from '@/components/ui/input'
import { FormEvent, useRef, useState } from 'react'
import { Button } from '../ui/button'
import { LoadingSwap } from '../ui/loading-swap'
import { PlusIcon } from 'lucide-react'
import z from 'zod'
import {
  addTodo as addTodoDb,
  updateTodo as updateTodoDb,
} from '../../server/db'
import { redirect } from '@tanstack/react-router'
import { useServerFn, createServerFn } from '@tanstack/react-start'

const addTodo = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ name: z.string().min(1) }))
  .handler(async ({ data }) => {
    await addTodoDb(data.name)
    throw redirect({ to: '/' })
  })

const updateTodo = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string().min(1), name: z.string().min(1) }))
  .handler(async ({ data }) => {
    const idNum = Number(data.id)
    await updateTodoDb(idNum, data.name, false)
    throw redirect({ to: '/' })
  })

export function TodoForm({ todo }: { todo?: { id: string; name: string } }) {
  const nameRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const addTodoFn = useServerFn(addTodo)
  const updateTodoFn = useServerFn(updateTodo)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const name = nameRef.current?.value.trim() || ''
    if (name === '') {
      return
    }
    setIsLoading(true)
    if (!todo) {
      await addTodoFn({ data: { name } })
    } else {
      await updateTodoFn({ data: { id: todo.id, name } })
    }
    setIsLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        autoFocus
        ref={nameRef}
        placeholder="Enter your todo..."
        className="flex-1"
        aria-label="Name"
        defaultValue={todo?.name || ''}
      />
      <Button type="submit" disabled={isLoading}>
        <LoadingSwap isLoading={isLoading} className="flex gap-2 items-center">
          {todo == null ? (
            <>
              <PlusIcon /> Add
            </>
          ) : (
            'Update'
          )}
        </LoadingSwap>
      </Button>
    </form>
  )
}
