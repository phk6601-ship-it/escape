# 강북 탈출대

강북초 6학년 5개 반이 쓰는 협동 탈출 게임입니다. 주소를 다른 학교에 공유하지 않습니다.

- 학생: `?ban=1` ~ `?ban=5`
- 선생님(TV): `teacher.html?ban=3`
- 선생님 시연(AI 친구와 혼자): `?ban=3&teacher`
- 규칙 설명: `howto.html`
- 시험 모드(인터넷 없이 같은 브라우저 창끼리): 주소 끝에 `&demo`

번호는 1~25번입니다. 모둠은 선생님 화면에서 섞거나 직접 옮겨 정하고, 반마다 기억합니다.

선생님 화면이 게임을 진행합니다. 그 창을 닫거나 인터넷이 끊기면 학생 화면은 저절로 잠깁니다.

Firebase는 paperboom 프로젝트의 `gbescape` 칸만 씁니다. 규칙의 `rules` 안에 추가할 내용:

    "gbescape": { ".read": "auth != null", ".write": "auth != null" }

난이도·게임 길이는 `world.js`의 `RULE`, 무기는 `WP`, 성장 카드는 `UP`, 돌발 상황은 `EV`에서 바꿉니다.

카드와 하트 그림: Fluent Emoji (Microsoft, MIT License)
