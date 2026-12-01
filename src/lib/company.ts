// 견적서 화면과 PDF에 표시할 운영자(발행처) 정보. 비어 있는 값은 표시하지 않는다.
// 학습용이라 모두 가짜 예시 값이다. 저장소에 올라가므로 실제 개인정보나 계좌를 넣지 않는다.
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
  name: '(예시) 샘플 스튜디오',
  representative: '홍길동',
  phone: '02-000-0000',
  email: 'quote@example.com',
  address: '서울특별시 예시구 샘플로 123, 4층',
  bankAccount: {
    bank: '예시은행',
    number: '000-000-000000',
    holder: '(예시) 샘플 스튜디오',
  },
}
