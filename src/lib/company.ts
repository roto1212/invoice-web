// 견적서 화면과 PDF에 표시할 운영자(발행처) 정보.
// 실제 값은 Task 007 전에 채운다(오픈 이슈 #3). 비어 있는 값은 표시하지 않는다.
export type CompanyInfo = {
  name: string
  representative: string
  phone: string
  email: string
  address: string
  bankAccount: {
    bank: string
    number: string
    holder: string
  }
}

export const companyInfo: CompanyInfo = {
  name: '',
  representative: '',
  phone: '',
  email: '',
  address: '',
  bankAccount: {
    bank: '',
    number: '',
    holder: '',
  },
}
