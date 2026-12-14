'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { startTransition, useActionState } from 'react'
import { useForm } from 'react-hook-form'
import { loginAdmin } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { loginSchema, type LoginInput } from '@/lib/admin/login-schema'

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAdmin, null)
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { password: '' },
  })

  function onSubmit(values: LoginInput) {
    startTransition(() => formAction(values))
    // 화면 전환 뒤에도 폼 상태가 남을 수 있어 비밀번호를 바로 지운다.
    form.reset()
  }

  return (
    <Form {...form}>
      {/* method="post": 스크립트가 붙기 전에 제출해도 비밀번호가 주소에 남지 않게 한다 */}
      <form
        method="post"
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>비밀번호</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  autoComplete="current-password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {state && !isPending && (
          <p role="alert" className="text-destructive text-sm">
            {state.error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? '확인 중' : '로그인'}
        </Button>
      </form>
    </Form>
  )
}
