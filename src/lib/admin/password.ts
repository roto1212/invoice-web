import 'server-only'
import { scrypt, timingSafeEqual } from 'node:crypto'

// 형식: scrypt.<N>.<r>.<p>.<salt base64url>.<hash base64url>
// 값이 잘못되었거나 지나치게 크면 거부한다.
function parsePasswordHash(encoded: string) {
  const [scheme, n, r, p, salt, hash, ...rest] = encoded.split('.')
  if (scheme !== 'scrypt' || !salt || !hash || rest.length > 0) return null

  const cost = { N: Number(n), r: Number(r), p: Number(p) }
  const isPowerOfTwo = Number.isInteger(Math.log2(cost.N))
  if (!isPowerOfTwo || cost.N < 2 ** 14 || cost.N > 2 ** 17) return null
  if (!Number.isInteger(cost.r) || cost.r < 1 || cost.r > 16) return null
  if (!Number.isInteger(cost.p) || cost.p < 1 || cost.p > 4) return null

  const saltBytes = Buffer.from(salt, 'base64url')
  const hashBytes = Buffer.from(hash, 'base64url')
  if (saltBytes.length < 16) return null
  if (hashBytes.length < 32 || hashBytes.length > 64) return null

  return { cost, salt: saltBytes, hash: hashBytes }
}

export async function verifyPassword(
  password: string,
  encoded: string
): Promise<boolean> {
  const parsed = parsePasswordHash(encoded)
  if (!parsed) return false

  const { cost, salt, hash } = parsed
  const derived = await new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      hash.length,
      // Node의 기본 메모리 한도(32MiB)로는 N=32768을 쓸 수 없어 필요한 만큼 늘린다.
      { ...cost, maxmem: 256 * cost.N * cost.r },
      (error, key) => (error ? reject(error) : resolve(key))
    )
  })
  return timingSafeEqual(derived, hash)
}
