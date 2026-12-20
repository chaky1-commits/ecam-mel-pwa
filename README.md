# 데이터 만들기 (개정판이 나왔을 때)

앱은 아래 세 파일과 원본 PDF 두 개를 읽어서 보여줍니다. 개정판이 나오면 새 파일로 다시 만든 뒤 저장소의 같은 이름 파일을 교체하고 `sw.js`의 버전(`ecam-mel-v4` → `v5`)을 올립니다.

| 만들 파일 | 원본 | 명령 |
|---|---|---|
| mel-data.json | MEL.pdf + MEL OPERATIONAL PROCEDURES.pdf | `node build-mel.js MEL.pdf OPS.pdf ../mel-data.json` |
| cdl-data.json | CDL.pdf | `node build-cdl.js CDL.pdf ../cdl-data.json` |
| nef-data.json | NEF 엑셀 | `python build-nef.py NEF.xlsx ../nef-data.json` |
| work-data.json | Work 엑셀 (Work.xlsx) | `python build-work.py Work.xlsx ../work-data.json` |

- `ops.pdf`, `cdl.pdf` (앱 폴더) : 원본 페이지를 그대로 보여주기 위한 PDF입니다. 새 개정판 PDF로 교체하세요. (`build-*`로 만든 데이터의 페이지 좌표와 짝이 맞아야 합니다)
- 필요한 것: `npm i pdfjs-dist@3.11.174`, `pip install openpyxl`
- 파일을 대화에 올려 주시면 대신 만들어 드립니다.
