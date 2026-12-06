# 네임리스 새 판

처음부터 다시 만드는 네임리스 시리즈입니다. 방·가구·그림을 모두 코드로 만들고, 빛은 미리 구워 휴대폰에서 부드럽게 돌아가게 합니다. 외부 3D 에셋은 쓰지 않습니다.

설계 계획과 사실 확인 메모는 [NOTES.md](NOTES.md)에 있습니다. (스포일러 포함)

퍼즐은 기존 방탈출·퍼즐 게임의 유형과 설계 원칙을 정리한 [docs/PUZZLE_PATTERNS.md](docs/PUZZLE_PATTERNS.md)를 바탕으로 [docs/REDESIGN.md](docs/REDESIGN.md)대로 다시 짰습니다. 지시문을 걷어 내고, 단서는 이야기 속에 두고, 틀렸을 때는 이유를 말하지 않습니다. 도움말은 물을 때만 나옵니다.

이전 판(stage1·stage2)은 git 기록의 `346c4f9` 커밋에 남아 있습니다.

## 만들기

필요: Node 20+, g++, Python 3 (`pip install fonttools brotli`)

```sh
npm install
npm run build          # 최종 화질 (조명 굽기 몇 분)
npm run build:quick    # 빠른 확인용
node tools/build.mjs --part=p3 --size=1536 --sun=8 --hemi=16   # 2편은 --part=p2, 3편은 --part=p3
python3 -m http.server 8766 --directory dist
```

`npm run stage`는 압축 파일을 못 올리는 곳을 위해 `publish/`를 만듭니다.

## 시험

```sh
pip install playwright
python3 tools/play.py http://127.0.0.1:8766/index.html shots portrait   # landscape | small | tablet
python3 tools/play3.py http://127.0.0.1:8766/index.html shots portrait  # 3편 (2편은 play2.py)
```

크롬 위치가 다르면 `CHROME=/path/to/chrome`으로 알려 주세요.

## 폴더

```text
src/common/   모든 편이 같이 쓰는 화면·조작·저장·기록
src/p1/       1편: 방(scene), 글(story), 그림(art), 물건 동작(part)
src/p2/       2편: 연구소 공간, 인물, 보고서 퍼즐
src/p3/       3편: 총장실·거리·오두막, 편지와 퍼즐 다섯, 끝맺음 기록
src/kit/      모델을 만드는 도구
tools/        빌드, 조명 굽기(bake.cpp), 시험
web/          화면 틀
```
