# ECAM MEL (PWA)

폰에 설치해서 쓰는 앱입니다. 한 번 열어 두면 오프라인(비행기 모드)에서도 열립니다.

## GitHub Pages에 올리기
1. 새 저장소를 만들고 이 폴더의 파일 전부를 **저장소 맨 위(root)** 에 올립니다.
2. Settings → Pages → Branch: `main` / `/ (root)` → Save.
3. 몇 분 뒤 `https://<아이디>.github.io/<저장소>/` 로 열립니다.
4. 폰 브라우저로 그 주소를 열고
   - Android(Chrome): 메뉴 → **앱 설치** 또는 **홈 화면에 추가**
   - iPhone(Safari): 공유 → **홈 화면에 추가**

## 파일
index.html · ecam-mel.js · mel-data.json · manifest.webmanifest · sw.js · icon-192.png · icon-512.png · apple-touch-icon.png

## MEL 개정판으로 갱신
1. `mel-data.json`을 새 파일로 교체해서 올립니다 (`build_mel_data.py`로 PDF에서 생성).
2. `sw.js` 맨 위의 `ecam-mel-v1`을 `ecam-mel-v2`처럼 올립니다.
3. 폰에서 앱을 열면 새 데이터를 받아 두고, 다음에 열 때부터 적용됩니다 (앱을 한 번 완전히 닫았다가 다시 여세요).
