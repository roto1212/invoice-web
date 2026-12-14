// 관리자 비밀번호의 해시를 만든다. 입력은 표시·기록하지 않고 해시만 출력한다.
//   node scripts/hash-admin-password.mjs
// 출력한 값을 ADMIN_PASSWORD_HASH에 넣는다.
import { randomBytes, scryptSync } from 'node:crypto'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'

const MIN_LENGTH = 16
const COST = { N: 2 ** 15, r: 8, p: 3 }

async function readPassword() {
  if (!process.stdin.isTTY) {
    const chunks = []
    for await (const chunk of process.stdin) chunks.push(chunk)
    return Buffer.concat(chunks)
      .toString('utf8')
      .replace(/\r?\n$/, '')
  }

  // 터미널에서는 입력한 글자가 화면에 보이지 않게 한다.
  const muted = new Writable({ write: (_chunk, _encoding, done) => done() })
  const reader = createInterface({
    input: process.stdin,
    output: muted,
    terminal: true,
  })
  process.stderr.write('관리자 비밀번호: ')
  const password = await new Promise(resolve => reader.question('', resolve))
  reader.close()
  process.stderr.write('\n')
  return password
}

const password = await readPassword()
// 로그인 폼이 받는 길이와 같은 범위만 허용한다.
if (password.length < MIN_LENGTH || password.length > 200) {
  console.error(`비밀번호는 ${MIN_LENGTH}자 이상 200자 이하여야 합니다`)
  process.exit(1)
}

const salt = randomBytes(16)
const hash = scryptSync(password, salt, 32, {
  ...COST,
  maxmem: 256 * COST.N * COST.r,
})
console.log(
  [
    'scrypt',
    COST.N,
    COST.r,
    COST.p,
    salt.toString('base64url'),
    hash.toString('base64url'),
  ].join('.')
)
