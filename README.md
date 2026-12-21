# SIX PICK – 두 장으로 AI 여섯을 켜라!

실제 AI 답변으로 만든 카드 퍼즐. 카드 두 장으로 AI 여섯 곳을 켜 보세요.

점심시간에 친구들 단톡방에서 퀴즈 한 판을 주고받는 사람을 위한 게임입니다. 가장 많이 언급된 카드를 고르는 것만으로는 이길 수 없어요. 두 번째 카드가 첫 카드에서 빠진 AI를 채우는지가 관건입니다.

**출처: GenRank.com** · 한국어 · 측정 주 2026.12.20 시작 · 데일리 9개 질문과 16개 퍼즐 · 별도 연습 1개

![첫 HTML에 담긴 예제, 두 결과와 원문 링크](docs/candidate/home.jpg)

## 한 장만 바꿔 보기

[운동할 때 끼기 좋은 이어폰 추천해 줘](https://www.genrank.com/ko-kr/q/electronics-audio-best-general-4)에서 네 카드를 가져왔습니다. A와 C를 누른 다음 D를 눌러 보세요. 먼저 고른 A가 빠지고 C와 D가 남습니다. 누구나 같은 결과를 직접 확인할 수 있게 화면 아래에 두 풀이를 함께 넣었습니다.

| 선택 | 겹친 AI | 켜진 곳 | 달라진 이유 |
| --- | --- | --- | --- |
| [A + C](docs/candidate/bad.jpg) | Claude, ChatGPT | 5 / 6 | A를 언급한 두 곳은 C에도 포함됩니다. |
| [C + D](docs/candidate/good.jpg) | 없음 | 6 / 6 | D만 언급한 네이버 탭이 빈자리를 채웁니다. |

[스크립트를 끈 첫 화면](docs/candidate/qa-960-off.jpg) · [질문별 풀이](docs/candidate/qpage.jpg) · [실제 연습 데이터](tutorial.json) · [API에서 예제를 추출한 실행](https://github.com/seowests/sixpick/actions/runs/50761855422)

## 데일리와 친구 대결

1. **오늘의 5문제 시작**을 누릅니다. 로봇 하나를 눌러 그 AI의 선택을 한 번 무료로 볼 수 있습니다.
2. ALL KILL은 두 장으로 여섯 곳을 켜고, ONLY ONE은 한 곳만 언급한 카드 한 장을 찾습니다. 키보드 A~D와 Enter도 지원합니다.
3. 선택 확인 후 정답은 20점, 추가 힌트를 쓴 정답은 10점, 오답은 0점입니다. [근거 보기](docs/candidate/proof.jpg)에서 AI별 언급, 인용 도메인과 질문 원문을 확인합니다.
4. [다섯 문제를 마치면](docs/candidate/pcend.jpg) 도전장을 공유합니다. 친구가 링크를 열면 같은 날짜·측정 주의 같은 카드로 겨룹니다. 점수는 친선용이며 링크에서 바꿀 수 있습니다. 다른 주차의 링크는 새 문제로 잘못 대결하지 않도록 중단합니다.
5. 한국 시간 자정에 저장된 데이터에서 다섯 문제를 다시 뽑습니다. 같은 날의 최고점은 기기 안에 기록되고 최근 7일을 볼 수 있습니다. 예제, 질문별 연습, 자유 연습과 영상판은 제외합니다.

| 모바일 폭의 예제 | 데일리 | 친구의 도전장 |
| --- | --- | --- |
| ![예제](docs/candidate/mobile.jpg) | ![모바일 데일리](docs/candidate/md1.jpg) | ![같은 첫 문제](docs/candidate/mduel.jpg) |

데스크톱 Chrome의 390×844 프레임에서 다섯 문제를 직접 눌러 확인했습니다. 실물 Android 기기 시험은 남아 있습니다.

## 실행과 검증

기본 실행에 API 키나 패키지 설치는 필요 없습니다. 저장소 루트에서 아래 명령을 실행한 뒤 [홈](http://localhost:8080/)을 엽니다.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

- [예제와 데일리](http://localhost:8080/) · [질문별 연습](http://localhost:8080/q/electronics-audio-best-general-4.html) · [기존 시연 영상판](http://localhost:8080/replay.html)
- 영상판은 archive/2026-12-20.js와 2026.12.21 순서를 고정합니다. 현재 주차와 별개로 생성하고 데이터 체크섬 및 정답 순서를 테스트합니다. [기존 영상](https://www.youtube.com/watch?v=Ko75wBrp04c)은 새 연습 화면을 보여 주지 않습니다.
- Node.js 20 이상, Python 3.10 이상에서 아래 검사를 실행합니다. 마지막 명령은 위 로컬 서버가 켜져 있어야 합니다.

```sh
node snapshot.cjs
node test.cjs
python test_api.py
python test_refresh.py
python tests/check_http.py http://127.0.0.1:8080/
```

[검증 실행 기록](https://github.com/seowests/sixpick/actions/runs/50762859470) · [저장본 전환](docs/candidate/qa-failed.jpg) · [빈 데이터](docs/candidate/qa-empty.jpg) · [지연 안내](docs/candidate/slow.jpg) · [3초 후 복구](docs/candidate/slowbackup.jpg) · [이중 실패 후 재시도](docs/candidate/qa-both.jpg)

로컬에서만 python tests/frames.py를 실행하면 qa-390.html, qa-360-off.html, qa-960-off.html과 qa-empty.html, qa-slow.html, qa-failed.html, qa-both.html이 생성됩니다. 뒤 네 경로에는 ?daily=1을 붙입니다. 테스트가 끝나면 python tests/frames.py --clean으로 제거합니다. 파일은 배포 대상에서 제외합니다.

## 데이터와 갱신 범위

- GenRank API v2 questions/results에서 가중치가 양수인 여섯 AI의 같은 주 정상 응답을 사용합니다. 각 응답의 앞 10개 엔티티 중 답변 역할인 항목을 6비트로 표현합니다. 인용 도메인은 응답 전체 기준으로 최대 두 개씩 보여 줍니다. 특정 제품에 대한 보증이나 품질 평가를 뜻하지 않습니다.
- sixpick.py의 생성 규칙을 tutorial.py도 사용합니다. 연습용 질문은 데일리 목록과 분리해 고정했습니다. 같은 질문에 두 모드가 있으면 질문 페이지에는 두 장 모드를 우선 표시합니다. puzzle.js가 정적 생성과 실제 선택에 같은 계산을 제공합니다. 17개 퍼즐의 84개 선택 및 정답 유일성을 검사합니다.
- snapshot.cjs가 첫 HTML, 질문별 페이지, 사이트맵과 robots.txt를 만듭니다. og.py는 Pillow와 Noto Sans CJK를 사용해 질문과 카드별 수치로 1200×630 공유 이미지를 만듭니다.
- 후보 브랜치에 푸시하면 읽기 전용 Actions가 기존 공개 주소를 점검하고 저장소 Secret으로 API를 조회합니다. refresh.py는 새 주의 전체 9개 질문과 두 모드를 확인하고 임시 폴더에서 정적 페이지를 검증합니다. 같은 주면 기존 문제를 유지합니다. 실패하면 이전 데이터로 상태 안내를 만들고 실패로 보고합니다. 새 주차의 문제가 매번 16개라는 보장은 없습니다.
- 검증한 파일을 CI 내부의 임시 서버에서 확인하고 7일간 보관합니다. 상태 안내는 해당 빌드 시점 기준입니다. 공개 사이트에 자동 반영되는 연결이나 정기 실행은 없습니다. 기존 공개 주소에 맞춘 canonical과 og:image는 공개 전환 후 재검증해야 합니다. 검색 색인과 순위는 보장하지 않습니다.

## 제작과 자료

ChatGPT와 Codex를 기획, API 연동, 게임 코드, 픽셀 SVG, 테스트, 문서 및 영상 편집에 사용했습니다. 데이터와 원문 화면은 GenRank.com에서 제공했습니다. 시연본은 브라우저 플레이를 캡처해 FFmpeg로 편집하고 직접 합성한 효과음과 자막을 넣었습니다. 영상과 공유 이미지 글꼴은 Noto Sans CJK KR(SIL OFL)입니다.
