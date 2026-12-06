# BikePulse 배포 안내 (Vercel)

이 폴더를 Vercel에 올리면 BikePulse가 타슈 실시간 대수를 1분마다 불러와요.
API 키는 Vercel 설정에만 넣어요. 파일이나 GitHub에는 절대 적지 마세요.

## 폴더 내용

| 파일 | 역할 |
|---|---|
| `index.html` | 앱 화면 |
| `map.json`, `shade.json` | 지도와 그늘길 데이터 |
| `api/stations.js` | 중계 기능. 타슈 Open API를 대신 호출하고 KAIST 주변 34개 정류소의 대수만 돌려줌 |
| `vercel.json` | 중계 기능을 서울 리전에서 실행하도록 하는 설정 |

## 배포 순서

1. **GitHub에 저장소 만들기.** github.com에서 New repository를 누르고 이름을 `bikepulse`로 정해요. Private으로 해도 돼요.
2. **파일 올리기.** 저장소 화면에서 "uploading an existing file"을 누르고, 이 폴더 **안의 내용물 전체**(`index.html`, `map.json`, `shade.json`, `vercel.json`, `api` 폴더)를 끌어다 놓은 뒤 Commit을 눌러요. `api` 폴더가 폴더째 올라갔는지 확인하세요.
3. **Vercel에 연결하기.** vercel.com에 GitHub 계정으로 로그인하고 Add New → Project에서 `bikepulse` 저장소를 Import해요. Framework Preset은 "Other" 그대로 둬요.
4. **API 키 넣기.** 같은 화면의 Environment Variables에 아래처럼 입력해요.
   - Name: `TASHU_KEY`
   - Value: 타슈 Open API 키 16자 (따옴표 없이)
5. **Deploy**를 눌러요. 1분쯤 뒤 `https://bikepulse-….vercel.app` 주소가 생겨요.

키를 나중에 넣었거나 바꿨다면 Deployments에서 Redeploy를 눌러야 적용돼요.

## 확인하기

1. 주소 뒤에 `/api/stations`를 붙여 열어요. 아래처럼 나오면 성공이에요.
   ```
   {"when":"2026-11-30T04:10:00.000Z","bikes":{"ST0375":3,"ST1341":2, …}}
   ```
2. 앱 첫 화면의 Map 탭 아래쪽 패널 제목이 **Live now**로 바뀌면 실시간 모드예요. 화면의 시간과 요일도 지금 시각으로 맞춰져요.

## 오류가 날 때

| `/api/stations`에 보이는 내용 | 원인과 해결 |
|---|---|
| `TASHU_KEY is not set in Vercel` | 4번을 하고 Redeploy |
| `Tashu API refused the request`, status 400 또는 401 | 키 오타. 값을 다시 넣고 Redeploy |
| `Could not reach the Tashu API` | 타슈 서버가 Vercel의 접속을 받지 않는 경우. `detail` 값을 Claude에게 알려 주세요 |
| `No known station in the Tashu answer` | 타슈 응답 형식이 예상과 다른 경우. `fields` 값을 Claude에게 알려 주세요 |
| 404 | `api` 폴더가 저장소 최상위에 없는 경우. 2번을 다시 확인 |

## 실시간 미션이 동작하는 방식

1. Missions 탭에서 미션을 수락하면 그 순간 두 정류소의 대수를 기록해요. 출발 정류소에 자전거가 없으면 수락할 수 없어요.
2. 1분마다 대수를 다시 읽어요. 출발 정류소의 대수가 줄면 "자전거가 출발했다"로 봐요.
3. 그 뒤 도착 정류소의 대수가 늘면 미션을 확인하고 포인트를 줘요.
4. 30분 안에 확인되지 않으면 포인트 없이 끝나요.

## 알아둘 한계

- **확인은 추정이에요.** Open API는 대수만 주기 때문에 누가 옮겼는지는 알 수 없어요. 같은 시간에 다른 사람이 빌리거나 반납해도 확인될 수 있어요. 실제 서비스라면 타슈의 대여 기록으로 검증해야 해요.
- **화면을 열어 둬야 해요.** 대수 비교는 브라우저에서 하기 때문에, 탭을 닫거나 휴대폰 화면이 꺼진 동안의 변화는 놓쳐요.
- **미션 목록은 여전히 과거 평균에서 나와요.** 실시간 대수는 "지금 출발 가능한지"와 "완료됐는지"에만 써요.
- **타슈 호출은 최대 1분에 한 번이에요.** 접속자가 많아도 Vercel이 응답을 60초 동안 재사용해요.
- 포인트는 각자의 브라우저에만 저장돼요. 실제 보상은 지급되지 않아요.
