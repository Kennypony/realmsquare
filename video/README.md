# 데모 영상 / Demo video

`realm_square_html_explainer.mp4` (1280×720, 70초, 무음 / silent) 와 한국어·영어 자막(`.srt`)입니다.

다시 만들기 / Rebuild:
```bash
pip install playwright
python3 build.py all   # index.html + SRT 작성 → 프레임 캡처 → mp4 인코딩 (약 2분)
```
`build.py` 는 `/usr/bin/google-chrome` 과 `ffmpeg` 를 씁니다. 경로가 다르면 `executable_path` 를 바꾸세요.
장면 문구는 `build.py` 맨 위 `SCENES` 에, 사이트 캡처는 `assets/` 에 있습니다.
