꼬리말 팔로우 줄(`components/shell/AppFooter.tsx` 의 `ICON`)에 넣은 남의 브랜드 마크 출처다. 그림은 다시 그리지 않고 받은 원본의 path 를 그대로 옮겼다.

| 마크 | 출처 | 받은 원본 | sha256 |
|---|---|---|---|
| X | https://about.x.com/en/who-we-are/brand-toolkit | X 브랜드 툴킷 로고 | |
| Telegram | https://telegram.org/tour/screenshots | https://telegram.org/img/t_logo.svg | |
| Threads | https://about.meta.com/brand/resources/threads/ (Meta Threads 브랜드 리소스) | Threads-Brand-Resource-Center.zip 의 `02 Black/Logo/threads-logo-black.svg` (2026-12-03 받음) | 82b6bfe6c7f21bec096ad95c08fa2348f9105a8f9f910691b46eb0599f8f5f40 |
| TikTok | 공식 https://www.tiktok.com/brand (tiktokbrandhub.com) 은 내려받기에 로그인이 들어 simple-icons(CC0 1.0) 를 쓴다 | https://cdn.jsdelivr.net/npm/simple-icons@16.39.0/icons/tiktok.svg (2026-12-03 받음) | 6f54ac8d325faacea8935bdc44cbed60206a6b408641799e5fea1cba7c1a0af7 |

- 색은 `fill="currentColor"` 로 꼬리말 글자색을 따른다(원본 Threads 검정판, simple-icons 는 색 없음).
- Threads 의 viewBox 는 원본 그대로 `0 0 976.98 1082` 다. 20px 칸 안에서 비율을 지켜 가운데 선다.
