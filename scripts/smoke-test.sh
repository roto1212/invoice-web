#!/usr/bin/env bash
# 배포 후 스모크 테스트(Task 015). 운영 URL에 curl로 요청해 핵심 경로를 확인한다.
#
# 사용법:
#   BASE_URL=https://견적서-도메인 \
#   SMOKE_VALID_TOKEN=<발송 또는 확정 상태 견적서의 공유토큰> \
#   SMOKE_PRIVATE_TOKEN=<작성중 또는 취소 상태 견적서의 공유토큰> \
#   bash scripts/smoke-test.sh
#
# 토큰은 환경변수로만 받는다(저장소·명령 기록에 남기지 않도록 주의).
# 토큰 값은 출력하지 않는다. SMOKE_PRIVATE_TOKEN은 생략할 수 있다.
set -u

: "${BASE_URL:?BASE_URL(예: https://example.com)을 지정하세요}"
: "${SMOKE_VALID_TOKEN:?SMOKE_VALID_TOKEN을 지정하세요}"
BASE_URL="${BASE_URL%/}"
INVALID_TOKEN="smoke-invalid-token-0000000000000000000000000000"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pass=0
fail=0
check() { # check <설명> <조건 결과: 0이면 통과>
  if [ "$2" -eq 0 ]; then
    echo "  통과  $1"
    pass=$((pass + 1))
  else
    echo "  실패  $1"
    fail=$((fail + 1))
  fi
}
has() { grep -qiE "$1" "$2"; echo $?; }
status() { curl -s -o "$2" -D "$3" -w '%{http_code}' --max-time 60 "$1"; }

echo "[1] 안내 페이지 /"
code=$(status "$BASE_URL/" "$TMP/home.html" "$TMP/home.h")
check "상태 200 (받은 값 $code)" "$([ "$code" = 200 ]; echo $?)"
check "안내 문구 표시" "$(has '전달받은 링크' "$TMP/home.html")"

echo "[2] 정상 견적서 페이지"
code=$(status "$BASE_URL/quotes/$SMOKE_VALID_TOKEN" "$TMP/ok.html" "$TMP/ok.h")
check "상태 200 (받은 값 $code)" "$([ "$code" = 200 ]; echo $?)"
check "견적 내용(합계)이 보임" "$(has '합계' "$TMP/ok.html")"
check "noindex 헤더" "$(has '^x-robots-tag:.*noindex' "$TMP/ok.h")"
check "Referrer-Policy: no-referrer" "$(has '^referrer-policy: *no-referrer' "$TMP/ok.h")"

echo "[3] PDF 다운로드"
code=$(status "$BASE_URL/quotes/$SMOKE_VALID_TOKEN/pdf" "$TMP/ok.pdf" "$TMP/pdf.h")
check "상태 200 (받은 값 $code)" "$([ "$code" = 200 ]; echo $?)"
check "Content-Type: application/pdf" "$(has '^content-type: *application/pdf' "$TMP/pdf.h")"
check "Content-Disposition 파일명(filename*)" "$(has "^content-disposition:.*filename\*=UTF-8''" "$TMP/pdf.h")"
check "Cache-Control에 no-store" "$(has '^cache-control:.*no-store' "$TMP/pdf.h")"
check "본문이 PDF(%PDF-)" "$([ "$(head -c 5 "$TMP/ok.pdf")" = '%PDF-' ]; echo $?)"

echo "[4] 접근 불가(잘못된 토큰)"
code=$(status "$BASE_URL/quotes/$INVALID_TOKEN" "$TMP/bad.html" "$TMP/bad.h")
check "페이지에 접근 불가 안내 (받은 값 $code)" "$(has '유효하지 않거나 열람할 수 없는' "$TMP/bad.html")"
check "페이지에 견적 내용(합계) 없음" "$(has '합계' "$TMP/bad.html" | awk '{print ($1==0)?1:0}')"
code=$(status "$BASE_URL/quotes/$INVALID_TOKEN/pdf" "$TMP/bad.pdf" "$TMP/badpdf.h")
check "PDF 상태 404 (받은 값 $code)" "$([ "$code" = 404 ]; echo $?)"
check "PDF 본문 없음" "$([ ! -s "$TMP/bad.pdf" ]; echo $?)"
code=$(status "$BASE_URL/quotes/short/pdf" "$TMP/fmt.pdf" "$TMP/fmt.h")
check "형식 오류 토큰의 PDF도 404 (받은 값 $code)" "$([ "$code" = 404 ]; echo $?)"

if [ -n "${SMOKE_PRIVATE_TOKEN:-}" ]; then
  echo "[5] 비공개 상태(작성중·취소) 견적서"
  code=$(status "$BASE_URL/quotes/$SMOKE_PRIVATE_TOKEN" "$TMP/priv.html" "$TMP/priv.h")
  check "페이지에 접근 불가 안내 (받은 값 $code)" "$(has '유효하지 않거나 열람할 수 없는' "$TMP/priv.html")"
  code=$(status "$BASE_URL/quotes/$SMOKE_PRIVATE_TOKEN/pdf" "$TMP/priv.pdf" "$TMP/privpdf.h")
  check "PDF 상태 404 (받은 값 $code)" "$([ "$code" = 404 ]; echo $?)"
  check "잘못된 토큰의 PDF 404와 헤더 동일" "$(diff <(grep -viE '^(date|x-vercel-id|x-matched-path|age|etag|server)' "$TMP/badpdf.h" | tr -d '\r') <(grep -viE '^(date|x-vercel-id|x-matched-path|age|etag|server)' "$TMP/privpdf.h" | tr -d '\r') >/dev/null; echo $?)"
fi

echo
echo "결과: 통과 $pass, 실패 $fail"
[ "$fail" -eq 0 ]
