# PDF 폰트

견적서 PDF에 쓰는 Noto Sans KR(SIL Open Font License 1.1)이다. 라이선스 전문은 `OFL.txt`.

- 원본: Google Fonts 저장소 `ofl/notosanskr/NotoSansKR[wght].ttf` (가변 폰트)와 `OFL.txt`
- 가공: `fonttools`로 굵기 400(Regular)·700(Bold) 정적 인스턴스를 만들고, 한글 음절 전체(U+AC00–D7A3)·호환 자모·라틴·기호·원화(₩) 등으로 서브셋했다. 힌팅은 제거했다. PDF 라이브러리가 가변 폰트를 안정적으로 다루지 못해 정적 파일로 바꿨다.
- 용량: 각 약 2.4MB
- 한자와 일부 희귀 기호는 포함하지 않는다. 필요하면 서브셋 범위를 넓혀 다시 만든다.
- 서버에서만 읽는다(`src/lib/pdf/fonts.ts`). `next.config.ts`의 `outputFileTracingIncludes`로 배포 산출물에 포함한다.
