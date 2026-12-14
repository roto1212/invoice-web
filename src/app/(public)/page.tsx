import type { Metadata } from 'next'
import { Container } from '@/components/layout/container'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { companyInfo } from '@/lib/company'

export const metadata: Metadata = {
  title: '안내',
}

const STEPS = [
  '견적서를 보내 드린 담당자에게서 견적서 링크(URL)를 받습니다.',
  '받은 링크를 브라우저 주소창에 붙여 넣거나 눌러서 접속합니다.',
  '화면에서 견적 내용을 확인하고 필요하면 PDF로 내려받거나 인쇄합니다.',
]

// 서비스 안내(F012). 정적 페이지이며 견적서 데이터와 Notion에 접근하지 않는다.
// 문의처는 견적서에 표시하는 운영자 정보(company.ts)를 그대로 쓰고, 비어 있는 값은 그리지 않는다.
export default function Home() {
  const { name, representative, phone, email } = companyInfo
  const hasContact = Boolean(name || representative || phone || email)

  return (
    <Container size="md" className="py-10 sm:py-16">
      <div className="space-y-8">
        <header className="space-y-3 break-keep">
          <h1 className="text-2xl font-bold sm:text-3xl">
            견적서는 전달받은 링크로 확인할 수 있습니다
          </h1>
          <p className="text-muted-foreground">
            이 주소에서는 견적서를 직접 찾을 수 없습니다. 견적서를 보내 드린
            담당자가 알려 준 링크(URL)로 접속해 주세요.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>견적서 확인 방법</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal space-y-2 pl-5 text-sm break-keep">
              {STEPS.map(step => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {hasContact && (
          <Card>
            <CardHeader>
              <CardTitle>링크를 받지 못했거나 열리지 않나요?</CardTitle>
              <CardDescription>
                아래 연락처로 문의해 주세요. 링크는 만료·변경되었거나 아직
                공개되지 않았을 수 있습니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
                {name && <ContactRow label="발행처" value={name} />}
                {representative && (
                  <ContactRow label="담당" value={representative} />
                )}
                {phone && (
                  <ContactRow
                    label="전화"
                    value={<a href={`tel:${phone}`}>{phone}</a>}
                  />
                )}
                {email && (
                  <ContactRow
                    label="이메일"
                    value={<a href={`mailto:${email}`}>{email}</a>}
                  />
                )}
              </dl>
            </CardContent>
          </Card>
        )}
      </div>
    </Container>
  )
}

function ContactRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words [&_a]:underline [&_a]:underline-offset-4">
        {value}
      </dd>
    </>
  )
}
