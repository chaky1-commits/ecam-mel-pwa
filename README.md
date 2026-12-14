# MEL · CDL · NEF (PWA)

폰에 설치해서 쓰는 앱입니다. 한 번 열어 두면 오프라인(비행기 모드)에서도 열립니다.

## 화면
- 맨 위 **MEL / CDL / NEF** 버튼으로 화면을 바꿉니다.
- 각 화면 맨 아래의 **파일 첨부**에서 PDF를 올리면 내용이 그 파일로 바뀝니다 (개정 때마다 교체).
  - **MEL**: MEL PDF → ECAM 경고 · MEL Item 교체 / MEL OPERATIONAL PROCEDURES PDF → 운용절차 교체 + 원본 페이지 표시
  - **CDL / NEF**: PDF를 올리면 검색 → 해당 쪽을 원본 그대로 표시 (구조별 목차는 파일을 확인한 뒤 맞춤 제작)
- 운용절차는 PDF를 첨부해 두면 **원본 페이지 모양 그대로**(줄바꿈·굵기·색) 나옵니다. 첨부 전에는 텍스트로 표시합니다.
- 첨부한 파일과 해석 결과는 이 기기 안에만 저장됩니다.

## GitHub Pages에 올리기
1. 새 저장소를 만들고 이 폴더의 파일 전부를 **저장소 맨 위(root)** 에 올립니다.
2. Settings → Pages → Branch: `main` / `/ (root)` → Save.
3. 몇 분 뒤 `https://<아이디>.github.io/<저장소>/` 로 열립니다.
4. 폰 브라우저로 그 주소를 열고 — Android(Chrome): 메뉴 → 앱 설치 / iPhone(Safari): 공유 → 홈 화면에 추가

## 파일
index.html · mel-app.js(화면 틀) · ecam-mel.js(MEL 화면) · pdf-parse.js(PDF 해석) · pdf.min.js / pdf.worker.min.js(PDF 엔진) · mel-data.json(기본 MEL 31 JUL 26) · manifest.webmanifest · sw.js · 아이콘 3개

## 코드(앱) 갱신
파일을 교체해서 올린 뒤 `sw.js` 맨 위의 `ecam-mel-v3`를 `v4`처럼 올립니다. (MEL 개정은 앱에서 PDF만 첨부하면 되어서 코드 갱신이 필요 없습니다.)

## 다른 앱(RF flt tool 등)에 넣기
```html
<div id="app"></div>
<script src="pdf-parse.js"></script><script src="ecam-mel.js"></script><script src="mel-app.js"></script>
<script>MelApp.mount(document.getElementById("app"), { dataUrl: "mel-data.json", pdfjsBase: "./" });</script>
```
MEL 화면만 필요하면 `EcamMel.mount(요소, { data | dataUrl })`.
