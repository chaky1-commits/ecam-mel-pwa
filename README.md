# Aircraft Malfunction Status (PWA)

폰에 설치해서 쓰는 앱입니다. 한 번 열어 두면 오프라인(비행기 모드)에서도 열립니다. (DEFER·CMS 조회만 인터넷이 필요합니다)

## 화면 (한 페이지)
1. **Aircraft Malfunction Status** — 검색창 + **Tail No** (한 번 입력하면 전부 같은 기번)
2. **MEL Dashboard** — `MEL Entries` `MEL Item` `CDL` `NEF` 버튼. 누르면 목록이 펼쳐지고, 다시 누르면 접힙니다.
   - MEL Entries: ECAM 경고 → MEL Item → 운용절차(원본 페이지 그대로)
   - MEL Item: 챕터 → MEL Item 번호 목록 → 눌러서 A·B·C·D 항목 전부 보기
   - CDL: 챕터 → 항목 → 해당 쪽을 원본 PDF 그대로 (Tail No에 해당하는 항목만)
   - NEF: 분류(A~G) → 결함 내용과 NEF 번호
   - 검색어를 입력하면 결과가 있는 목록이 자동으로 펼쳐집니다.
3. **DEFER status** — `MEL-F` `MEL-C` `CDL` `NEF` 버튼. MEL-F/MEL-C 항목의 **MEL 확인**을 누르면 해당 MEL이 바로 아래에 나옵니다.
4. **CMS Warning** — `최근 30일` `오늘 현재`. 경고의 **MEL 확인**을 누르면 해당 ECAM/MEL이 나옵니다.
5. **Work** — `모두` `최근 1년` `최근 30일`. Gmail에서 기체 번호가 들어간 'work flow' 메일을 찾아 보여줍니다.

## Gmail 연동 (DEFER·CMS)
메일에서 읽어옵니다. 화면 맨 아래 **Google 연동**에 RF flt tool과 같은 Google Client ID를 넣으세요 (같은 github.io 주소면 이미 저장되어 있을 수 있습니다). Google Cloud의 승인된 JavaScript 원본에 이 앱의 주소(`https://<아이디>.github.io`)가 들어 있어야 합니다.

## GitHub Pages에 올리기
1. 새 저장소를 만들고 이 폴더의 파일 전부를 **저장소 맨 위(root)** 에 올립니다. (`ops.pdf`, `cdl.pdf` 포함)
2. Settings → Pages → Branch: `main` / `/ (root)` → Save.
3. 몇 분 뒤 `https://<아이디>.github.io/<저장소>/` 로 열립니다.
4. 폰 브라우저로 그 주소를 열고 — Android(Chrome): 메뉴 → 앱 설치 / iPhone(Safari): 공유 → 홈 화면에 추가

## 파일
index.html · mel-app.js · ecam-mel.js · pdf.min.js · pdf.worker.min.js · mel-data.json · cdl-data.json · nef-data.json · ops.pdf · cdl.pdf · manifest.webmanifest · sw.js · 아이콘 3개 · tools/(데이터 만드는 도구)

## 개정판 갱신
`tools/README.md` 참고. (원본 파일을 대화에 올려 주시면 데이터를 다시 만들어 드립니다)
