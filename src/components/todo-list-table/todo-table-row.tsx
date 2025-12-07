import { Checkbox } from '@/components/ui/checkbox'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { Button } from '../ui/button'
import { Link } from 'node_modules/@tanstack/react-router/dist/esm/link'
import { EditIcon, Trash2Icon } from 'lucide-react'
import { ActionButton } from '../ui/action-button'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import z from 'zod'
import { deleteTodo, updateTodo } from '@/server/db'
import { useRouter } from '@tanstack/react-router'
import { startTransition, useState } from 'react'

const deleteFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    const todoId = Number(data.id)
    await deleteTodo(todoId)
    return { error: false }
  })

const toggleFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      isComplete: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    const todoId = Number(data.id)
    await new Promise((resolve) => setTimeout(resolve, 100))
    await updateTodo(todoId, data.name, data.isComplete)
  })

export function TodoTableRow({
  id,
  name,
  isComplete,
  createdAt,
}: {
  id: string
  name: string
  isComplete: boolean
  createdAt: Date
}) {
  const deleteFnServer = useServerFn(deleteFn)
  const toggleFnServer = useServerFn(toggleFn)
  const [isCurrentComplete, setIsCurrentComplete] = useState(isComplete)
  const router = useRouter()
  return (
    <TableRow
      onClick={(e) => {
        const target = e.target as HTMLElement
        if (target.closest('[data-actions]')) return
        setIsCurrentComplete((c) => !c)
        startTransition(async () => {
          await toggleFnServer({
            data: { id, name, isComplete: !isCurrentComplete },
          })
          router.invalidate()
        })
      }}
    >
      <TableCell>
        <Checkbox checked={isCurrentComplete} />
      </TableCell>
      <TableCell
        className={cn(
          'font-medium',
          isCurrentComplete && 'text-muted-foreground line-through',
        )}
      >
        {name}
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {formatDate(createdAt)}
      </TableCell>
      <TableCell data-actions>
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon-sm" asChild>
            <Link to="/todos/$id/edit" params={{ id }}>
              <EditIcon />
            </Link>
          </Button>
          <ActionButton
            action={async () => {
              const response = await deleteFnServer({ data: { id } })
              router.invalidate()
              return response
            }}
            variant="destructiveGhost"
            size="icon-sm"
          >
            <Trash2Icon />
          </ActionButton>
        </div>
      </TableCell>
    </TableRow>
  )
}

function formatDate(date: Date) {
  const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
  })
  return formatter.format(date)
}
