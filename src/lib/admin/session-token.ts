import 'server-only'
import { jwtVerify, SignJWT } from 'jose'

const ALGORITHM = 'HS256'
const SUBJECT = 'admin'

const toKey = (secret: string) => new TextEncoder().encode(secret)
const toSeconds = (date: Date) => Math.floor(date.getTime() / 1000)

// 담는 값은 sub, iat, exp뿐이다. 서명만 하고 암호화하지 않으므로 비밀값을 넣지 않는다.
export async function createSessionToken(
  secret: string,
  maxAgeSeconds: number,
  now: Date = new Date()
): Promise<string> {
  const issuedAt = toSeconds(now)
  return new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(SUBJECT)
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + maxAgeSeconds)
    .sign(toKey(secret))
}

export async function verifySessionToken(
  token: string,
  secret: string,
  maxAgeSeconds: number,
  now: Date = new Date()
): Promise<boolean> {
  try {
    await jwtVerify(token, toKey(secret), {
      algorithms: [ALGORITHM],
      subject: SUBJECT,
      requiredClaims: ['iat', 'exp'],
      // 만료 시간을 줄여 설정하면 이미 발급한 세션에도 적용된다.
      maxTokenAge: maxAgeSeconds,
      currentDate: now,
    })
    return true
  } catch {
    return false
  }
}
