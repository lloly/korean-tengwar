# 한국어 탱과르어 전사기

정적 사이트입니다. 서버·빌드·글꼴 파일이 필요 없습니다.
파일: index.html, app.js, core.js, atlas.js(글리프 윤곽), render.yaml, COPYING-font.txt

## 배포 방법 (처음 하는 분용)

### 1단계. GitHub에 파일 올리기
1. https://github.com 에 가입하고 로그인합니다.
2. 오른쪽 위 `+` → `New repository`.
3. Repository name에 `korean-tengwar`, `Public` 선택 → `Create repository`.
4. 새 저장소 화면에서 `uploading an existing file` 링크를 누릅니다.
5. 이 폴더의 **파일들**(폴더 자체가 아니라 안의 파일 전부)을 드래그해서 올리고 `Commit changes`.
   index.html이 저장소 맨 위(루트)에 보여야 합니다.

### 2단계. Render에 연결
1. https://render.com 에서 `Get Started` → `GitHub`로 가입합니다.
2. 대시보드에서 `New +` → `Static Site`.
3. GitHub 연결을 허용하고 `korean-tengwar` 저장소를 선택 → `Connect`.
4. 설정 입력: Name `korean-tengwar`, Branch `main`,
   Build Command는 비워 두거나 `echo ok`, **Publish Directory는 `.`**
5. `Create Static Site`. 1~2분 뒤 `https://korean-tengwar-xxxx.onrender.com` 주소가 생깁니다.

### 3단계. 고치고 다시 올리기
GitHub에서 파일을 수정(연필 아이콘 → Commit)하면 Render가 자동으로 다시 배포합니다.

## 참고
Render 무료 Static Site는 대개 무료로 쓸 수 있지만, 요금과 한도는 바뀔 수 있으니 가입 화면에서 확인하세요.
