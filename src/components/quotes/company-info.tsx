import type { CompanyInfo as CompanyInfoData } from '@/lib/company'

// 발행처와 입금 계좌. 비어 있는 값은 표시하지 않는다.
export function CompanyInfo({ company }: { company: CompanyInfoData }) {
  const { bankAccount } = company
  const contacts = [company.phone, company.email, company.address].filter(
    Boolean
  )
  const account = [bankAccount.bank, bankAccount.number].filter(Boolean)

  return (
    <section
      aria-labelledby="company-info-title"
      className="grid break-inside-avoid gap-6 text-sm sm:grid-cols-2"
    >
      <div className="space-y-2">
        <h2 id="company-info-title" className="font-semibold">
          발행처
        </h2>
        <div className="text-muted-foreground space-y-1">
          {company.name && (
            <p className="text-foreground font-medium">{company.name}</p>
          )}
          {company.representative && <p>대표 {company.representative}</p>}
          {contacts.map(contact => (
            <p key={contact} className="break-words">
              {contact}
            </p>
          ))}
        </div>
      </div>
      {account.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold">입금 계좌</h2>
          <div className="text-muted-foreground space-y-1">
            <p className="text-foreground font-medium tabular-nums">
              {account.join(' ')}
            </p>
            {bankAccount.holder && <p>예금주 {bankAccount.holder}</p>}
          </div>
        </div>
      )}
    </section>
  )
}
