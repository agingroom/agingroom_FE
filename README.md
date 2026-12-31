# AGING ROOM FE

```bash
npm install
npm run dev
```

## 서버 연결

`.env.example`을 `.env.local`로 복사하고 값을 채운다. 바꾼 뒤에는 개발 서버를 다시 켠다.

`VITE_API_URL`을 비워 두면 가짜 서버(`src/api/mock.ts`)로 동작한다. 아래 계정으로 화면을 확인할 수 있다.

| 이메일 | 비밀번호 | 결과 |
|---|---|---|
| test@agingroom.com | test1234! | 로그인 성공 |
| pending@agingroom.com | 아무거나 | 인증 메일 확인 화면 |
| joining@agingroom.com | 아무거나 | 약관 동의부터 이어서 가입 |
| suspended@agingroom.com | 아무거나 | 이용 제한 팝업 |
| network@agingroom.com | 아무거나 | 네트워크 오류 팝업 |

`/home`처럼 로그인이 필요한 화면은 test 계정으로 로그인하면 볼 수 있다.

## 공통 컴포넌트

공통 컴포넌트는 `src/components/common`에 있고, `/components` 주소에서 미리 볼 수 있다.
