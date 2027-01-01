/* 책친구 catalog — append-only book data. See CATALOG.md for the schema.
 * Generated/expanded by scripts/kids-bookshelf/build-catalog.mjs (node build-catalog.mjs emit).
 * Every field except titleRoman/isbn/topics/off is required. quality (0-1) = build-time prior. */
window.THEME_VOCAB = ["공룡","우주","동물","공주","자동차","탈것","그림그리기","잠자리","자연","음식","가족","친구","감정","일상","환상","모험","숫자/글자","유머"];
window.MOOD_VOCAB  = ["웃긴","따뜻한","모험","학습","잔잔한"];
window.BOOKS = [
 {
  "id": "kr-gureumppang",
  "lang": "ko",
  "title": "구름빵",
  "author": "백희나",
  "publisher": "한솔수북",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "음식",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "고양이"
  ],
  "blurb": "비 오는 날, 구름을 넣어 구운 빵을 먹은 고양이 남매가 하늘로 둥실 떠올라 아침을 거른 아빠에게 빵을 가져다줘요.",
  "readAloud": "빵을 먹고 둥실 떠오르는 장면에서 아이를 살짝 안아 올려 보세요.",
  "cover": {
   "emoji": "🍞",
   "palette": [
    "#cfe3f0",
    "#e8c98a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-dal-sherbet",
  "lang": "ko",
  "title": "달샤베트",
  "author": "백희나",
  "publisher": "스토리보울",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "자연",
   "가족"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "무더운 여름밤, 녹아서 똑똑 떨어지는 달 물을 받아 반장 할머니가 시원한 샤베트를 만들어 이웃과 나눠 먹어요.",
  "readAloud": "더운 여름밤 불을 끄고 읽으면 달빛 분위기가 살아나요.",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#2b3a67",
    "#f2d680"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-alsatang",
  "lang": "ko",
  "title": "알사탕",
  "author": "백희나",
  "publisher": "스토리보울",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "친구",
   "가족",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "마음의 소리가 들리는 알사탕을 먹은 동동이가 아빠와 친구의 진심을 듣게 되는 이야기예요.",
  "readAloud": "알사탕을 하나씩 먹을 때마다 들리는 목소리를 다른 톤으로 연기해 보세요.",
  "cover": {
   "emoji": "🍬",
   "palette": [
    "#e85d75",
    "#f6c453"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-jangsutang",
  "lang": "ko",
  "title": "장수탕 선녀님",
  "author": "백희나",
  "publisher": "스토리보울",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "목욕"
  ],
  "blurb": "오래된 목욕탕 장수탕에서 만난 선녀 할머니와 덕지의 우정을 정겨운 한국 정서로 그렸어요.",
  "readAloud": "냉탕에 들어가는 장면에서 \"으악, 차가워!\" 하고 함께 소리쳐 보세요.",
  "cover": {
   "emoji": "🛁",
   "palette": [
    "#9fd3c7",
    "#e6e6e6"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-isanghan-eomma",
  "lang": "ko",
  "title": "이상한 엄마",
  "author": "백희나",
  "publisher": "스토리보울",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "환상",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "아픈 호호를 돌봐 줄 사람을 찾다 잘못 걸려온 하늘나라 선녀가 엄마가 되어 주는 포근한 이야기예요.",
  "readAloud": "구름으로 만든 달걀부침 장면을 아이와 함께 상상하며 읽어 보세요.",
  "cover": {
   "emoji": "🍳",
   "palette": [
    "#bcd4e6",
    "#f4e1a0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-gangaji-ddong",
  "lang": "ko",
  "title": "강아지똥",
  "author": "권정생",
  "publisher": "길벗어린이",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "감정",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "똥"
  ],
  "blurb": "보잘것없어 보이던 강아지똥이 민들레꽃을 피우며 세상에 쓸모없는 존재는 없다는 걸 알려 줘요.",
  "readAloud": "마지막 민들레가 피는 장면에서 잠시 멈춰 \"강아지똥이 어떻게 됐을까?\" 물어보세요.",
  "cover": {
   "emoji": "🌼",
   "palette": [
    "#a8763e",
    "#f2d94e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-mongsil-eonni",
  "lang": "ko",
  "title": "몽실 언니",
  "author": "권정생",
  "publisher": "창비",
  "ages": [
   "7-9"
  ],
  "level": "초기챕터북",
  "themes": [
   "가족",
   "감정",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "전쟁과 가난 속에서도 동생을 보살피는 몽실이의 강인함이 깊은 울림을 주는 한국 동화예요.",
  "readAloud": "조금 긴 이야기이니 하루 한 장씩 나눠 읽으며 몽실이 마음을 함께 이야기해 보세요.",
  "cover": {
   "emoji": "👧",
   "palette": [
    "#8a6d3b",
    "#d9c5a0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-geurimja-nori",
  "lang": "ko",
  "title": "그림자놀이",
  "author": "이수지",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "그림그리기",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "불을 켜자 살아나는 그림자들이 펼치는 글 없는 그림책으로, 상상의 세계가 페이지마다 자라나요.",
  "readAloud": "글이 없으니 아이가 그림을 보며 직접 이야기를 지어내게 해 보세요.",
  "cover": {
   "emoji": "🌑",
   "palette": [
    "#f2c94c",
    "#1a1a1a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-pado-ya",
  "lang": "ko",
  "title": "파도야 놀자",
  "author": "이수지",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "감정",
   "일상"
  ],
  "mood": [
   "잔잔한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "바닷가에서 파도와 밀고 당기며 노는 아이의 마음을 파랑과 흑백만으로 시원하게 담은 글 없는 그림책이에요.",
  "readAloud": "파도가 밀려올 때 \"와아\" 하고 손으로 파도를 그려 보여 주세요.",
  "cover": {
   "emoji": "🌊",
   "palette": [
    "#3aa0d6",
    "#eef3f6"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-subak-suyeong",
  "lang": "ko",
  "title": "수박 수영장",
  "author": "안녕달",
  "publisher": "창비",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "환상",
   "일상",
   "자연"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "거대한 수박이 수영장이 되는 무더운 여름날의 상상으로, 시원함과 즐거움이 가득해요.",
  "readAloud": "수박물에 풍덩 빠지는 장면에서 \"첨벙!\" 효과음을 함께 내 보세요.",
  "cover": {
   "emoji": "🍉",
   "palette": [
    "#e34b54",
    "#3aaf5c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-halmeoni-yeoreum",
  "lang": "ko",
  "title": "할머니의 여름휴가",
  "author": "안녕달",
  "publisher": "창비",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "자연",
   "환상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "손주가 주워 온 소라 껍데기에서 흘러나온 바다로 떠나는 할머니의 여름휴가가 잔잔한 위로를 줘요.",
  "readAloud": "소라를 귀에 대면 바다 소리가 들린다고 알려 주고 함께 흉내 내 보세요.",
  "cover": {
   "emoji": "🐚",
   "palette": [
    "#6db5c7",
    "#f0e3c2"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-sol-chuseok",
  "lang": "ko",
  "title": "솔이의 추석 이야기",
  "author": "이억배",
  "publisher": "길벗어린이",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "일상",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "추석을 맞아 고향에 내려가는 솔이네 가족의 모습으로 우리 명절 풍경을 정겹게 담았어요.",
  "readAloud": "그림 속 시골 길과 차례상을 가리키며 우리 가족 명절 이야기를 들려주세요.",
  "cover": {
   "emoji": "🌕",
   "palette": [
    "#c98a3b",
    "#f2dca0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-sonkeun-halmeoni",
  "lang": "ko",
  "title": "손 큰 할머니의 만두 만들기",
  "author": "채인선",
  "publisher": "재미마주",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "음식",
   "일상",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "설을 앞두고 산더미처럼 만두를 빚는 손 큰 할머니와 동물들의 흥겨운 만두 잔치예요.",
  "readAloud": "만두 빚는 시늉을 손으로 함께 하며 읽으면 더 신나요.",
  "cover": {
   "emoji": "🥟",
   "palette": [
    "#e8b04b",
    "#f6efe2"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-jigak-john",
  "lang": "ko",
  "title": "지각대장 존",
  "titleRoman": "John Patrick Norman McHennessy (KR ed.)",
  "author": "존 버닝햄",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "환상",
   "일상",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "topics": [
   "등원"
  ],
  "blurb": "학교 가는 길에 악어와 사자를 만나 늘 지각하는 존의 이야기로, 어른의 불신을 유쾌하게 꼬집어요.",
  "readAloud": "선생님의 호통과 존의 변명을 서로 다른 목소리로 연기해 보세요.",
  "cover": {
   "emoji": "🐊",
   "palette": [
    "#5a8f3c",
    "#e8d49a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-yonggamhan-irene",
  "lang": "ko",
  "title": "용감한 아이린",
  "titleRoman": "Brave Irene (KR ed.)",
  "author": "윌리엄 스타이그",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "가족",
   "감정",
   "자연"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "아픈 엄마 대신 눈보라를 뚫고 드레스를 배달하는 아이린의 용기가 가슴을 뭉클하게 해요.",
  "readAloud": "바람이 거세지는 장면에서 목소리를 점점 크게 해 긴장감을 살려 보세요.",
  "cover": {
   "emoji": "❄️",
   "palette": [
    "#cfe0ec",
    "#d65a5a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-gwaenchana",
  "lang": "ko",
  "title": "괜찮아",
  "author": "최숙희",
  "publisher": "웅진주니어",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "동물",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "topics": [
   "걱정"
  ],
  "blurb": "느려도, 작아도, 못해도 \"괜찮아\"라고 다독여 주며 아이의 자존감을 따뜻하게 키워 줘요.",
  "readAloud": "한 장면마다 아이를 보며 \"괜찮아\" 하고 함께 말해 주세요.",
  "cover": {
   "emoji": "🤗",
   "palette": [
    "#f4b6c2",
    "#fff3e0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-eomma-majung",
  "lang": "ko",
  "title": "엄마 마중",
  "author": "이태준",
  "publisher": "보림",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "전차 정류장에서 엄마를 기다리는 아기의 모습을 옛 그림으로 담은, 기다림의 정서가 깊은 그림책이에요.",
  "readAloud": "\"엄마 안 와?\" 하고 묻는 아기 마음을 함께 천천히 따라가 보세요.",
  "cover": {
   "emoji": "🚋",
   "palette": [
    "#b5651d",
    "#efe6d3"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-go-nyeoseok",
  "lang": "ko",
  "title": "고 녀석 맛있겠다",
  "titleRoman": "You Are Umasou (KR ed.)",
  "author": "미야니시 타츠야",
  "publisher": "달리",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "가족",
   "감정",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "잡아먹으려던 아기 공룡을 아들로 키우게 된 티라노사우루스의 뭉클한 부정을 그린 인기 공룡 그림책이에요.",
  "readAloud": "사나운 공룡 목소리와 아기 공룡 \"아빠!\" 목소리를 대비시켜 읽어 보세요.",
  "cover": {
   "emoji": "🦖",
   "palette": [
    "#3f7d3f",
    "#e6a23c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-doseogwan-saja",
  "lang": "ko",
  "title": "도서관에 간 사자",
  "titleRoman": "Library Lion (KR ed.)",
  "author": "미셸 누드슨",
  "publisher": "웅진주니어",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "도서관 규칙을 지키며 모두의 친구가 된 사자가 규칙과 마음 사이에서 진짜 중요한 게 뭔지 보여 줘요.",
  "readAloud": "도서관에서는 작게 말해야 한다고 속삭이듯 읽다가 사자가 포효하는 장면에서 살짝 크게!",
  "cover": {
   "emoji": "🦁",
   "palette": [
    "#d98a2b",
    "#efe2c2"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-baekgu",
  "lang": "ko",
  "title": "백구",
  "author": "김민기",
  "publisher": "사계절",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "이별",
   "강아지"
  ],
  "blurb": "한 아이와 흰둥이 백구가 함께 자라며 나누는 우정과 이별을 노랫말처럼 잔잔하게 그렸어요.",
  "readAloud": "원곡 노래 '백구'를 함께 흥얼거리며 읽으면 감동이 배가돼요.",
  "cover": {
   "emoji": "🐕",
   "palette": [
    "#e8e2d4",
    "#9a8f7a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-assibang",
  "lang": "ko",
  "title": "아씨방 일곱 동무",
  "author": "이영경",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "바늘·실·가위·자·골무·인두·다리미 일곱 바느질 동무가 서로 제일이라 다투는 우리 옛이야기로, 옛 살림살이를 정겹게 만나요.",
  "readAloud": "바느질 도구를 하나씩 가리키며 \"이건 뭐 하는 물건일까?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🧵",
   "palette": [
    "#c44a52",
    "#f0d59a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-nuga-naui-seulpeum",
  "lang": "ko",
  "title": "누가 내 머리에 똥 쌌어?",
  "titleRoman": "The Story of the Little Mole (KR ed.)",
  "author": "베르너 홀츠바르트",
  "publisher": "사계절",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "topics": [
   "똥"
  ],
  "blurb": "머리에 똥을 맞은 두더지가 범인을 찾아 나서는 유쾌한 추리로, 아이들이 깔깔 웃으며 동물 똥을 배워요.",
  "readAloud": "동물들의 똥 모양을 비교하는 장면에서 \"이건 누구 똥일까?\" 퀴즈를 내 보세요.",
  "cover": {
   "emoji": "💩",
   "palette": [
    "#8a6d3b",
    "#cbe3a0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-geumbungeo",
  "lang": "ko",
  "title": "금붕어가 달아나네",
  "titleRoman": "Where's the Fish? (KR ed.)",
  "author": "고미 타로",
  "publisher": "한림출판사",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "달아난 금붕어가 비슷하게 생긴 물건들 사이에 숨는 숨은그림찾기 구성으로, 아기가 손끝으로 짚으며 까르르 즐겨요.",
  "readAloud": "페이지마다 \"금붕어 어디 있지?\" 하고 아이가 직접 찾게 해 보세요.",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#f4c430",
    "#e85d75"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-aegyo-jeonseol",
  "lang": "ko",
  "title": "이파라파냐무냐무",
  "author": "이지은",
  "publisher": "사계절",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "감정",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "평화로운 마시멜로 마을에 털북숭이가 나타나 “이파라파냐무냐무!” 하고 외쳐요. 무서운 말인 줄 알았는데, 알고 보니 전혀 다른 뜻이었어요. 오해가 풀리는 순간이 통쾌하고 웃겨요.",
  "readAloud": "\"이파라파냐무냐무\"를 점점 크게 외치며 무슨 뜻일지 먼저 맞혀 보세요.",
  "cover": {
   "emoji": "👾",
   "palette": [
    "#f4a6c0",
    "#a0d8ef"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-doldol",
  "lang": "ko",
  "title": "팥죽 할멈과 호랑이",
  "author": "박윤규",
  "publisher": "시공주니어",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "유머",
   "음식",
   "동물"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "호랑이를 물리치려 팥죽 할멈을 돕는 알밤, 자라, 송곳, 멍석의 활약을 그린 우리 전래동화예요.",
  "readAloud": "알밤이 튀고 자라가 무는 장면마다 \"퍽! 콱!\" 효과음을 넣어 읽어 보세요.",
  "cover": {
   "emoji": "🐯",
   "palette": [
    "#b5651d",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-kkachi",
  "lang": "ko",
  "title": "팥이 영감과 우르르 산토끼",
  "author": "박재철",
  "publisher": "길벗어린이",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "날마다 팥밭에 몰래 들어와 팥을 따 먹는 산토끼들과, 꾀를 내어 죽은 척하는 팥이 영감의 쫓고 쫓기는 소동이에요. 장난꾸러기 토끼들이 꼭 아이들 같은 우리 옛이야기예요.",
  "readAloud": "산토끼들이 우르르 달아나는 장면에서 \"우르르!\" 하고 함께 외쳐 보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#c98a3b",
    "#e8e0c8"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-sseodeolheun",
  "lang": "ko",
  "title": "사과가 쿵!",
  "titleRoman": "(KR ed.)",
  "author": "다다 히로시",
  "publisher": "보림",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "음식",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "커다란 사과 하나에 동물들이 차례로 모여 나눠 먹는 모습을 큼직한 그림과 짧은 글로 담아 아기에게 좋아요.",
  "readAloud": "\"쿵!\" 소리에 맞춰 책을 살짝 흔들어 주면 아기가 까르르 웃어요.",
  "cover": {
   "emoji": "🍎",
   "palette": [
    "#e0413e",
    "#8bc34a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-no-david",
  "lang": "ko",
  "title": "안 돼, 데이비드!",
  "titleRoman": "No, David! (KR ed.)",
  "author": "데이비드 섀넌",
  "publisher": "주니어김영사",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "온갖 장난을 치는 데이비드에게 엄마는 하루 종일 “안 돼!”라고 말하지만, 마지막에는 꼭 안아 줘요. 혼이 나도 사랑받고 있다는 걸 알려 주는 책이에요.",
  "readAloud": "\"안 돼, 데이비드!\"를 아이와 번갈아 외치며 장난스럽게 읽어 보세요.",
  "cover": {
   "emoji": "🙅",
   "palette": [
    "#e8595e",
    "#f4d03f"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-kkokkkok-sumeo",
  "lang": "ko",
  "title": "두드려 보아요!",
  "titleRoman": "Knock! Knock! (KR ed.)",
  "author": "안나 클라라 티돌름",
  "publisher": "사계절",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "환상",
   "동물"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "알록달록한 문을 똑똑 두드리고 책장을 넘기면 방마다 다른 친구와 물건이 나와요. 아기가 직접 두드리며 읽는 책이에요.",
  "readAloud": "책장을 넘기기 전에 \"똑똑\" 하고 책을 두드려 기대감을 주세요.",
  "cover": {
   "emoji": "🚪",
   "palette": [
    "#d98a2b",
    "#f0e3c2"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-jeo-mari",
  "lang": "ko",
  "title": "지원이와 병관이",
  "author": "고대영",
  "publisher": "길벗어린이",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "가족",
   "친구",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "친근한 두 아이의 평범한 하루를 통해 또래 아이가 자기 일상을 책 속에서 만나는 인기 생활 그림책 시리즈예요.",
  "readAloud": "\"너도 이런 적 있어?\" 하고 아이의 비슷한 경험을 물어보세요.",
  "cover": {
   "emoji": "🧒",
   "palette": [
    "#7fb069",
    "#f6c453"
   ]
  },
  "source": "curated",
  "quality": 0.7,
  "off": true
 },
 {
  "id": "kr-yuchiwon-ganeun-gil",
  "lang": "ko",
  "title": "치과의사 드소토 선생님",
  "titleRoman": "Doctor De Soto (KR ed.)",
  "author": "윌리엄 스타이그",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "일상",
   "감정"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "topics": [
   "치과"
  ],
  "blurb": "생쥐 치과의사가 자기를 잡아먹으려는 여우를 꾀로 따돌리는 통쾌하고 영리한 이야기예요.",
  "readAloud": "여우의 음흉한 속셈과 드소토 부부의 작전을 목소리로 대비시켜 보세요.",
  "cover": {
   "emoji": "🦷",
   "palette": [
    "#d98a2b",
    "#cfe0ec"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-nuneun-jakjiman",
  "lang": "ko",
  "title": "프레드릭",
  "titleRoman": "Frederick (KR ed.)",
  "author": "레오 리오니",
  "publisher": "시공주니어",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "자연",
   "친구"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "겨울을 위해 햇살과 색깔과 이야기를 모은 들쥐 프레드릭이 예술의 가치를 잔잔하게 일깨워 줘요.",
  "readAloud": "프레드릭이 모은 햇살을 떠올리는 장면에서 잠시 눈을 감고 상상해 보세요.",
  "cover": {
   "emoji": "🐭",
   "palette": [
    "#9b8cb0",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-saekkkal-bipa",
  "lang": "ko",
  "title": "무지개 물고기",
  "titleRoman": "The Rainbow Fish (KR ed.)",
  "author": "마르쿠스 피스터",
  "publisher": "시공주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "감정",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "반짝이는 비늘을 친구들과 나누며 진짜 행복을 배우는 무지개 물고기 이야기로, 나눔의 기쁨을 알려 줘요.",
  "readAloud": "반짝이 비늘을 손끝으로 만지며 \"하나 나눠 줄까?\" 흉내 내 보세요.",
  "cover": {
   "emoji": "🐠",
   "palette": [
    "#3aa0d6",
    "#c0a0e0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-uju-danyeo",
  "lang": "ko",
  "title": "우주 다녀오겠습니다",
  "author": "장선환",
  "publisher": "딸기책방",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "환상",
   "모험",
   "자연"
  ],
  "mood": [
   "모험",
   "학습"
  ],
  "blurb": "기주와 앵무새가 우주선을 타고 우주 정거장을 지나 태양과 행성들, 은하수까지 다녀와요. 태양계 순서를 이야기로 만날 수 있어요.",
  "readAloud": "행성이 나올 때마다 이름을 함께 불러 보고, 어디에 내리고 싶은지 물어보세요.",
  "cover": {
   "emoji": "🪐",
   "palette": [
    "#1a2a55",
    "#f2d94e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-baekman-mari",
  "lang": "ko",
  "title": "백만마리 고양이",
  "titleRoman": "Millions of Cats (KR ed.)",
  "author": "완다 가그",
  "publisher": "시공주니어",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "숫자/글자",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "topics": [
   "고양이"
  ],
  "blurb": "외롭던 할아버지가 고양이 한 마리를 구하러 갔다가 백만 마리를 데려와요. 결국 가장 볼품없던 아기 고양이 한 마리가 할머니, 할아버지의 가족이 돼요.",
  "readAloud": "\"백 마리, 천 마리, 백만 마리!\" 후렴을 점점 크게 외쳐 보세요.",
  "cover": {
   "emoji": "🐈",
   "palette": [
    "#5b5b5b",
    "#e8e0c8"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-juljuri-horangi",
  "lang": "ko",
  "title": "줄줄이 꿴 호랑이",
  "author": "권문희",
  "publisher": "사계절",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "환상",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "게으르기로 소문난 아이가 꾀를 내어 온 산의 호랑이를 하룻밤에 줄줄이 꿰어 잡는 우리 옛이야기예요. 과장된 그림이 시원하게 웃겨요.",
  "readAloud": "호랑이가 한 마리씩 엮일 때마다 \"또 한 마리!\" 하고 손가락으로 세어 보세요.",
  "cover": {
   "emoji": "🐯",
   "palette": [
    "#b5651d",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-naneun-gae",
  "lang": "ko",
  "title": "나는 개다",
  "author": "백희나",
  "publisher": "스토리보울",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "강아지 구슬이의 눈으로 바라본 집과 가족 이야기로, 백희나 특유의 입체 인형 그림이 반려견의 마음을 폭 감싸 줘요.",
  "readAloud": "구슬이가 가족을 바라보는 장면에서 \"강아지는 무슨 생각을 할까?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🐶",
   "palette": [
    "#e6a23c",
    "#cfe3f0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-jageun-jip",
  "lang": "ko",
  "title": "괴물들이 사는 나라",
  "titleRoman": "Where the Wild Things Are (KR ed.)",
  "author": "모리스 샌닥",
  "publisher": "시공주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "감정",
   "모험",
   "가족"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "topics": [
   "화",
   "무서운"
  ],
  "blurb": "화가 난 맥스가 괴물들의 나라로 떠났다 결국 따뜻한 저녁밥이 기다리는 집으로 돌아오는 마음의 모험이에요.",
  "readAloud": "\"괴물 소동을 시작하자!\" 장면에서 함께 발을 구르며 신나게 읽어 보세요.",
  "cover": {
   "emoji": "👹",
   "palette": [
    "#5a7d3c",
    "#e0c98a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-eojjeonji",
  "lang": "ko",
  "title": "치킨 마스크",
  "titleRoman": "(KR ed.)",
  "author": "우쓰기 미호",
  "publisher": "책읽는곰",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "친구",
   "일상",
   "유머"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "자기는 잘하는 게 없다고 생각하던 치킨 마스크가 친구들의 마스크를 하나씩 써 봐요. 그러다 자기만 잘할 수 있는 일이 있다는 걸 알게 돼요.",
  "readAloud": "\"너는 어떤 게 제일 멋져?\" 하고 아이의 장점을 함께 찾아보세요.",
  "cover": {
   "emoji": "🐔",
   "palette": [
    "#f4c430",
    "#e8595e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-batjul",
  "lang": "ko",
  "title": "달님 안녕",
  "titleRoman": "Good Night, Moon (Hayashi, KR ed.)",
  "author": "하야시 아키코",
  "publisher": "한림출판사",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "잠자리",
   "자연",
   "일상",
   "가족"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "구름에 가렸다 다시 나타나는 달님에게 인사하는 단순하고 포근한 잠자리 그림책의 대표작이에요.",
  "readAloud": "\"달님, 안녕\" 하고 창밖 달을 가리키며 마무리하면 잠들기 좋아요.",
  "cover": {
   "emoji": "🌝",
   "palette": [
    "#2b3a67",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-soksak",
  "lang": "ko",
  "title": "싹싹싹",
  "titleRoman": "(KR ed.)",
  "author": "하야시 아키코",
  "publisher": "한림출판사",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "음식",
   "동물"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "편식"
  ],
  "blurb": "아기와 동물 친구들이 수프를 먹다 흘리면 아기가 싹싹싹 닦아 줘요. 그럼 아기 얼굴은 누가 닦아 줄까요? 스스로 먹기 시작한 아기에게 잘 맞아요.",
  "readAloud": "\"싹싹싹\" 소리에 맞춰 아이 입가를 닦는 시늉을 해 보세요.",
  "cover": {
   "emoji": "🍚",
   "palette": [
    "#f0e3c2",
    "#e8a04b"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-momi-ggomjirak",
  "lang": "ko",
  "title": "악어도 깜짝, 치과 의사도 깜짝!",
  "titleRoman": "(KR ed.)",
  "author": "고미 타로",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "topics": [
   "치과"
  ],
  "blurb": "악어와 치과의사가 똑같은 대사를 주고받는 거울 구성으로, 양치와 치과의 두려움을 웃음으로 풀어 줘요.",
  "readAloud": "양쪽 페이지를 번갈아 읽으며 같은 말이 반복되는 재미를 느껴 보세요.",
  "cover": {
   "emoji": "🐊",
   "palette": [
    "#5a8f3c",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-amuto-mollae",
  "lang": "ko",
  "title": "사라, 버스를 타다",
  "titleRoman": "(KR ed.)",
  "author": "윌리엄 밀러",
  "publisher": "사계절",
  "ages": [
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "흑인은 버스 뒤쪽에만 앉아야 했던 시절, 사라가 어느 날 앞자리로 가요. 로사 파크스의 실제 이야기를 바탕으로 한 그림책이에요.",
  "readAloud": "\"왜 사라는 뒤에 앉아야 했을까?\" 하고 함께 생각해 보세요.",
  "cover": {
   "emoji": "🚌",
   "palette": [
    "#c98a3b",
    "#5b5b5b"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "kr-osori-kkotbat",
  "lang": "ko",
  "title": "오소리네 집 꽃밭",
  "author": "권정생",
  "publisher": "길벗어린이",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "감정",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "들꽃 가득한 오소리네 마당을 권정생 특유의 따뜻한 시선으로 그려, 우리 산과 들의 정겨운 아름다움을 일깨워 줘요.",
  "readAloud": "그림 속 들꽃 이름을 하나씩 짚으며 \"이 꽃 본 적 있어?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🦡",
   "palette": [
    "#8a6d3b",
    "#d9c5a0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-hungry-caterpillar",
  "lang": "en",
  "title": "The Very Hungry Caterpillar",
  "author": "Eric Carle",
  "publisher": "Philomel Books",
  "isbn": "9780399226908",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "음식",
   "자연",
   "숫자/글자"
  ],
  "mood": [
   "학습",
   "따뜻한"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "애벌레가 요일마다 과일을 먹어 치우며 나비가 되는 이야기로, 요일·숫자·색을 자연스럽게 익혀요.",
  "readAloud": "구멍 난 과일 페이지에 손가락을 넣어 \"쏙\" 하고 통과시켜 보세요.",
  "cover": {
   "emoji": "🐛",
   "palette": [
    "#5cb85c",
    "#e8595e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-brown-bear",
  "lang": "en",
  "title": "Brown Bear, Brown Bear, What Do You See?",
  "author": "Bill Martin Jr. & Eric Carle",
  "publisher": "Henry Holt",
  "isbn": "9780805047905",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "숫자/글자",
   "자연"
  ],
  "mood": [
   "학습",
   "잔잔한"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "반복되는 문장과 선명한 색의 동물들이 이어져 아기의 첫 영어 패턴 읽기에 더없이 좋아요.",
  "readAloud": "\"What do you see?\"를 부모가 묻고 아이가 다음 동물을 맞히게 해 보세요.",
  "cover": {
   "emoji": "🐻",
   "palette": [
    "#8a5a2b",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-goodnight-moon",
  "lang": "en",
  "title": "Goodnight Moon",
  "author": "Margaret Wise Brown",
  "publisher": "HarperCollins",
  "isbn": "9780060275044",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "잠자리",
   "일상",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "방 안 물건 하나하나에 잘 자라 인사하는 잔잔한 운율이 아기를 스르르 잠들게 하는 잠자리 고전이에요.",
  "readAloud": "목소리를 점점 작게 낮춰 마지막엔 속삭이듯 \"goodnight\"으로 마무리해요.",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#2b6b4f",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-gruffalo",
  "lang": "en",
  "title": "The Gruffalo",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Macmillan",
  "isbn": "9780333710937",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "모험",
   "유머"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "topics": [
   "무서운"
  ],
  "blurb": "꾀 많은 생쥐가 무서운 괴물 그루팔로를 상상으로 만들어 위기를 넘기는, 운율이 살아 있는 모험담이에요.",
  "readAloud": "라임이 많으니 끝 단어를 아이가 따라 말하도록 잠깐 멈춰 주세요.",
  "cover": {
   "emoji": "👹",
   "palette": [
    "#7a5230",
    "#a8c66c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-room-on-broom",
  "lang": "en",
  "title": "Room on the Broom",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Macmillan",
  "isbn": "9780333903384",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "동물",
   "모험",
   "친구"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "blurb": "마녀의 빗자루에 동물 친구들이 하나둘 올라타며 협동의 힘을 보여 주는 신나는 운율 그림책이에요.",
  "readAloud": "빗자루가 점점 무거워지는 만큼 목소리에 힘을 실어 읽어 보세요.",
  "cover": {
   "emoji": "🧹",
   "palette": [
    "#5b3b8a",
    "#e8a04b"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-stick-man",
  "lang": "en",
  "title": "Stick Man",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Alison Green Books",
  "isbn": "9781407106175",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "모험",
   "자연"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "topics": [
   "눈",
   "크리스마스"
  ],
  "blurb": "집으로 돌아가려는 막대기 아빠의 모험을 통해 가족의 소중함을 운율 가득한 이야기로 전해요.",
  "readAloud": "막대 인간이 이리저리 휩쓸리는 장면에서 책을 함께 흔들어 보세요.",
  "cover": {
   "emoji": "🪵",
   "palette": [
    "#8a5a2b",
    "#a8c66c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-snail-whale",
  "lang": "en",
  "title": "The Snail and the Whale",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Macmillan",
  "isbn": "9780333982235",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "모험",
   "친구"
  ],
  "mood": [
   "모험",
   "잔잔한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "작은 달팽이가 거대한 고래 등에 올라 온 세상을 누비는 여행으로, 작아도 큰일을 해낼 수 있음을 보여 줘요.",
  "readAloud": "바다와 빙산, 화산 장면마다 손으로 풍경을 크게 그려 보여 주세요.",
  "cover": {
   "emoji": "🐌",
   "palette": [
    "#3a7ca5",
    "#d9c5a0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-wild-things",
  "lang": "en",
  "title": "Where the Wild Things Are",
  "author": "Maurice Sendak",
  "publisher": "Harper & Row",
  "isbn": "9780060254926",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "감정",
   "모험",
   "가족"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "topics": [
   "화",
   "무서운"
  ],
  "blurb": "화가 난 맥스가 괴물 나라의 왕이 되었다 따뜻한 집으로 돌아오는, 아이의 감정을 끌어안는 명작이에요.",
  "readAloud": "\"Let the wild rumpus start!\" 장면에서 함께 쿵쿵 발을 굴러요.",
  "cover": {
   "emoji": "🐉",
   "palette": [
    "#5a7d3c",
    "#e0c98a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-bear-hunt",
  "lang": "en",
  "title": "We're Going on a Bear Hunt",
  "author": "Michael Rosen & Helen Oxenbury",
  "publisher": "Walker Books",
  "isbn": "9780744523232",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "가족",
   "자연",
   "동물"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "풀밭과 강, 진흙을 헤치며 곰을 찾아 떠나는 가족의 여정이 온몸으로 따라 하기 좋은 리듬으로 펼쳐져요.",
  "readAloud": "\"Swishy swashy!\" 같은 의성어를 손동작과 함께 크게 따라 해 보세요.",
  "cover": {
   "emoji": "🐻",
   "palette": [
    "#3a7ca5",
    "#a8c66c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-dear-zoo",
  "lang": "en",
  "title": "Dear Zoo",
  "author": "Rod Campbell",
  "publisher": "Macmillan",
  "isbn": "9780330516891",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "유머",
   "일상"
  ],
  "mood": [
   "학습",
   "웃긴"
  ],
  "blurb": "동물원에 애완동물을 보내 달라 편지를 보내자 도착하는 동물들을 플랩 아래 숨겨 둔 인기 보드북이에요.",
  "readAloud": "플랩을 열기 전에 \"무슨 동물일까?\" 하고 아이가 맞히게 해 보세요.",
  "cover": {
   "emoji": "🦒",
   "palette": [
    "#e8a04b",
    "#5cb85c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-tiger-tea",
  "lang": "en",
  "title": "The Tiger Who Came to Tea",
  "author": "Judith Kerr",
  "publisher": "HarperCollins",
  "isbn": "9780007215997",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "음식",
   "가족",
   "환상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "느닷없이 찾아와 집 안 음식을 모두 먹어 치우는 호랑이의 황당하고 다정한 방문기를 그렸어요.",
  "readAloud": "호랑이가 음식을 먹을 때마다 \"또 먹어?\" 하고 놀라는 연기를 해 보세요.",
  "cover": {
   "emoji": "🐅",
   "palette": [
    "#e8893c",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-guess-love",
  "lang": "en",
  "title": "Guess How Much I Love You",
  "author": "Sam McBratney & Anita Jeram",
  "publisher": "Walker Books",
  "isbn": "9780763642648",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "동물",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "아기 토끼와 큰 토끼가 사랑의 크기를 겨루는 다정한 잠자리 이야기로, 마음을 표현하는 말을 배워요.",
  "readAloud": "팔을 활짝 벌리며 \"이만큼 사랑해\"를 아이와 함께 흉내 내 보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#7fb069",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-press-here",
  "lang": "en",
  "title": "Press Here",
  "author": "Hervé Tullet",
  "publisher": "Chronicle Books",
  "isbn": "9780811879545",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "그림그리기",
   "숫자/글자",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "점을 누르고 흔들고 부는 대로 다음 장에서 변하는 마법 같은 상호작용으로 아이가 책과 직접 놀아요.",
  "readAloud": "지시대로 점을 누르고 책을 흔든 뒤 \"우와, 진짜 변했네!\" 하고 함께 놀라요.",
  "cover": {
   "emoji": "🔴",
   "palette": [
    "#e8595e",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-pigeon-bus",
  "lang": "en",
  "title": "Don't Let the Pigeon Drive the Bus!",
  "author": "Mo Willems",
  "publisher": "Hyperion Books",
  "isbn": "9780786819881",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "감정",
   "탈것",
   "일상"
  ],
  "mood": [
   "웃긴"
  ],
  "blurb": "버스를 몰고 싶어 온갖 떼를 쓰는 비둘기에게 아이가 \"안 돼!\"라고 답하며 깔깔 웃게 되는 책이에요.",
  "readAloud": "비둘기가 조를 때마다 아이가 \"No!\"라고 크게 외치게 해 보세요.",
  "cover": {
   "emoji": "🐦",
   "palette": [
    "#3aa0d6",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-each-peach",
  "lang": "en",
  "title": "Each Peach Pear Plum",
  "author": "Janet & Allan Ahlberg",
  "publisher": "Viking Kestrel",
  "isbn": "9780670882786",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "숫자/글자",
   "유머",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "그림 속에 숨은 동화 속 인물을 찾아내는 \"I spy\" 운율 책으로, 관찰력과 영어 라임을 동시에 길러요.",
  "readAloud": "\"I spy…\" 다음에 멈춰 아이가 그림 속 인물을 직접 찾게 해 보세요.",
  "cover": {
   "emoji": "🍑",
   "palette": [
    "#e8893c",
    "#a8c66c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-very-busy-spider",
  "lang": "en",
  "title": "The Very Busy Spider",
  "author": "Eric Carle",
  "publisher": "Philomel Books",
  "isbn": "9780399229190",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "자연",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "거미가 묵묵히 거미줄을 완성하는 동안 동물들이 말을 거는 반복 구조로, 집중과 끈기를 보여 줘요.",
  "readAloud": "거미줄을 손끝으로 따라 그리며 \"점점 커지네\" 하고 짚어 주세요.",
  "cover": {
   "emoji": "🕷️",
   "palette": [
    "#5b5b5b",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-elmer",
  "lang": "en",
  "title": "Elmer",
  "author": "David McKee",
  "publisher": "Andersen Press",
  "isbn": "9780688091712",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "유머",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "알록달록 무늬의 코끼리 엘머가 남과 다른 자신을 받아들이는 이야기로, 다름의 아름다움을 알려 줘요.",
  "readAloud": "엘머의 색색 무늬를 손가락으로 짚으며 색 이름을 영어로 함께 말해 보세요.",
  "cover": {
   "emoji": "🐘",
   "palette": [
    "#e8595e",
    "#5cb85c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-handa-surprise",
  "lang": "en",
  "title": "Handa's Surprise",
  "author": "Eileen Browne",
  "publisher": "Walker Books",
  "isbn": "9780744536348",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "음식",
   "자연",
   "유머"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "친구에게 과일을 가져가는 동안 동물들이 하나씩 가져가는 줄도 모르는 한다의 이야기가 깜짝 반전을 줘요.",
  "readAloud": "한다 뒤에서 동물이 과일을 가져갈 때 아이만 보이는 비밀을 함께 속닥여요.",
  "cover": {
   "emoji": "🍌",
   "palette": [
    "#e8a04b",
    "#5cb85c"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-very-lonely-firefly",
  "lang": "en",
  "title": "The Very Lonely Firefly",
  "author": "Eric Carle",
  "publisher": "Philomel Books",
  "isbn": "9780399234279",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "감정",
   "친구"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "친구를 찾아 밤하늘을 헤매는 반딧불이 이야기로, 마지막에 반짝이는 페이지가 감탄을 자아내요.",
  "readAloud": "어두운 방에서 마지막 반짝이는 장면을 펼치면 효과가 배가돼요.",
  "cover": {
   "emoji": "✨",
   "palette": [
    "#2b3a67",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-mr-gumpy",
  "lang": "en",
  "title": "Mr Gumpy's Outing",
  "author": "John Burningham",
  "publisher": "Jonathan Cape",
  "isbn": "9780099408796",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "탈것",
   "자연",
   "유머"
  ],
  "mood": [
   "잔잔한",
   "웃긴"
  ],
  "blurb": "검피 아저씨의 작은 배에 동물들이 차례로 올라타다 결국 뒤집히는 유쾌한 강 나들이 이야기예요.",
  "readAloud": "배에 동물이 탈 때마다 약속을 거는 부분을 아이와 번갈아 읽어 보세요.",
  "cover": {
   "emoji": "⛵",
   "palette": [
    "#3a7ca5",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-rainbow-fish",
  "lang": "en",
  "title": "The Rainbow Fish",
  "author": "Marcus Pfister",
  "publisher": "NorthSouth Books",
  "isbn": "9781558580091",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "감정",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "반짝 비늘을 나눠 주며 진짜 행복을 찾는 무지개 물고기로, 나눔의 가치를 반짝이는 그림으로 전해요.",
  "readAloud": "반짝이는 비늘 페이지를 빛에 비춰 보며 \"예쁘다\" 함께 감탄해 보세요.",
  "cover": {
   "emoji": "🐠",
   "palette": [
    "#3aa0d6",
    "#c0a0e0"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-gruffalos-child",
  "lang": "en",
  "title": "The Gruffalo's Child",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Macmillan",
  "isbn": "9781405020459",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "모험",
   "가족"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "겁 없는 그루팔로의 아이가 무서운 생쥐를 찾아 눈 덮인 숲을 헤매는 속편으로, 운율의 재미가 이어져요.",
  "readAloud": "눈밭을 헤치는 장면에서 발소리 \"crunch crunch\"를 함께 내 보세요.",
  "cover": {
   "emoji": "🌲",
   "palette": [
    "#3b5a3b",
    "#e0c98a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-tooth-fairy",
  "lang": "en",
  "title": "Owl Babies",
  "author": "Martin Waddell & Patrick Benson",
  "publisher": "Walker Books",
  "isbn": "9780744531671",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "감정",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "걱정"
  ],
  "blurb": "엄마를 기다리는 아기 올빼미 삼 남매의 불안과 안도를 통해 분리불안을 다정하게 어루만져요.",
  "readAloud": "막내 빌이 \"I want my mummy!\"를 외칠 때 살짝 떨리는 목소리로 읽어 보세요.",
  "cover": {
   "emoji": "🦉",
   "palette": [
    "#3b3b3b",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-tiddler",
  "lang": "en",
  "title": "Tiddler",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Alison Green Books",
  "isbn": "9781407170756",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "자연",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "허풍쟁이 작은 물고기 티들러의 이야기 솜씨가 진짜 위기에서 친구들을 구하는 바닷속 모험담이에요.",
  "readAloud": "티들러의 과장된 변명을 점점 더 능청스러운 목소리로 읽어 보세요.",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#3a7ca5",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-knuffle-bunny",
  "lang": "en",
  "title": "Knuffle Bunny",
  "author": "Mo Willems",
  "publisher": "Hyperion Books",
  "isbn": "9780786818709",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "빨래방에 토끼 인형을 두고 온 트릭시가 말로 못 하는 답답함을 온몸으로 표현하는 사랑스러운 이야기예요.",
  "readAloud": "트릭시가 떼쓰는 \"Aggle flaggle klabble!\"을 신나게 흉내 내 보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#6b8e9e",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-lost-found",
  "lang": "en",
  "title": "Lost and Found",
  "author": "Oliver Jeffers",
  "publisher": "HarperCollins",
  "isbn": "9780007150366",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "감정",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "길 잃은 펭귄을 남극까지 데려다주려는 소년의 여정을 통해 진짜 외로움과 우정의 의미를 잔잔히 그려요.",
  "readAloud": "노 젓는 장면에서 \"slosh slosh\" 파도 소리를 함께 내 보세요.",
  "cover": {
   "emoji": "🐧",
   "palette": [
    "#3a7ca5",
    "#f0e3c2"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-how-catch-star",
  "lang": "en",
  "title": "How to Catch a Star",
  "author": "Oliver Jeffers",
  "publisher": "HarperCollins",
  "isbn": "9780007150342",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "자연",
   "감정",
   "환상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "별을 갖고 싶은 아이가 온갖 방법을 궁리하는 이야기로, 꿈과 끈기를 따뜻한 그림으로 담았어요.",
  "readAloud": "밤하늘을 올려다보는 마음으로 천천히 읽어 잔잔함을 살려 주세요.",
  "cover": {
   "emoji": "⭐",
   "palette": [
    "#2b3a67",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-incredible-book-eating",
  "lang": "en",
  "title": "The Incredible Book Eating Boy",
  "author": "Oliver Jeffers",
  "publisher": "HarperCollins",
  "isbn": "9780399247491",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "숫자/글자",
   "환상",
   "일상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "책을 먹어 똑똑해지려던 소년이 결국 책 읽는 즐거움을 발견하는, 책 사랑을 일깨우는 유쾌한 이야기예요.",
  "readAloud": "\"책을 먹으면 어떨까?\" 하고 엉뚱한 상상을 아이와 함께 펼쳐 보세요.",
  "cover": {
   "emoji": "📚",
   "palette": [
    "#b5651d",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-pout-pout-fish",
  "lang": "en",
  "title": "The Pout-Pout Fish",
  "author": "Deborah Diesen & Dan Hanna",
  "publisher": "Farrar Straus Giroux",
  "isbn": "9780374360979",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "자연",
   "유머"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "늘 시무룩한 물고기가 웃음을 되찾는 이야기로, 운율을 따라 읽으며 감정을 표현하는 법을 배워요.",
  "readAloud": "\"blub blub blub\" 후렴을 아이와 입을 쭉 내밀고 함께 외쳐 보세요.",
  "cover": {
   "emoji": "🐡",
   "palette": [
    "#3a7ca5",
    "#e8a04b"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-dont-feed-the-bear",
  "lang": "en",
  "title": "We Don't Eat Our Classmates",
  "author": "Ryan T. Higgins",
  "publisher": "Disney-Hyperion",
  "isbn": "9781368003551",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "친구",
   "감정",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "등원"
  ],
  "blurb": "반 친구를 먹고 싶은 공룡 페넬로페가 우정을 배우는 이야기로, 학교 적응과 공감을 웃음으로 풀어 줘요.",
  "readAloud": "페넬로페가 친구를 덥석 무는 장면에서 \"안 돼!\" 하고 같이 말려 보세요.",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#5cb85c",
    "#e8595e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-not-a-box",
  "lang": "en",
  "title": "Not a Box",
  "author": "Antoinette Portis",
  "publisher": "HarperCollins",
  "isbn": "9780061123221",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "그림그리기",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "그냥 상자가 아니라 자동차도 로켓도 되는 토끼의 상상력을 통해 아이의 창의력을 톡톡 건드려요.",
  "readAloud": "\"이 상자는 뭐가 될 수 있을까?\" 하고 집 안 상자로 직접 놀아 보세요.",
  "cover": {
   "emoji": "📦",
   "palette": [
    "#c98a3b",
    "#e8595e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-giraffes-cant-dance",
  "lang": "en",
  "title": "Giraffes Can't Dance",
  "author": "Giles Andreae & Guy Parker-Rees",
  "publisher": "Orchard Books",
  "isbn": "9781841215655",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "친구",
   "유머"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "춤 못 추는 기린 제럴드가 자기만의 음악을 찾아 멋지게 춤추는 이야기로, 자신감을 북돋아 줘요.",
  "readAloud": "마지막 제럴드가 춤추는 장면에서 아이와 함께 일어나 춤춰 보세요.",
  "cover": {
   "emoji": "🦒",
   "palette": [
    "#e8a04b",
    "#7fb069"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-tree-house",
  "lang": "en",
  "title": "The Day the Crayons Quit",
  "author": "Drew Daywalt & Oliver Jeffers",
  "publisher": "Philomel Books",
  "isbn": "9780399255373",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "그림그리기",
   "감정",
   "유머",
   "숫자/글자"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "파업을 선언한 크레용들의 편지로 이야기가 펼쳐져, 색과 감정 표현을 유쾌하게 배우게 해요.",
  "readAloud": "크레용마다 다른 성격이 드러나도록 색깔별로 목소리를 바꿔 읽어 보세요.",
  "cover": {
   "emoji": "🖍️",
   "palette": [
    "#e8595e",
    "#3aa0d6"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-tiny-seed",
  "lang": "en",
  "title": "The Tiny Seed",
  "author": "Eric Carle",
  "publisher": "Simon & Schuster",
  "isbn": "9780689842443",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "감정",
   "숫자/글자"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "작은 씨앗 하나가 사계절을 거쳐 큰 꽃으로 자라는 과정을 통해 생명의 순환을 아름답게 보여 줘요.",
  "readAloud": "씨앗이 바람에 날리는 장면에서 후 불며 함께 날려 보세요.",
  "cover": {
   "emoji": "🌱",
   "palette": [
    "#6aa84f",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-monkey-puzzle",
  "lang": "en",
  "title": "Monkey Puzzle",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Macmillan",
  "isbn": "9780333720011",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "모험",
   "유머"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "blurb": "엄마를 잃어버린 아기 원숭이가 나비와 함께 엄마를 찾아 나서는 운율 가득한 정글 모험이에요.",
  "readAloud": "나비가 엉뚱한 동물을 데려올 때마다 \"이게 엄마야?\" 하고 함께 웃어요.",
  "cover": {
   "emoji": "🐒",
   "palette": [
    "#5a8f3c",
    "#e8a04b"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-zog",
  "lang": "en",
  "title": "Zog",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "Alison Green Books",
  "isbn": "9781407170763",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "친구",
   "유머"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "blurb": "용 학교에서 늘 실수투성이인 조그가 친절한 공주를 만나 자기 길을 찾는 운율 가득한 모험담이에요.",
  "readAloud": "조그가 다치는 장면마다 \"아야!\" 하고 함께 안타까워해 주세요.",
  "cover": {
   "emoji": "🐲",
   "palette": [
    "#5cb85c",
    "#e8a04b"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-naughty-bus",
  "lang": "en",
  "title": "Naughty Bus",
  "author": "Jan Oke & Jerry Oke",
  "publisher": "Little Knowall",
  "isbn": "9780954792114",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "자동차",
   "유머",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "장난감 빨간 버스가 집 안 곳곳을 누비며 사고를 치는 이야기로, 탈것 좋아하는 아이가 푹 빠져요.",
  "readAloud": "버스가 \"붕\" 달리고 \"첨벙\" 빠지는 효과음을 신나게 넣어 읽어 보세요.",
  "cover": {
   "emoji": "🚌",
   "palette": [
    "#e8595e",
    "#f4d35e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-dinosaurs-love",
  "lang": "en",
  "title": "Dinosaurs Love Underpants",
  "author": "Claire Freedman & Ben Cort",
  "publisher": "Simon & Schuster",
  "isbn": "9781847382108",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "공룡이 멸종한 진짜 이유가 팬티 쟁탈전이라는 엉뚱한 상상으로 아이들을 자지러지게 웃겨요.",
  "readAloud": "\"underpants!\"가 나올 때마다 아이가 큰 소리로 외치게 해 보세요.",
  "cover": {
   "emoji": "🦖",
   "palette": [
    "#5cb85c",
    "#3aa0d6"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-hairy-maclary",
  "lang": "en",
  "title": "Hairy Maclary from Donaldson's Dairy",
  "author": "Lynley Dodd",
  "publisher": "Mallinson Rendel",
  "isbn": "9780918831255",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "자연",
   "일상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "동네 개들을 이끌고 거리를 누비던 헤어리 매클레리가 고양이 한 마리에 혼비백산하는 운율 코미디예요.",
  "readAloud": "개 이름이 줄줄이 이어지는 후렴을 리듬을 타며 빠르게 읽어 보세요.",
  "cover": {
   "emoji": "🐕",
   "palette": [
    "#5b5b5b",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-aliens-underpants",
  "lang": "en",
  "title": "Aliens Love Underpants",
  "author": "Claire Freedman & Ben Cort",
  "publisher": "Simon & Schuster",
  "isbn": "9781416917045",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "유머",
   "환상",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "팬티를 모으러 지구에 오는 외계인들의 엉뚱한 이야기로, 우주와 웃음을 동시에 좋아하는 아이에게 딱이에요.",
  "readAloud": "외계인 우주선이 착륙하는 장면을 \"삐용삐용\" 효과음으로 살려 보세요.",
  "cover": {
   "emoji": "👽",
   "palette": [
    "#7fb069",
    "#a0d8ef"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-rosie-walk",
  "lang": "en",
  "title": "Rosie's Walk",
  "author": "Pat Hutchins",
  "publisher": "Macmillan",
  "isbn": "9780020437505",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "자연",
   "일상"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "암탉 로지가 산책하는 동안 뒤에서 쫓던 여우가 줄줄이 사고를 당하는, 글과 그림의 반전이 재미있는 책이에요.",
  "readAloud": "글에 없는 여우의 수난을 그림에서 찾아 \"어, 여우 봐!\" 하고 짚어 주세요.",
  "cover": {
   "emoji": "🐔",
   "palette": [
    "#e8a04b",
    "#7fb069"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-snowman",
  "lang": "en",
  "title": "The Snowman",
  "author": "Raymond Briggs",
  "publisher": "Hamish Hamilton",
  "isbn": "9780593118610",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "자연",
   "모험",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "눈사람과 하늘을 나는 소년의 환상적인 밤을 글 없이 그림만으로 그린, 겨울의 고전이에요.",
  "readAloud": "글이 없으니 그림을 보며 둘이서 이야기를 만들어 읽어 보세요.",
  "cover": {
   "emoji": "⛄",
   "palette": [
    "#3a5a8a",
    "#eef3f6"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-very-quiet-cricket",
  "lang": "en",
  "title": "The Very Quiet Cricket",
  "author": "Eric Carle",
  "publisher": "Philomel Books",
  "isbn": "9780399226847",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "소리를 내지 못하던 귀뚜라미가 마침내 노래하게 되는 이야기로, 마지막 페이지의 실제 소리가 깜짝 선물이에요.",
  "readAloud": "여러 곤충의 울음소리를 입으로 흉내 내며 등장시켜 보세요.",
  "cover": {
   "emoji": "🦗",
   "palette": [
    "#5a8f3c",
    "#e8c07a"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-windy-day",
  "lang": "en",
  "title": "Oi Frog!",
  "author": "Kes Gray & Jim Field",
  "publisher": "Hodder Children's Books",
  "isbn": "9781444910865",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "숫자/글자"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "어떤 동물이 어디에 앉아야 하는지 라임으로 정해 주는 고양이와 개구리의 말장난이 아이의 영어 라임 감각을 키워요.",
  "readAloud": "라임 단어 앞에서 멈춰 아이가 어울리는 단어를 맞히게 해 보세요.",
  "cover": {
   "emoji": "🐸",
   "palette": [
    "#5cb85c",
    "#e8595e"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "ko-또야-너구리가-기운-바지를-입었어요-c76e",
  "lang": "ko",
  "title": "또야 너구리가 기운 바지를 입었어요",
  "author": "권정생",
  "publisher": "우리교육",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "동물",
   "가족",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "기운 바지가 싫다는 또야 이야기를 비롯해 짧은 동화 여섯 편이 들어 있어요. 작고 낡은 것도 소중히 여기는 마음을 배워요.",
  "readAloud": "하루에 한 편씩 읽고, 우리 집에서 고쳐 쓰는 물건을 함께 찾아보세요.",
  "cover": {
   "emoji": "🦝",
   "palette": [
    "#A0522D",
    "#F5DEB3"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-황소-아저씨-747f",
  "lang": "ko",
  "title": "황소 아저씨",
  "author": "권정생",
  "publisher": "길벗어린이",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "음식",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "추운 밤, 외양간에 먹이를 구하러 온 생쥐에게 황소 아저씨가 자기 구유의 먹이를 나눠 줘요. 생쥐 남매들과 황소가 한 식구처럼 따뜻한 겨울을 보내요.",
  "readAloud": "황소 아저씨는 낮고 느린 목소리로, 생쥐는 작은 목소리로 읽어 보세요.",
  "cover": {
   "emoji": "🐂",
   "palette": [
    "#8B4513",
    "#F5F0E8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-엄마-까투리-8d21",
  "lang": "ko",
  "title": "엄마 까투리",
  "author": "권정생",
  "publisher": "낮은산",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "동물",
   "자연",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "이별"
  ],
  "blurb": "산불이 나자 엄마 까투리가 아홉 마리 새끼를 날개 아래 꼭 품어 지켜 내요. 슬프지만 엄마의 사랑이 오래 남는 이야기예요.",
  "readAloud": "엄마의 죽음이 나오니 먼저 읽어 보고, 아이와 천천히 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🐦",
   "palette": [
    "#4a7c3f",
    "#d4a853"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-길-아저씨-손-아저씨-39c3",
  "lang": "ko",
  "title": "길 아저씨 손 아저씨",
  "author": "권정생",
  "publisher": "국민서관",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "다리가 불편한 아저씨와 앞을 못 보는 아저씨가 서로의 다리와 눈이 되어 함께 살아가는 옛이야기예요. 돕는다는 게 무엇인지 따뜻하게 보여 줘요.",
  "readAloud": "다 읽고 \"우리는 서로 무엇을 도와줄 수 있을까?\" 하고 이야기해 보세요.",
  "cover": {
   "emoji": "🤝",
   "palette": [
    "#D4E8C2",
    "#F5A623"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-곰이와-오푼돌이-아저씨-27e1",
  "lang": "ko",
  "title": "곰이와 오푼돌이 아저씨",
  "author": "권정생",
  "publisher": "보리",
  "ages": [
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "친구"
  ],
  "mood": [
   "잔잔한"
  ],
  "blurb": "한국 전쟁 때 목숨을 잃은 아이 곰이와 북한군 병사 오푼돌이 아저씨가 달밤에 만나 이야기를 나눠요. 전쟁이 왜 있어서는 안 되는지 생각하게 하는 책이에요.",
  "readAloud": "무거운 이야기예요. 어른이 먼저 읽고, 아이가 묻는 말에 천천히 답해 주세요.",
  "cover": {
   "emoji": "🐻",
   "palette": [
    "#7BAF7B",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-동물원-4222",
  "lang": "ko",
  "title": "동물원",
  "author": "이수지",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "일상",
   "환상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "가족과 간 동물원은 회색빛인데, 공작새를 따라간 아이 앞에는 알록달록한 세상이 펼쳐져요. 현실과 상상이 번갈아 나오는 이수지의 그림책이에요.",
  "readAloud": "페이지를 넘기며 \"여기서 뭐가 보여?\" 하고 아이가 직접 그림 속 동물과 인물을 찾아 이야기하게 해 보세요.",
  "cover": {
   "emoji": "🦁",
   "palette": [
    "#4A7C59",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-거울속으로-cef0",
  "lang": "ko",
  "title": "거울속으로",
  "author": "이수지",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "거울 앞에 선 여자아이가 거울 속 아이와 함께 춤추고 놀다가 토라지고 헤어져요. 글 없이 책의 양쪽 면을 거울처럼 쓰는 그림책이에요.",
  "readAloud": "책을 펼쳐 거울 면이 만나는 부분을 손가락으로 짚어가며 \"이쪽이랑 저쪽이 어떻게 다를까?\" 하고 함께 찾아보세요.",
  "cover": {
   "emoji": "🪞",
   "palette": [
    "#C8D8E8",
    "#F5ECD7"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-여름이-온다-e412",
  "lang": "ko",
  "title": "여름이 온다",
  "author": "이수지",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "일상",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "물풍선과 물줄기, 소나기로 가득한 여름날을 비발디의 「사계」 ‘여름’과 함께 그렸어요. 음악을 들으며 보면 그림이 더 신나게 움직여요.",
  "readAloud": "비발디 「사계」의 ‘여름’을 틀어 놓고 그림을 천천히 넘겨 보세요.",
  "cover": {
   "emoji": "☀️",
   "palette": [
    "#4FC3F7",
    "#FFF176"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "ko-메리-0919",
  "lang": "ko",
  "title": "메리",
  "author": "안녕달",
  "publisher": "사계절",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "할머니네 강아지 메리와, 하나씩 다른 집으로 떠나는 새끼들의 이야기예요. 떠나보내는 마음과 시골집의 정이 담담하게 담겨 있어요.",
  "readAloud": "새끼 강아지가 떠날 때마다 메리의 표정을 함께 살펴보세요.",
  "cover": {
   "emoji": "🐕",
   "palette": [
    "#D6C4A1",
    "#7A9E87"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-세상에서-제일-힘센-수탉-3db9",
  "lang": "ko",
  "title": "세상에서 제일 힘센 수탉",
  "author": "이호백",
  "publisher": "재미마주",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "동네에서 가장 힘셌던 수탉이 나이가 들어 풀이 죽어요. 그때 아내가 튼튼하게 자란 자식과 손주들을 보여 주며 용기를 줘요.",
  "readAloud": "다 읽고 할아버지, 할머니의 젊은 시절 이야기를 들려주세요.",
  "cover": {
   "emoji": "🐓",
   "palette": [
    "#E83B1E",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-비무장지대에-봄이-오면-d010",
  "lang": "ko",
  "title": "비무장지대에 봄이 오면",
  "author": "이억배",
  "publisher": "사계절",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "동물",
   "가족",
   "모험"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "북쪽 고향에 갈 수 없는 할아버지가 철마다 손자와 전망대에 올라 비무장지대를 바라봐요. 그 땅에 사는 동물들과 할아버지의 마음이 함께 그려져요.",
  "readAloud": "봄·여름·가을·겨울 계절이 바뀌는 장면마다 잠시 멈추고, 아이에게 \"어떤 동물이 보여?\" 하고 그림 속 생명들을 함께 찾아보세요.",
  "cover": {
   "emoji": "🌿",
   "palette": [
    "#6BAF72",
    "#C9E0A3"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-내-짝궁-최영대-d315",
  "lang": "ko",
  "title": "내 짝꿍 최영대",
  "author": "채인선",
  "publisher": "재미마주",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "친구",
   "감정",
   "일상",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "엄마가 없어 옷차림이 지저분하고 말수도 적은 영대를 반 아이들이 따돌려요. 좀처럼 울지 않던 영대가 울음을 터뜨린 날, 아이들의 마음도 달라져요.",
  "readAloud": "읽다가 \"너라면 영대한테 어떻게 했을 것 같아?\" 하고 물어보며 아이의 마음을 열어 보세요.",
  "cover": {
   "emoji": "🤝",
   "palette": [
    "#F4C97A",
    "#7DAFCF"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-엄마가-화났다-4135",
  "lang": "ko",
  "title": "엄마가 화났다",
  "author": "최숙희",
  "publisher": "책읽는곰",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "화"
  ],
  "blurb": "장난을 치다 엄마에게 크게 혼난 산이가 어디론가 사라져요. 아이와 엄마가 부딪히고 화해하는 마음을 양쪽에서 들여다보는 그림책이에요.",
  "readAloud": "\"엄마가 화내면 어떤 기분이야?\" 하고 먼저 물어보고, 엄마 마음도 들려주세요.",
  "cover": {
   "emoji": "😤",
   "palette": [
    "#F4A261",
    "#264653"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "ko-너는-기적이야-b797",
  "lang": "ko",
  "title": "너는 기적이야",
  "author": "최숙희",
  "publisher": "책읽는곰",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "아이가 태어나고 자라는 순간마다 엄마가 느낀 기쁨과 고마움을 자연 풍경에 담아 들려줘요. 아이를 안고 읽어 주기 좋은 책이에요.",
  "readAloud": "아이의 이름을 넣어 \"○○야, 너는 기적이야\"라고 읽어 주면 감동이 두 배예요.",
  "cover": {
   "emoji": "🌟",
   "palette": [
    "#F9C6D0",
    "#FFF8E7"
   ]
  },
  "source": "curated",
  "quality": 0.91
 },
 {
  "id": "ko-지하-정원-6742",
  "lang": "ko",
  "title": "지하 정원",
  "author": "조선경",
  "publisher": "보림",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "일상",
   "탈것"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "지하철역을 청소하는 모스 아저씨가 터널 안 환기구 아래에 나무 한 그루를 심어요. 나무는 자라고 자라 땅 위로 올라와요.",
  "readAloud": "지하철을 탈 때 환기구를 보며 \"저 아래에도 정원이 있을까?\" 하고 이야기해 보세요.",
  "cover": {
   "emoji": "🌱",
   "palette": [
    "#4a7c59",
    "#d4b896"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-팥빙수의-전설-b16d",
  "lang": "ko",
  "title": "팥빙수의 전설",
  "author": "이지은",
  "publisher": "웅진주니어",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "환상",
   "동물",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "시장에 과일과 단팥죽을 팔러 가던 할머니 앞에 눈호랑이가 나타나 “맛있는 거 주면 안 잡아먹지!” 해요. 팥빙수가 어떻게 생겨났는지 들려주는 엉뚱한 이야기예요.",
  "readAloud": "\"맛있는 거 주면 안 잡아먹지!\"를 눈호랑이 목소리로 함께 외쳐 보세요.",
  "cover": {
   "emoji": "🍧",
   "palette": [
    "#E8524A",
    "#AEE0F5"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-지하철을-타고서-7237",
  "lang": "ko",
  "title": "지하철을 타고서",
  "author": "고대영",
  "publisher": "길벗어린이",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "일상",
   "가족",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "기차"
  ],
  "blurb": "지원이와 동생 병관이가 어른 없이 둘이서만 지하철을 타고 할머니 댁에 가요. 누나의 긴장과 동생의 천진함이 생생해요.",
  "readAloud": "지하철 노선도를 펴 놓고 우리 집에서 할머니 댁까지 손가락으로 따라가 보세요.",
  "cover": {
   "emoji": "🚇",
   "palette": [
    "#2563EB",
    "#F5F0E8"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "ko-개구리네-한솥밥-7e70",
  "lang": "ko",
  "title": "개구리네 한솥밥",
  "author": "백석",
  "publisher": "보림",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "음식",
   "가족",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "쌀을 얻으러 길을 나선 개구리가 어려운 친구들을 도와주고, 나중에는 그 친구들에게 도움을 받아요. 백석의 동화시라 소리 내어 읽으면 노래 같아요.",
  "readAloud": "되풀이되는 구절은 아이와 번갈아 읽으며 리듬을 살려 보세요.",
  "cover": {
   "emoji": "🐸",
   "palette": [
    "#6BAF6B",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-준치가시-56ac",
  "lang": "ko",
  "title": "준치가시",
  "author": "백석",
  "publisher": "창비",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "음식",
   "환상",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "가시가 없던 준치가 다른 물고기들에게 가시를 얻어 오는 이야기예요. 준치에 왜 가시가 많은지 백석의 시로 재미있게 들려줘요.",
  "readAloud": "짧게 끊어지는 시예요. 천천히 노래하듯 읽어 보세요.",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#5B8DB8",
    "#F4E4C1"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-꽃을-선물할게-72cd",
  "lang": "ko",
  "title": "꽃을 선물할게",
  "author": "강경수",
  "publisher": "창비",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "거미줄에 걸린 무당벌레가 지나가는 곰에게 살려 달라고 부탁해요. 곰은 어떤 선택을 할까요? 도움과 자연에 대해 생각하게 하는 이야기예요.",
  "readAloud": "\"네가 곰이라면 어떻게 할래?\" 하고 중간에 멈춰 물어보세요.",
  "cover": {
   "emoji": "🌸",
   "palette": [
    "#F9C6D0",
    "#A8D8A8"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "ko-눈물바다-64ea",
  "lang": "ko",
  "title": "눈물바다",
  "author": "서현",
  "publisher": "사계절",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "환상",
   "가족",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "화"
  ],
  "blurb": "시험도 망치고 짝꿍 때문에 혼나고 집에서는 엄마 아빠가 싸운 날, 아이가 흘린 눈물이 바다가 돼요. 실컷 울고 나면 후련해지는 마음을 보여 줘요.",
  "readAloud": "아이가 많이 울었던 날을 떠올리며 \"너도 이런 날 있었어?\" 하고 물어보세요.",
  "cover": {
   "emoji": "😭",
   "palette": [
    "#5B8FC9",
    "#F7E6C2"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-간질간질-a506",
  "lang": "ko",
  "title": "간질간질",
  "author": "서현",
  "publisher": "사계절",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "환상",
   "가족"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "머리가 간질간질해서 긁었더니 떨어진 머리카락이 ‘나’가 돼요! 똑같은 내가 점점 늘어나 함께 춤추는 신나는 그림책이에요.",
  "readAloud": "\"간질간질\" 할 때 아이 머리를 살살 긁어 주고 함께 춤춰 보세요.",
  "cover": {
   "emoji": "🪶",
   "palette": [
    "#F9E04B",
    "#A8D8A8"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "ko-왜-띄어-써야-돼-bcdb",
  "lang": "ko",
  "title": "왜 띄어 써야 돼?",
  "author": "박규빈",
  "publisher": "길벗어린이",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "띄어쓰기를 잘못해서 벌어지는 엉뚱한 일들을 그림으로 보여 줘요. 깔깔 웃다 보면 왜 띄어 써야 하는지 알게 돼요.",
  "readAloud": "한 문장씩 띄어쓰기 전·후를 번갈아 읽어 주면 아이가 뜻 차이를 직접 발견하며 깔깔 웃을 수 있어요!",
  "cover": {
   "emoji": "✏️",
   "palette": [
    "#F9E04B",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.72
 },
 {
  "id": "ko-감기-걸린-물고기-60df",
  "lang": "ko",
  "title": "감기 걸린 물고기",
  "author": "박정섭",
  "publisher": "사계절",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "친구",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "배고픈 아귀가 물고기 떼를 흩어 놓으려고 “빨간 물고기가 감기에 걸렸대!” 하고 소문을 퍼뜨려요. 거짓 소문이 어떻게 친구를 밀어내는지 보여 줘요.",
  "readAloud": "\"그거 진짜야?\" 하고 물고기처럼 수군거리며 읽고, 소문을 들으면 어떻게 할지 이야기해 보세요.",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#5BC8E8",
    "#F7A98B"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-꽁꽁꽁-4858",
  "lang": "ko",
  "title": "꽁꽁꽁",
  "author": "윤정주",
  "publisher": "책읽는곰",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "환상",
   "유머",
   "가족"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "아빠가 밤에 냉장고 문을 열어 두고 잠들었어요. 녹기 시작한 아이스크림을 구하려고 냉장고 속 음식들이 힘을 모아요.",
  "readAloud": "냉장고 문을 열어 보고 \"밤에는 누가 깨어 있을까?\" 하고 상상해 보세요.",
  "cover": {
   "emoji": "🥶",
   "palette": [
    "#A8D8EA",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "ko-우리-가족입니다-6cd4",
  "lang": "ko",
  "title": "우리 가족입니다",
  "author": "이혜란",
  "publisher": "보림",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "작은 식당을 하는 네 식구에게 치매에 걸린 할머니가 찾아와 함께 살게 돼요. 힘들어도 할머니를 업고 돌보는 아빠를 보며 아이는 가족을 다시 생각해요.",
  "readAloud": "할머니, 할아버지 이야기를 함께 나누며 읽어 보세요.",
  "cover": {
   "emoji": "👨‍👩‍👧‍👦",
   "palette": [
    "#F4A261",
    "#FDEBD0"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "ko-기차-9d5a",
  "lang": "ko",
  "title": "기차 ㄱㄴㄷ",
  "author": "박은영",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "탈것",
   "일상"
  ],
  "mood": [
   "학습",
   "따뜻한"
  ],
  "topics": [
   "기차"
  ],
  "blurb": "기다란 기차가 나무 옆을 지나 다리를 건너고 터널을 통과해요. 기차가 가는 길을 따라 ㄱ부터 ㅎ까지 차례로 만나요.",
  "readAloud": "기차 소리 \"칙칙폭폭\"을 함께 흉내 내며 각 자음 페이지의 낱말을 아이와 번갈아 읽어 보세요!",
  "cover": {
   "emoji": "🚂",
   "palette": [
    "#E8333A",
    "#F5E642"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-검피-아저씨의-뱃놀이-03da",
  "lang": "ko",
  "title": "검피 아저씨의 뱃놀이",
  "author": "존 버닝햄",
  "publisher": "시공주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "모험",
   "가족",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "아이들과 동물들이 하나둘 검피 아저씨 배에 올라타요. 약속을 잊고 장난치다 모두 물에 풍덩 빠지지만, 아저씨는 화내지 않고 차를 대접해요.",
  "readAloud": "동물들이 배에 탈 때마다 \"안 돼요!\" 하고 아이와 함께 외쳐 보고, 결말에서 검피 아저씨의 반응을 흉내 내며 읽어 주세요.",
  "cover": {
   "emoji": "⛵",
   "palette": [
    "#7EC8E3",
    "#F5D08A"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "ko-셜리야-물가에-가지-마-017b",
  "lang": "ko",
  "title": "셜리야, 물가에 가지 마!",
  "author": "존 버닝햄",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "모험",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "blurb": "한쪽에서는 바닷가에 앉은 엄마의 잔소리가 이어지고, 다른 쪽에서는 셜리가 해적과 싸우며 보물을 찾아요. 두 세계가 한 책에 나란히 펼쳐져요.",
  "readAloud": "왼쪽 엄마 말과 오른쪽 셜리의 상상을 번갈아 읽어 주며 아이와 어느 세계가 더 재미있는지 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🌊",
   "palette": [
    "#4A90D9",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-야-우리-기차에서-내려-dbc3",
  "lang": "ko",
  "title": "야, 우리 기차에서 내려!",
  "author": "존 버닝햄",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "모험",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "기차"
  ],
  "blurb": "잠든 아이가 장난감 기차를 타고 밤 여행을 떠나요. 갈 곳을 잃은 동물들이 하나씩 태워 달라고 부탁하며, 자연을 지켜야 하는 까닭을 들려줘요.",
  "readAloud": "기차에 올라타는 동물이 등장할 때마다 \"이 동물은 왜 쫓겨나고 있을까?\" 아이와 함께 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🚂",
   "palette": [
    "#2E6B3E",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-에드와르도-세상에서-가장-못된-아이-401c",
  "lang": "ko",
  "title": "에드와르도 세상에서 가장 못된 아이",
  "author": "존 버닝햄",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족",
   "일상",
   "유머"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "어른들이 못됐다고 할수록 더 못되게 굴던 에드와르도가, 칭찬 한마디를 들으며 달라져요. 말 한마디의 힘을 보여 주는 책이에요.",
  "readAloud": "에드와르도가 꾸중 들을 때와 칭찬 받을 때 목소리 톤을 달리해서 읽어 주면 아이가 감정 변화를 더 생생하게 느낄 수 있어요.",
  "cover": {
   "emoji": "😈",
   "palette": [
    "#F4A620",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.91
 },
 {
  "id": "ko-당나귀-실베스터와-요술-조약돌-0243",
  "lang": "ko",
  "title": "당나귀 실베스터와 요술 조약돌",
  "author": "윌리엄 스타이그",
  "publisher": "다산기획",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "감정",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "소원을 들어주는 조약돌을 주운 실베스터가 사자를 만나 놀란 바람에 바위가 되고 말아요. 아들을 찾는 엄마 아빠의 마음이 뭉클해요.",
  "readAloud": "\"만약 네가 소원을 하나 빌 수 있다면?\" 하고 아이에게 물어보며 함께 상상의 나래를 펼쳐 보세요.",
  "cover": {
   "emoji": "🪨",
   "palette": [
    "#D94F2B",
    "#5B8C3E"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-아모스와-보리스-2ce9",
  "lang": "ko",
  "title": "아모스와 보리스",
  "author": "윌리엄 스타이그",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "모험",
   "동물",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "바다에 빠진 생쥐 아모스를 고래 보리스가 구해 줘요. 오랜 시간이 흐른 뒤, 이번에는 아주 작은 아모스가 커다란 친구를 도와요.",
  "readAloud": "아모스와 보리스가 처음 만나는 장면에서 아이에게 \"이 둘이 친구가 될 수 있을까?\" 하고 물어보며 기대감을 높여 보세요.",
  "cover": {
   "emoji": "🐋",
   "palette": [
    "#1B6CA8",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-슈렉-0445",
  "lang": "ko",
  "title": "슈렉!",
  "author": "윌리엄 스타이그",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "유머",
   "감정"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "집에서 쫓겨난 못생긴 슈렉이 길을 떠나 자기보다 더 못생긴 공주를 만나요. 못생긴 게 자랑인 두 사람이 통쾌하게 웃겨요.",
  "readAloud": "슈렉의 엉뚱한 대사는 과장된 목소리로 읽어 주면 아이들이 깔깔 웃으며 더 즐거워해요!",
  "cover": {
   "emoji": "👹",
   "palette": [
    "#4CAF50",
    "#8B4513"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-으뜸-헤엄이-73b8",
  "lang": "ko",
  "title": "으뜸 헤엄이",
  "author": "레오 리오니",
  "publisher": "마루벌",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "모험",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "작고 까만 물고기 헤엄이가 겁먹은 친구들과 커다란 물고기 모양으로 모여 헤엄쳐요. 힘을 모으면 무섭지 않다는 걸 보여 줘요.",
  "readAloud": "큰 물고기가 나타나는 장면에서 목소리를 낮추고, 헤엄이가 아이디어를 떠올리는 순간엔 함께 \"그래, 바로 이거야!\" 하고 외쳐 보세요.",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#1A6B9A",
    "#E8E0C8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "ko-파랑이와-노랑이-e3ee",
  "lang": "ko",
  "title": "파랑이와 노랑이",
  "author": "레오 리오니",
  "publisher": "물구나무",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "감정",
   "환상",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "단짝 파랑이와 노랑이가 꼭 껴안았더니 초록이가 돼요! 색종이를 찢어 붙인 것 같은 단순한 그림으로 우정과 색 섞기를 함께 보여 줘요.",
  "readAloud": "파란색과 노란색 물감이나 셀로판지를 준비해 아이와 직접 색을 섞으면서 읽으면 훨씬 생생한 경험이 돼요!",
  "cover": {
   "emoji": "🔵",
   "palette": [
    "#4A90D9",
    "#F5E642"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-고릴라-32e7",
  "lang": "ko",
  "title": "고릴라",
  "author": "앤서니 브라운",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "감정",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "고릴라를 좋아하지만 바쁜 아빠와 동물원에 가지 못하는 한나에게, 어느 밤 진짜 고릴라가 나타나 동물원에 데려가 줘요.",
  "readAloud": "고릴라와 한나가 함께하는 장면마다 \"아빠랑 이런 거 해보고 싶어?\" 하고 아이에게 물어보세요!",
  "cover": {
   "emoji": "🦍",
   "palette": [
    "#1B4D2E",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "ko-터널-563b",
  "lang": "ko",
  "title": "터널",
  "author": "앤서니 브라운",
  "publisher": "논장",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "감정",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "무서운"
  ],
  "blurb": "늘 티격태격하던 오빠와 여동생. 오빠가 터널 속으로 들어가 돌아오지 않자, 겁 많은 동생이 용기를 내어 따라가요.",
  "readAloud": "터널 속 장면에서 잠시 멈추고 \"네가 이 터널에 들어간다면 어떤 기분일까?\" 하고 아이에게 물어보세요.",
  "cover": {
   "emoji": "🌀",
   "palette": [
    "#5B3A8E",
    "#D9A84E"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-돼지책-b6c2",
  "lang": "ko",
  "title": "돼지책",
  "author": "앤서니 브라운",
  "publisher": "웅진주니어",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "일상",
   "감정",
   "유머"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "집안일을 모두 엄마에게 미루던 아빠와 두 아들. 엄마가 집을 나가자 세 사람은 정말 돼지가 되어 가요. 집안일을 함께하는 이야기를 나누기 좋아요.",
  "readAloud": "\"너라면 어떻게 했을 것 같아?\" 하고 아이와 역할에 대해 자유롭게 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🐷",
   "palette": [
    "#F4A460",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "ko-우리-엄마-3bb2",
  "lang": "ko",
  "title": "우리 엄마",
  "author": "앤서니 브라운",
  "publisher": "웅진주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "환상",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "세상에서 가장 강하고, 아름답고, 마법 같은 존재, 우리 엄마! 앤서니 브라운 특유의 유머러스하고 따뜻한 그림으로 엄마를 향한 아이의 사랑을 담뿍 담은 책이에요.",
  "readAloud": "\"우리 엄마는요~\"로 시작하는 문장을 아이와 함께 목소리를 높였다 낮췄다 하며 읽어 보세요!",
  "cover": {
   "emoji": "🌸",
   "palette": [
    "#F9A8D4",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-우리-아빠-0aa9",
  "lang": "ko",
  "title": "우리 아빠",
  "author": "앤서니 브라운",
  "publisher": "웅진주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "아이의 눈에 비친 아빠는 세상에서 가장 힘세고, 재밌고, 멋진 존재! 앤서니 브라운 특유의 유머러스한 그림으로 아빠를 향한 무한한 사랑을 담아낸 책이에요.",
  "readAloud": "아이에게 \"우리 아빠는 어때요?\" 하고 물어보며 함께 페이지를 넘겨보세요.",
  "cover": {
   "emoji": "👨",
   "palette": [
    "#F4A825",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-달라질-거야-340d",
  "lang": "ko",
  "title": "달라질 거야",
  "author": "앤서니 브라운",
  "publisher": "미래엔아이세움",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "새동생"
  ],
  "blurb": "아빠가 “이제 달라질 거야.”라는 말을 남기고 엄마를 데리러 간 날, 조셉의 눈에는 주전자도 소파도 이상하게 변해 가요. 알고 보니 동생이 태어난 거였어요.",
  "readAloud": "그림 속에서 이상하게 변하는 물건을 함께 찾아보고, 무엇이 달라질지 맞혀 보세요.",
  "cover": {
   "emoji": "🌱",
   "palette": [
    "#7DAF9C",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-내-모자-어디-갔을까-d1ee",
  "lang": "ko",
  "title": "내 모자 어디 갔을까?",
  "author": "존 클라센",
  "publisher": "시공주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "동물",
   "감정"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "모자를 잃어버린 곰이 동물들에게 하나씩 물어봐요. 시치미를 떼는 대답 속에 범인이 숨어 있고, 마지막은 깜짝 놀랄 만큼 웃겨요.",
  "readAloud": "각 동물의 대사를 서로 다른 목소리로 흉내 내며 읽어 주세요, 마지막 반전에서 아이의 반응을 기대하세요!",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#D95B2A",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-이건-내-모자가-아니야-43ca",
  "lang": "ko",
  "title": "이건 내 모자가 아니야",
  "author": "존 클라센",
  "publisher": "시공주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "동물",
   "감정"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "큰 물고기의 모자를 훔친 작은 물고기가 “절대 못 찾을 거야.” 하고 큰소리쳐요. 하지만 그림은 다른 이야기를 보여 줘요. 글과 그림이 어긋나는 재미가 커요.",
  "readAloud": "작은 물고기의 독백을 조마조마하고 작은 목소리로 읽어 주면 아이가 더욱 몰입해요!",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#1B3A5C",
    "#D4EAF7"
   ]
  },
  "source": "curated",
  "quality": 0.98
 },
 {
  "id": "ko-모두-똥을-누어요-5c93",
  "lang": "ko",
  "title": "누구나 눈다",
  "author": "고미 타로",
  "publisher": "한림출판사",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "배변",
   "똥"
  ],
  "blurb": "큰 동물은 큰 똥, 작은 동물은 작은 똥! 물고기도 새도 아기도, 살아 있는 것은 모두 먹고 똥을 눈다는 걸 재미있게 보여 줘요.",
  "readAloud": "각 동물 페이지마다 \"이 친구도 똥을 눌까?\" 하고 물어보며 아이가 직접 대답하게 해 보세요!",
  "cover": {
   "emoji": "💩",
   "palette": [
    "#F4A836",
    "#6DBF67"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-이슬이의-첫-심부름-88cf",
  "lang": "ko",
  "title": "이슬이의 첫 심부름",
  "author": "쓰쓰이 요리코",
  "publisher": "한림출판사",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "가족",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "걱정"
  ],
  "blurb": "다섯 살 이슬이가 처음으로 혼자 우유를 사러 가요. 넘어지고, 목소리가 작아 가게 아주머니가 못 듣고… 두근거리는 마음이 그대로 느껴져요.",
  "readAloud": "심부름을 마친 이슬이에게 \"너라면 어떤 기분이었을까?\"라고 물어보며 아이의 경험과 연결해 주세요.",
  "cover": {
   "emoji": "🥛",
   "palette": [
    "#F9E4B7",
    "#A8D8A8"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-순이와-어린-동생-1672",
  "lang": "ko",
  "title": "순이와 어린 동생",
  "author": "쓰쓰이 요리코",
  "publisher": "한림출판사",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "새동생"
  ],
  "blurb": "엄마가 집을 비운 사이 어린 동생이 사라져요. 순이가 동생을 찾아 동네를 뛰어다니는 동안, 언니의 걱정과 사랑이 고스란히 전해져요.",
  "readAloud": "순이가 동생을 찾는 장면에서는 조금 빠르게, 만나는 장면에서는 천천히 읽어 보세요.",
  "cover": {
   "emoji": "👶",
   "palette": [
    "#F9E4B7",
    "#D98CA0"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-100만-번-산-고양이-9a18",
  "lang": "ko",
  "title": "100만 번 산 고양이",
  "author": "사노 요코",
  "publisher": "비룡소",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "가족",
   "환상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "이별",
   "고양이"
  ],
  "blurb": "100만 번이나 죽고 다시 태어났지만 한 번도 울지 않던 고양이가, 하얀 고양이를 사랑하게 되면서 처음으로 울어요.",
  "readAloud": "마지막 장면에서 책을 잠깐 덮고 \"이 고양이는 왜 울었을까?\" 아이와 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🐱",
   "palette": [
    "#1a1a2e",
    "#f5f0e8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "ko-하지만-하지만-할머니-4798",
  "lang": "ko",
  "title": "하지만 하지만 할머니",
  "author": "사노 요코",
  "publisher": "상상스쿨",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "“하지만 나는 할머니인걸.” 하며 늘 뒤로 물러서던 할머니가 생일에 다섯 살이 되기로 해요. 그러자 안 해 본 일들이 하나씩 즐거워져요.",
  "readAloud": "\"하지만, 하지만\" 부분을 아이와 번갈아 읽고, 몇 살이 되고 싶은지 물어보세요.",
  "cover": {
   "emoji": "👵",
   "palette": [
    "#F4A460",
    "#87CEEB"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "ko-100층짜리-집-557d",
  "lang": "ko",
  "title": "100층짜리 집",
  "author": "이와이 도시오",
  "publisher": "북뱅크",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "모험",
   "일상"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "blurb": "100층까지 올라가는 동안 생쥐, 다람쥐, 개구리, 무당벌레가 열 층씩 살고 있어요. 책을 세워서 위로 넘기며 1부터 100까지 만나요.",
  "readAloud": "\"몇 층일까, 누가 살까?\" 하며 다음 페이지를 넘기기 전에 아이가 먼저 예측해 보게 해 주세요!",
  "cover": {
   "emoji": "🏠",
   "palette": [
    "#5BAD6F",
    "#F9E04B"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-지하-100층짜리-집-42ac",
  "lang": "ko",
  "title": "지하 100층짜리 집",
  "author": "이와이 도시오",
  "publisher": "북뱅크",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "동물",
   "일상"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "blurb": "이번에는 땅속으로 100층! 열 층마다 다른 동물들이 사는 방을 구석구석 들여다보며 숫자를 세어 내려가요.",
  "readAloud": "각 층의 숫자를 함께 세면서 \"다음 층엔 누가 살까?\" 하고 아이에게 먼저 물어보세요!",
  "cover": {
   "emoji": "🏚️",
   "palette": [
    "#5B3A29",
    "#A8D5A2"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-바다-100층짜리-집-65ec",
  "lang": "ko",
  "title": "바다 100층짜리 집",
  "author": "이와이 도시오",
  "publisher": "북뱅크",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "모험",
   "환상"
  ],
  "mood": [
   "모험",
   "학습"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "바닷속으로 열 층씩 내려갈 때마다 다른 바다 동물이 살아요. 방마다 숨은 물건과 생김새를 찾아보는 재미가 커요.",
  "readAloud": "각 층마다 어떤 동물이 나올지 아이가 먼저 예상해 보게 하고, 동물 이름과 특징을 함께 이야기해 보세요.",
  "cover": {
   "emoji": "🌊",
   "palette": [
    "#0077B6",
    "#90E0EF"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "ko-이게-정말-사과일까-68cf",
  "lang": "ko",
  "title": "이게 정말 사과일까?",
  "author": "요시타케 신스케",
  "publisher": "주니어김영사",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "음식",
   "유머",
   "감정"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "식탁 위 사과를 보던 아이가 “사과가 아닐지도 몰라.” 하고 상상을 시작해요. 커다란 체리일까, 안에 기계가 들어 있을까? 엉뚱한 생각이 끝없이 이어져요.",
  "readAloud": "\"이게 정말 사과일까?\" 하고 아이에게 질문을 던진 뒤, 아이만의 엉뚱한 대답을 함께 나눠 보세요!",
  "cover": {
   "emoji": "🍎",
   "palette": [
    "#E8251F",
    "#F5F0E8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-이게-정말-나일까-ed27",
  "lang": "ko",
  "title": "이게 정말 나일까?",
  "author": "요시타케 신스케",
  "publisher": "주니어김영사",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "일상",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "숙제와 심부름이 싫은 아이가 자기를 대신할 로봇을 사요. 로봇에게 ‘나’를 설명하다 보니, 나에 대해 할 말이 아주 많았어요.",
  "readAloud": "\"너를 로봇에게 설명한다면?\" 하고 아이가 스스로를 소개하게 해 보세요.",
  "cover": {
   "emoji": "🪞",
   "palette": [
    "#F4C542",
    "#A8D8EA"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-벗지-말걸-그랬어-6462",
  "lang": "ko",
  "title": "벗지 말걸 그랬어",
  "author": "요시타케 신스케",
  "publisher": "위즈덤하우스",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "일상",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "목욕"
  ],
  "blurb": "혼자 옷을 벗겠다고 고집부리다 티셔츠가 머리에 걸려 버렸어요. 평생 이대로 살면 어떻게 될까? 티셔츠를 뒤집어쓴 아이의 상상이 끝없이 웃겨요.",
  "readAloud": "목욕하기 전에 읽고, 옷을 벗으며 책 속 장면을 따라 해 보세요.",
  "cover": {
   "emoji": "👕",
   "palette": [
    "#F9E04B",
    "#F4A261"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-내가-라면을-먹을-때-8f94",
  "lang": "ko",
  "title": "내가 라면을 먹을 때",
  "author": "하세가와 요시후미",
  "publisher": "고래이야기",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "일상",
   "가족",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "내가 라면을 먹을 때 옆집 아이는, 이웃 나라 아이는, 더 먼 나라 아이는 무엇을 하고 있을까요? 같은 순간 서로 다른 아이들의 하루를 조용히 이어 보여 줘요.",
  "readAloud": "책을 다 읽고 \"지금 이 순간 다른 나라 친구들은 뭘 하고 있을까?\" 하고 아이와 함께 상상해 보세요.",
  "cover": {
   "emoji": "🍜",
   "palette": [
    "#E8603C",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.91
 },
 {
  "id": "ko-도토리-마을의-모자-가게-c75f",
  "lang": "ko",
  "title": "도토리 마을의 모자 가게",
  "author": "나카야 미와",
  "publisher": "웅진주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "일상",
   "친구",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "도토리 마을에서 모자를 만들어 파는 세 친구 키린, 톨이, 수리가 새로운 손님을 찾아 길을 나서요. 손님에게 딱 맞는 모자를 궁리하는 모습이 귀여워요.",
  "readAloud": "손님이 나올 때마다 어떤 모자가 어울릴지 먼저 상상해 보세요.",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#A0522D",
    "#F5DEB3"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "ko-쇠를-먹는-불가사리-4375",
  "lang": "ko",
  "title": "쇠를 먹는 불가사리",
  "author": "정하섭",
  "publisher": "길벗어린이",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "동물",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "밥풀로 만든 작은 인형이 쇠를 먹고 점점 커져서, 쳐들어온 적의 무기까지 먹어 치워요. 우리나라에 전해 오는 상상의 동물 이야기예요.",
  "readAloud": "불가사리가 점점 커지는 장면에서 목소리를 높여 긴장감을 살려 읽어 주세요!",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#2E4A7A",
    "#C8392B"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "ko-엄마가-알을-낳았대-63e3",
  "lang": "ko",
  "title": "엄마가 알을 낳았대!",
  "author": "배빗 콜",
  "publisher": "보림",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "일상",
   "유머",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "새동생"
  ],
  "blurb": "아기가 어디서 오는지 엉뚱하게 둘러대는 엄마 아빠에게, 아이들이 그림을 그려 가며 진짜 답을 알려 줘요. 성교육을 웃으며 시작할 수 있어요.",
  "readAloud": "아이가 직접 부모 캐릭터 목소리를 흉내 내며 읽어 보게 하면 더욱 신나는 책읽기가 돼요.",
  "cover": {
   "emoji": "🥚",
   "palette": [
    "#F9E04B",
    "#F4A7B9"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-장갑-210d",
  "lang": "ko",
  "title": "장갑",
  "author": "에우게니 M. 라쵸프",
  "publisher": "한림출판사",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "자연",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "할아버지가 숲에 떨어뜨린 장갑 한 짝에 쥐, 개구리, 토끼부터 곰까지 차례로 들어가요. 우크라이나 옛이야기로, 반복되는 말이 재미있어요.",
  "readAloud": "동물이 들어올 때마다 \"나도 껴도 돼요?\" 대사를 아이와 함께 따라 읽으며 다음에 올 동물을 맞혀 보세요!",
  "cover": {
   "emoji": "🧤",
   "palette": [
    "#B5C8E2",
    "#F5ECD7"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "ko-야쿠바와-사자-9cc9",
  "lang": "ko",
  "title": "야쿠바와 사자",
  "author": "티에리 드되",
  "publisher": "길벗어린이",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "동물",
   "감정",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "전사가 되려면 사자와 맞서야 하는 날, 야쿠바는 지친 사자를 만나요. 창을 던질까, 살려 줄까? 진짜 용기가 무엇인지 묻는 책이에요.",
  "readAloud": "\"야쿠바라면 어떻게 했을 것 같아?\" 읽고 나서 아이와 용기의 진짜 뜻을 함께 이야기해 보세요.",
  "cover": {
   "emoji": "🦁",
   "palette": [
    "#C2853A",
    "#2B4A1E"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-행복한-청소부-eb27",
  "lang": "ko",
  "title": "행복한 청소부",
  "author": "모니카 페트",
  "publisher": "풀빛",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "감정",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "거리 표지판을 닦는 청소부 아저씨가 표지판에 적힌 음악가와 작가들이 궁금해져요. 음악을 듣고 책을 읽으며 아저씨의 하루가 더 즐거워져요.",
  "readAloud": "우리 동네 길 이름이나 가게 간판의 뜻을 함께 찾아보세요.",
  "cover": {
   "emoji": "🧹",
   "palette": [
    "#F5C842",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "ko-아낌없이-주는-나무-5687",
  "lang": "ko",
  "title": "아낌없이 주는 나무",
  "author": "셸 실버스타인",
  "publisher": "시공주니어",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "자연",
   "감정",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "나무는 소년이 원하는 것을 모두 내어 주며 행복해해요. 주는 마음과 받는 마음에 대해 나이마다 다르게 읽히는 고전이에요.",
  "readAloud": "나무와 소년의 대화를 각각 다른 목소리로 읽어 주면 아이가 감정이입을 더 깊이 할 수 있어요.",
  "cover": {
   "emoji": "🌳",
   "palette": [
    "#4a7c59",
    "#f5e6c8"
   ]
  },
  "source": "curated",
  "quality": 0.98
 },
 {
  "id": "ko-어디로-갔을까-나의-한쪽은-133d",
  "lang": "ko",
  "title": "어디로 갔을까, 나의 한쪽은",
  "author": "셸 실버스타인",
  "publisher": "시공주니어",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "모험",
   "친구",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "이가 빠진 동그라미가 잃어버린 조각을 찾아 데굴데굴 굴러가요. 드디어 꼭 맞는 조각을 찾았는데, 정말 더 행복해졌을까요?",
  "readAloud": "\"너의 빠진 한 조각은 뭐라고 생각해?\" 하고 읽고 난 뒤 아이와 함께 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🔵",
   "palette": [
    "#FFFFFF",
    "#1A1A1A"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-안녕-나의-등대-f548",
  "lang": "ko",
  "title": "안녕, 나의 등대",
  "author": "소피 블랙올",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "자연",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "외딴섬 등대를 지키는 등대지기와 그 가족의 이야기예요. 계절과 파도가 바뀌고 가족이 늘어 가는 동안, 등대지기라는 일도 조금씩 사라져 가요.",
  "readAloud": "등대 안을 잘라 보여 주는 장면에서 방마다 무엇을 하는 곳인지 찾아보세요.",
  "cover": {
   "emoji": "🏮",
   "palette": [
    "#1B3A5C",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-와작와작-꿀꺽-책-먹는-아이-2c8d",
  "lang": "ko",
  "title": "와작와작 꿀꺽 책 먹는 아이",
  "author": "올리버 제퍼스",
  "publisher": "주니어김영사",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "일상",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "책을 정말로 먹는 아이 헨리! 먹을수록 똑똑해지지만 결국 탈이 나요. 헨리는 책을 먹는 대신 읽는 즐거움을 알게 돼요.",
  "readAloud": "아이와 함께 \"와작와작 꿀꺽\" 소리를 크게 내며 읽으면 더욱 신나요!",
  "cover": {
   "emoji": "📚",
   "palette": [
    "#E8412A",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-크레용이-화났어-10d9",
  "lang": "ko",
  "title": "크레용이 화났어",
  "author": "드류 데이월트",
  "publisher": "주니어김영사",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "그림그리기",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "늘 같은 것만 칠하게 한다고 화가 난 크레용들이 편지를 써요. 색마다 다른 투덜거림이 웃기고, 정해진 색으로 칠하지 않아도 된다는 걸 알려 줘요.",
  "readAloud": "각 크레용의 편지를 읽을 때 해당 색 크레용을 손에 쥐고 목소리를 바꿔가며 읽어주면 훨씬 생생하게 즐길 수 있어요!",
  "cover": {
   "emoji": "🖍️",
   "palette": [
    "#E8412A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-코를-킁킁-e6db",
  "lang": "ko",
  "title": "코를 킁킁",
  "author": "루스 크라우스",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "눈",
   "곰"
  ],
  "blurb": "눈 덮인 숲에서 겨울잠을 자던 동물들이 코를 킁킁거리며 깨어나 어디론가 달려가요. 흑백 그림 속에서 노란 꽃 한 송이가 봄을 알려 줘요.",
  "readAloud": "코를 킁킁거리며 읽다가, 노란 꽃이 나오는 장면에서 잠시 멈춰 보세요.",
  "cover": {
   "emoji": "🌱",
   "palette": [
    "#7DBE6A",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-snowy-day-f75d",
  "lang": "en",
  "title": "The Snowy Day",
  "author": "Ezra Jack Keats",
  "publisher": "",
  "isbn": "9780670867332",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "자연",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "눈 내린 날 아침, 꼬마 피터가 온 동네를 혼자 탐험하며 눈의 신비를 온몸으로 느끼는 이야기예요. 1963년 칼데콧 메달을 받은 그림책의 고전으로, 소박하지만 찬란한 어린 시절의 하루를 담았어요.",
  "readAloud": "눈 밟는 소리를 \"뽀드득 뽀드득\" 함께 흉내 내며 읽어 보세요!",
  "cover": {
   "emoji": "❄️",
   "palette": [
    "#FFFFFF",
    "#E8F4FD"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-whistle-for-willie-e35c",
  "lang": "en",
  "title": "Whistle for Willie",
  "author": "Ezra Jack Keats",
  "publisher": "",
  "isbn": "9780140502022",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "감정",
   "친구",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "휘파람을 불고 싶은 꼬마 피터가 포기하지 않고 계속 도전하는 모습을 통해, 작은 성취의 기쁨과 뿌듯함을 따뜻하게 담아낸 그림책이에요.",
  "readAloud": "아이와 함께 실제로 휘파람 불기에 도전해 보며 읽으면 더욱 신나요!",
  "cover": {
   "emoji": "🐕",
   "palette": [
    "#F4C842",
    "#3B7ABF"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-peter-s-chair-3cda",
  "lang": "en",
  "title": "Peter's Chair",
  "author": "Ezra Jack Keats",
  "publisher": "",
  "isbn": "9780140564419",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "새동생"
  ],
  "blurb": "새 아기 때문에 자기 의자마저 빼앗길 것 같아 속상한 피터가 진짜 가족의 사랑을 깨달아 가는 이야기예요.",
  "readAloud": "\"네 의자가 생겼을 때 기분이 어땠어?\" 하고 아이에게 물어보며 감정에 공감해 주세요.",
  "cover": {
   "emoji": "🪑",
   "palette": [
    "#E8C9A0",
    "#5B8DB8"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-a-letter-to-amy-b08e",
  "lang": "en",
  "title": "A Letter to Amy",
  "author": "Ezra Jack Keats",
  "publisher": "",
  "isbn": "9780064430630",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "피터는 친구 에이미에게 생일 파티 초대장을 직접 편지로 쓰고 싶어 빗속을 뛰어가지만, 뜻밖의 실수로 마음을 졸이게 돼요. 소소한 일상 속에서 우정과 배려의 의미를 담백하게 전하는 따뜻한 이야기예요.",
  "readAloud": "편지를 쓰는 장면에서 잠깐 멈추고 \"너라면 친구한테 어떤 편지를 쓰고 싶어?\" 하고 아이에게 물어보세요.",
  "cover": {
   "emoji": "✉️",
   "palette": [
    "#4A7BB5",
    "#E8C97A"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-goggles-43d5",
  "lang": "en",
  "title": "Goggles!",
  "author": "Ezra Jack Keats",
  "publisher": "",
  "isbn": "9780606217798",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "모험",
   "일상",
   "감정"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "blurb": "피터와 아치가 발견한 멋진 오토바이 고글을 동네 형들에게 빼앗기지 않으려 머리를 맞대는 이야기로, 우정과 용기의 소중함을 따뜻하게 담아냈어요.",
  "readAloud": "형들이 고글을 빼앗으러 올 때 아이에게 \"어떻게 하면 좋을까?\" 물으며 함께 이야기를 이끌어 보세요.",
  "cover": {
   "emoji": "🥽",
   "palette": [
    "#C0392B",
    "#F5CBA7"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-make-way-for-ducklings-cc95",
  "lang": "en",
  "title": "Make Way for Ducklings",
  "author": "Robert McCloskey",
  "publisher": "",
  "isbn": "9780670451494",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "일상",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "엄마 오리 말라드가 보스턴 도심 한복판에서 아기 오리 여덟 마리를 이끌고 안전한 공원까지 행진하는 따뜻하고 사랑스러운 이야기예요. 가족의 사랑과 보금자리를 찾는 여정이 잔잔한 감동을 줘요.",
  "readAloud": "아기 오리 이름(Jack, Kack, Lack…)을 함께 리듬감 있게 외쳐 보세요!",
  "cover": {
   "emoji": "🦆",
   "palette": [
    "#C8A96E",
    "#4A7C59"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-blueberries-for-sal-3b21",
  "lang": "en",
  "title": "Blueberries for Sal",
  "author": "Robert McCloskey",
  "publisher": "",
  "isbn": "9780670175918",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "가족",
   "음식"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "블루베리를 따러 간 아이 샐과 아기 곰이 언덕에서 서로 엄마를 바꿔 따라가요. 조용하고 따뜻하게 웃기는 이야기로, 1949년 칼데콧 아너를 받았어요.",
  "readAloud": "블루베리가 통에 떨어지는 소리 \"kuplink, kuplank, kuplunk!\"를 함께 내 보세요.",
  "cover": {
   "emoji": "🫐",
   "palette": [
    "#1B3A5C",
    "#F5ECD7"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-the-polar-express-182c",
  "lang": "en",
  "title": "The Polar Express",
  "author": "Chris Van Allsburg",
  "publisher": "",
  "isbn": "9780395389492",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "가족",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "기차",
   "크리스마스"
  ],
  "blurb": "크리스마스 이브 밤, 마법의 기차를 타고 북극으로 떠나는 소년의 경이로운 여정을 담은 그림책이에요. 산타클로스에게 받은 작은 선물이 전하는 믿음의 의미가 가슴 깊이 남아요.",
  "readAloud": "기차 소리를 흉내 내며 읽어 주고, \"넌 어떤 선물을 받고 싶어?\" 하고 아이와 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🚂",
   "palette": [
    "#1B3A6B",
    "#C8102E"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-jumanji-8900",
  "lang": "en",
  "title": "Jumanji",
  "author": "Chris Van Allsburg",
  "publisher": "",
  "isbn": "9780395304488",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "환상",
   "동물",
   "유머"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "topics": [
   "무서운"
  ],
  "blurb": "심심하던 남매가 공원에서 주운 보드게임을 시작하자 사자와 원숭이, 코뿔소가 집 안에 나타나요. 게임을 끝까지 마쳐야 집이 원래대로 돌아와요.",
  "readAloud": "사자·원숭이·코뿔소 등 동물이 등장하는 장면마다 목소리를 바꿔 읽어 주면 아이가 훨씬 몰입해요!",
  "cover": {
   "emoji": "🎲",
   "palette": [
    "#2E5E2E",
    "#C8A951"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-garden-of-abdul-gasazi-8483",
  "lang": "en",
  "title": "The Garden of Abdul Gasazi",
  "author": "Chris Van Allsburg",
  "publisher": "",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "동물",
   "모험",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "blurb": "개를 쫓아 수상한 마법사의 금지된 정원에 들어간 소년 앨런, 과연 개는 어디로 사라졌을까요? 크리스 반 알스버그 특유의 흑백 연필화가 현실과 꿈의 경계를 흐릿하게 만드는 수수께끼 같은 이야기예요.",
  "readAloud": "마지막 장면을 함께 보며 \"정말 마법이었을까, 아니면 꿈이었을까?\" 아이와 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🦆",
   "palette": [
    "#2E2E2E",
    "#A8B89C"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-the-mysteries-of-harris-burdick-afd9",
  "lang": "en",
  "title": "The Mysteries of Harris Burdick",
  "author": "Chris Van Allsburg",
  "publisher": "",
  "isbn": "9780395353936",
  "ages": [
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "일상",
   "유머"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "blurb": "수수께끼 같은 그림 14장과 단 한 줄의 캡션만으로 무한한 이야기를 상상하게 만드는, 세상에서 가장 신비로운 그림책이에요.",
  "readAloud": "각 그림을 보며 \"다음엔 어떤 일이 벌어질까?\" 아이 스스로 이야기를 지어보게 해주세요.",
  "cover": {
   "emoji": "🔍",
   "palette": [
    "#2B3A55",
    "#C8B89A"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-the-wreck-of-the-zephyr-5e12",
  "lang": "en",
  "title": "The Wreck of the Zephyr",
  "author": "Chris Van Allsburg",
  "publisher": "",
  "isbn": "9780395330753",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "환상",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "blurb": "바닷가 절벽 위에 부서진 배 한 척이 있어요. 한 노인이, 배를 하늘로 띄우는 법을 배우려던 소년의 이야기를 들려줘요.",
  "readAloud": "파도 소리와 바람 소리를 흉내 내며 읽어 주면 이야기 속 신비로운 분위기가 더욱 살아나요.",
  "cover": {
   "emoji": "⛵",
   "palette": [
    "#2E5D8E",
    "#C8A96E"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-officer-buckle-and-gloria-3e0a",
  "lang": "en",
  "title": "Officer Buckle and Gloria",
  "author": "Peggy Rathmann",
  "publisher": "",
  "isbn": "9780399226168",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "일상",
   "유머",
   "동물"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "안전 규칙을 지루하게 설명하는 버클 경찰관 뒤에서 경찰견 글로리아가 몰래 재주를 부려요. 둘이 함께할 때 더 빛난다는 걸 웃으며 보여 줘요.",
  "readAloud": "글로리아가 몰래 행동하는 장면마다 잠깐 멈추고 아이에게 \"글로리아가 지금 뭐 하고 있지?\" 하고 물어보세요!",
  "cover": {
   "emoji": "🐕",
   "palette": [
    "#1B3A6B",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-good-night-gorilla-5e7b",
  "lang": "en",
  "title": "Good Night, Gorilla",
  "author": "Peggy Rathmann",
  "publisher": "",
  "isbn": "9780399230035",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "잠자리",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "장난꾸러기 고릴라가 동물원 사육사 몰래 열쇠를 훔쳐 동물 친구들을 모두 풀어 주는 유쾌한 잠자리 그림책이에요. 거의 글 없이 그림만으로 이야기가 펼쳐져 아기부터 취학 전 아이까지 온 가족이 함께 웃을 수 있어요.",
  "readAloud": "각 동물 우리 앞에서 \"잘 자, ○○야!\" 하고 아이와 함께 동물 이름을 번갈아 외쳐 보세요.",
  "cover": {
   "emoji": "🦍",
   "palette": [
    "#7B3F8C",
    "#F4A823"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-10-minutes-till-bedtime-208f",
  "lang": "en",
  "title": "10 Minutes till Bedtime",
  "author": "Peggy Rathmann",
  "publisher": "",
  "isbn": "9780399237706",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "잠자리",
   "동물",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "잠자리 10분 전, 햄스터 관광단이 우르르 집 안으로 몰려들어 온 집을 뒤집어 놓는 유쾌한 소동을 담은 그림책이에요. 숨은 햄스터를 찾아보는 재미 덕분에 아이들이 잠자리 가기를 오히려 기다리게 돼요!",
  "readAloud": "카운트다운 숫자를 아이와 함께 큰 소리로 외치고, 각 장면에 숨어 있는 햄스터를 손가락으로 짚으며 세어 보세요.",
  "cover": {
   "emoji": "🐹",
   "palette": [
    "#F4A836",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-sylvester-and-the-magic-pebble-c8fa",
  "lang": "en",
  "title": "Sylvester and the Magic Pebble",
  "author": "William Steig",
  "publisher": "",
  "isbn": "9780671662691",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "환상",
   "동물",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "마법 조약돌을 발견한 당나귀 실베스터가 실수로 바위가 되어버리고, 가족의 사랑으로 다시 돌아오는 감동적인 이야기예요.",
  "readAloud": "바위가 된 실베스터의 감정을 아이와 함께 이야기하며, \"너라면 어떤 소원을 빌었을까?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🪨",
   "palette": [
    "#C0392B",
    "#F5CBA7"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-brave-irene-a106",
  "lang": "en",
  "title": "Brave Irene",
  "author": "William Steig",
  "publisher": "",
  "isbn": "9780374309473",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "가족",
   "감정",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "눈보라 속을 혼자 헤쳐 나가는 어린 소녀 아이린의 용기와 사랑을 담은 이야기로, 어려움을 포기하지 않고 끝까지 나아가는 힘을 보여 줘요.",
  "readAloud": "눈보라 장면에서 바람 소리를 목소리로 흉내 내며 읽으면 아이가 아이린의 긴장감을 생생하게 느낄 수 있어요.",
  "cover": {
   "emoji": "🌨️",
   "palette": [
    "#4A6FA5",
    "#F5F0E8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-doctor-de-soto-4949",
  "lang": "en",
  "title": "Doctor De Soto",
  "author": "William Steig",
  "publisher": "",
  "isbn": "9780374318031",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "환상",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "치과"
  ],
  "blurb": "생쥐 치과의사 드소토 선생님이 교활한 여우 환자를 지혜롭게 혼내주는 이야기로, 약자도 꾀와 용기로 위기를 헤쳐나갈 수 있다는 것을 유쾌하게 보여 줘요.",
  "readAloud": "여우와 드소토 선생님의 대화를 각각 다른 목소리로 연기하듯 읽어주면 아이가 더 신나게 즐길 수 있어요!",
  "cover": {
   "emoji": "🦷",
   "palette": [
    "#D9EAF7",
    "#F4A460"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-amos-boris-9deb",
  "lang": "en",
  "title": "Amos & Boris",
  "author": "William Steig",
  "publisher": "",
  "isbn": "9780374302788",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "모험",
   "동물",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "바다를 사랑한 생쥐 에이모스와 거대한 고래 보리스가 맺은 우정 이야기로, 서로 전혀 다른 두 존재가 진심으로 돕고 아끼는 아름다운 관계를 보여 줘요.",
  "readAloud": "에이모스와 보리스가 작별하는 장면에서 잠시 멈추고 아이에게 \"왜 둘이 헤어져야 할까?\" 물어보세요.",
  "cover": {
   "emoji": "🐭🐋",
   "palette": [
    "#1B6CA8",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-pete-s-a-pizza-bd5e",
  "lang": "en",
  "title": "Pete's a Pizza",
  "author": "William Steig",
  "publisher": "",
  "isbn": "9780062051585",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "비가 와서 울적한 피트를 아빠가 피자 반죽 삼아 주무르고 늘리며 웃음을 되찾아주는, 유쾌하고 사랑스러운 아빠표 놀이 그림책이에요.",
  "readAloud": "아이를 직접 무릎에 올려 피자 반죽 흉내를 내며 읽으면 깔깔대는 소리가 절로 나와요!",
  "cover": {
   "emoji": "🍕",
   "palette": [
    "#F4C842",
    "#D94F3D"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-the-lion-the-mouse-5b02",
  "lang": "en",
  "title": "The Lion & the Mouse",
  "author": "Jerry Pinkney",
  "publisher": "",
  "isbn": "9780316013567",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "모험",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "말 한마디 없이 그림만으로 이야기를 전하는 이솝 우화, 작은 생쥐가 거대한 사자를 구해내며 진정한 우정과 친절의 힘을 보여 줘요.",
  "readAloud": "그림 속 표정과 몸짓을 손으로 짚어가며 \"사자가 지금 어떤 기분일까?\" 하고 아이와 함께 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🦁",
   "palette": [
    "#C8860A",
    "#4A7C3F"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-owl-moon-cd48",
  "lang": "en",
  "title": "Owl Moon",
  "author": "Jane Yolen & John Schoenherr",
  "publisher": "",
  "isbn": "9780399214578",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "가족",
   "모험",
   "동물"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "추운 겨울 밤, 아빠와 함께 올빼미를 찾아 숲속을 걷는 아이의 이야기로, 고요한 자연 속에서 피어나는 아버지와 딸의 따뜻한 교감을 담았어요.",
  "readAloud": "책을 읽기 전 불을 살짝 낮추고, 낮고 조용한 목소리로 읽어 주면 겨울 밤 숲속의 분위기가 더욱 생생하게 살아나요.",
  "cover": {
   "emoji": "🦉",
   "palette": [
    "#1B2A4A",
    "#F5ECD7"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-a-sick-day-for-amos-mcgee-fdee",
  "lang": "en",
  "title": "A Sick Day for Amos McGee",
  "author": "Philip C. Stead & Erin E. Stead",
  "publisher": "",
  "isbn": "9781596434028",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "동물",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "동물원 친구들을 매일 살뜰히 돌봐 온 에이모스 아저씨가 어느 날 몸이 아파 출근하지 못하자, 이번엔 동물 친구들이 직접 그를 찾아와 보살펴 주는 따뜻한 우정 이야기예요.",
  "readAloud": "동물마다 에이모스가 해 주는 특별한 행동을 읽어 줄 때, 아이와 함께 \"우리도 이렇게 해 볼까?\" 하고 흉내 내어 보세요.",
  "cover": {
   "emoji": "🐘",
   "palette": [
    "#C8DDB0",
    "#F4A85D"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-this-is-not-my-hat-dfc5",
  "lang": "en",
  "title": "This Is Not My Hat",
  "author": "Jon Klassen",
  "publisher": "",
  "isbn": "9781536233520",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "동물",
   "감정"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "작은 물고기가 큰 물고기의 모자를 몰래 훔쳐 달아나지만, 독자는 결말을 이미 알 것 같은 묘한 긴장감과 유머를 동시에 느끼게 돼요. 칼데콧 메달 수상작으로, 단순하지만 강렬한 그림과 반전 있는 이야기가 오래도록 기억에 남는 걸작이에요.",
  "readAloud": "작은 물고기의 큰소리를 속삭이듯 읽고, 마지막 장면에서는 잠시 멈춰 무슨 일이 있었을지 물어보세요.",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#1a3a5c",
    "#f5e6c8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-i-want-my-hat-back-7c2d",
  "lang": "en",
  "title": "I Want My Hat Back",
  "author": "Jon Klassen",
  "publisher": "",
  "isbn": "9781406338539",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "동물",
   "감정"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "곰이 잃어버린 모자를 찾아 여러 동물들에게 물어보는 단순한 이야기 속에, 결말에서 터지는 반전 유머가 압권인 그림책이에요.",
  "readAloud": "각 동물의 대사를 다른 목소리로 흉내 내며 읽어 주면 아이가 더 집중해요!",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#C0392B",
    "#D4B896"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-we-found-a-hat-1509",
  "lang": "en",
  "title": "We Found a Hat",
  "author": "Jon Klassen",
  "publisher": "",
  "isbn": "9780763656003",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "감정",
   "동물",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "거북이 두 마리가 모자 하나를 함께 발견하지만, 모자는 하나뿐이에요. 갖고 싶은 마음과 친구를 배려하는 마음 사이에서 갈등하는 잔잔하고 따뜻한 이야기예요.",
  "readAloud": "\"모자를 갖고 싶은 마음이 들 때 어떻게 해야 할까?\" 아이와 함께 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#D4873B",
    "#4A6FA5"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-sam-and-dave-dig-a-hole-1b2c",
  "lang": "en",
  "title": "Sam and Dave Dig a Hole",
  "author": "Mac Barnett & Jon Klassen",
  "publisher": "",
  "isbn": "9780763662295",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "환상",
   "일상",
   "유머"
  ],
  "mood": [
   "잔잔한",
   "웃긴"
  ],
  "blurb": "샘과 데이브가 땅을 파고 또 파지만 보물은 번번이 비껴가요. 두 사람은 모르고 독자만 아는 재미가 있어요.",
  "readAloud": "\"조금만 더 파 보자!\"를 함께 외치며 읽고, 마지막 장면에서 처음과 무엇이 달라졌는지 찾아보세요.",
  "cover": {
   "emoji": "⛏️",
   "palette": [
    "#C4A86B",
    "#4A7C59"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-extra-yarn-44e1",
  "lang": "en",
  "title": "Extra Yarn",
  "author": "Mac Barnett & Jon Klassen",
  "publisher": "",
  "isbn": "9780061953385",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "일상",
   "친구",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "회색빛 마을에 사는 소녀 아나벨이 절대 바닥나지 않는 털실 상자를 발견해 온 마을을 알록달록하게 물들이는 이야기로, 나눔과 따뜻함의 마법을 잔잔하게 전해 줘요.",
  "readAloud": "털실이 이어지는 장면마다 \"다음엔 누구한테 줄까?\" 하고 아이와 함께 상상해 보세요!",
  "cover": {
   "emoji": "🧶",
   "palette": [
    "#4A90D9",
    "#E8D5B7"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-the-adventures-of-beekle-the-uni-b5f2",
  "lang": "en",
  "title": "The Adventures of Beekle: The Unimaginary Friend",
  "author": "Dan Santat",
  "publisher": "",
  "isbn": "9780316199988",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "환상",
   "감정",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "상상 친구들의 섬에 사는 비클은 아무리 기다려도 불러 주는 아이가 없어요. 그래서 직접 친구를 찾아 먼 길을 떠나요.",
  "readAloud": "\"네가 상상하는 친구는 어떤 모습일까?\" 하고 물어보며 아이와 함께 비클을 그려보세요.",
  "cover": {
   "emoji": "🌟",
   "palette": [
    "#F5E6CA",
    "#5B8DB8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-locomotive-e228",
  "lang": "en",
  "title": "Locomotive",
  "author": "Brian Floca",
  "publisher": "",
  "isbn": "9781416994152",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "모험",
   "자연",
   "일상"
  ],
  "mood": [
   "학습",
   "모험"
  ],
  "topics": [
   "기차"
  ],
  "blurb": "1869년 완공된 미국 대륙횡단철도를 배경으로, 증기기관차를 타고 광활한 땅을 가로지르는 한 가족의 여정을 박진감 넘치는 그림과 함께 담아냈어요. 기관차의 구조와 작동 원리까지 생생하게 배울 수 있어요!",
  "readAloud": "\"칙칙폭폭\" 소리를 함께 내며 읽으면 기차의 속도감을 온몸으로 느낄 수 있어요.",
  "cover": {
   "emoji": "🚂",
   "palette": [
    "#2B3A6B",
    "#C0392B"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-flotsam-7e7d",
  "lang": "en",
  "title": "Flotsam",
  "author": "David Wiesner",
  "publisher": "",
  "isbn": "9780618194575",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "자연",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "바닷가에서 주운 낡은 카메라 속에 담긴 사진들, 수중 세계의 경이로운 환상이 글 한 줄 없이 펼쳐지는 칼데콧 수상작이에요.",
  "readAloud": "페이지마다 숨은 디테일을 함께 찾아보며 \"이 다음엔 어떤 사진이 나올까?\" 하고 아이와 상상을 나눠 보세요.",
  "cover": {
   "emoji": "📷",
   "palette": [
    "#1A6B9A",
    "#F4C842"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-tuesday-5847",
  "lang": "en",
  "title": "Tuesday",
  "author": "David Wiesner",
  "publisher": "",
  "isbn": "9780395551134",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "동물",
   "모험",
   "유머"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "어느 화요일 밤, 개구리들이 연잎을 타고 하늘을 날아다니며 마을을 누빈다는 기발하고 유머러스한 이야기로, 거의 글 없이 그림만으로 이야기가 펼쳐지는 독창적인 그림책이에요.",
  "readAloud": "\"다음엔 무슨 일이 일어날까?\" 하고 다음 장을 넘기기 전에 아이에게 먼저 상상해 보게 하세요.",
  "cover": {
   "emoji": "🐸",
   "palette": [
    "#4A90D9",
    "#7EC850"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-the-three-pigs-4972",
  "lang": "en",
  "title": "The Three Pigs",
  "author": "David Wiesner",
  "publisher": "",
  "isbn": "9780618007011",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "동물",
   "모험",
   "유머"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "늑대가 집을 날려버리자 돼지들이 이야기 밖으로 탈출해 다른 동화 속을 종횡무진 누비는 기발하고 유쾌한 메타픽션 그림책이에요.",
  "readAloud": "늑대가 '후~' 부는 장면에서 아이와 함께 크게 불어보고, 돼지들이 책 페이지를 접어 종이비행기로 만드는 장면에서 \"우리도 날아가 볼까?\" 하고 물어보세요!",
  "cover": {
   "emoji": "🐷",
   "palette": [
    "#F4A460",
    "#87CEEB"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-kitten-s-first-full-moon-5072",
  "lang": "en",
  "title": "Kitten's First Full Moon",
  "author": "Kevin Henkes",
  "publisher": "",
  "isbn": "9780060588281",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "잠자리",
   "환상",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "고양이"
  ],
  "blurb": "처음 보름달을 본 아기 고양이가 달을 우유 그릇으로 착각하고 잡으러 떠나는, 사랑스럽고 포근한 이야기예요.",
  "readAloud": "아이와 함께 아기 고양이의 표정을 따라 해보며 읽으면 더욱 즐거워요!",
  "cover": {
   "emoji": "🌕",
   "palette": [
    "#F5F0E1",
    "#2C2C2C"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-chrysanthemum-9237",
  "lang": "en",
  "title": "Chrysanthemum",
  "author": "Kevin Henkes",
  "publisher": "",
  "isbn": "9780688096991",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "친구",
   "일상",
   "유머"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "등원"
  ],
  "blurb": "자기 이름이 세상에서 가장 예쁘다고 생각하던 생쥐 크리샌써멈이, 학교에서 이름 때문에 놀림을 받아요. 가족과 선생님 덕분에 다시 이름을 좋아하게 돼요.",
  "readAloud": "아이의 이름이 가진 의미나 유래를 함께 이야기 나눠 보세요, \"네 이름은 왜 지었을까?\" 한 마디가 깊은 대화로 이어져요.",
  "cover": {
   "emoji": "🌸",
   "palette": [
    "#F4A7B9",
    "#7DBB8A"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-lilly-s-purple-plastic-purse-015e",
  "lang": "en",
  "title": "Lilly's Purple Plastic Purse",
  "author": "Kevin Henkes",
  "publisher": "",
  "isbn": "9780688128975",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "일상",
   "친구",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "학교와 선생님을 너무나 사랑하는 생쥐 릴리가 보라색 지갑 때문에 벌어지는 소동을 통해 화가 났다가 화해하는 과정을 유쾌하게 담았어요.",
  "readAloud": "릴리가 화가 났을 때 감정을 어떻게 표현했는지 아이와 이야기 나눠 보세요.",
  "cover": {
   "emoji": "👜",
   "palette": [
    "#7B2D8B",
    "#F9E04B"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-owen-64cf",
  "lang": "en",
  "title": "Owen",
  "author": "Kevin Henkes",
  "publisher": "",
  "isbn": "9780688114503",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족",
   "일상",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "등원"
  ],
  "blurb": "오웬은 낡은 노란 담요 '퍼지'를 절대 놓지 못하는 생쥐 아이, 학교에 들어가기 전에 담요와 헤어져야 할까요? 엄마의 사랑스러운 해결책이 마음을 따뜻하게 해요.",
  "readAloud": "아이가 가장 아끼는 물건(인형, 담요 등)을 함께 떠올리며 \"네 '퍼지'는 뭐야?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🧸",
   "palette": [
    "#F5C842",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-wemberly-worried-20e4",
  "lang": "en",
  "title": "Wemberly Worried",
  "author": "Kevin Henkes",
  "publisher": "",
  "isbn": "9780688170271",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "친구",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "등원",
   "걱정"
  ],
  "blurb": "걱정이 너무 많은 생쥐 웸벌리가 유치원 첫날을 앞두고 온갖 걱정에 휩싸이지만, 비슷한 친구를 만나며 용기를 얻는 이야기예요.",
  "readAloud": "아이가 평소에 걱정하는 것들을 함께 이야기 나눠 보세요, \"너는 어떤 게 걱정돼?\" 라고 물어보면 좋아요.",
  "cover": {
   "emoji": "🐭",
   "palette": [
    "#f5c842",
    "#d9eaf7"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-a-ball-for-daisy-fda7",
  "lang": "en",
  "title": "A Ball for Daisy",
  "author": "Chris Raschka",
  "publisher": "",
  "isbn": "9780375858611",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "일상",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "이별",
   "강아지"
  ],
  "blurb": "강아지 데이지가 아끼던 빨간 공이 다른 개와 놀다 터져 버려요. 좋아하던 것을 잃은 슬픔과 새로 찾아온 기쁨을 글 없이 그림으로 보여 줘요.",
  "readAloud": "글이 없는 그림책이니 아이와 함께 그림을 보며 데이지의 표정과 감정을 직접 말로 표현해 보세요!",
  "cover": {
   "emoji": "🔴",
   "palette": [
    "#D72B2B",
    "#F5ECD7"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-joseph-had-a-little-overcoat-9673",
  "lang": "en",
  "title": "Joseph Had a Little Overcoat",
  "author": "Simms Taback",
  "publisher": "",
  "isbn": "9780670878550",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "가족",
   "유머",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "낡은 외투가 재킷이 되고, 조끼가 되고, 목도리가 되고, 단추가 돼요. 구멍 뚫린 책장을 넘기며 다음엔 무엇이 될지 맞혀 봐요.",
  "readAloud": "각 페이지의 구멍(die-cut)을 손가락으로 짚으며 \"다음엔 뭐가 될까?\" 하고 아이와 함께 예측해 보세요!",
  "cover": {
   "emoji": "🧥",
   "palette": [
    "#C0392B",
    "#F5CBA7"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-there-was-an-old-lady-who-swallo-96b6",
  "lang": "en",
  "title": "There Was an Old Lady Who Swallowed a Fly",
  "author": "Simms Taback",
  "publisher": "",
  "isbn": "9780670869398",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "동물",
   "환상",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "파리를 꿀꺽 삼킨 할머니가 파리를 잡으려고 거미, 새, 고양이…점점 더 큰 동물을 계속 삼켜 가는 유쾌한 누적식 그림책이에요. 심스 태백의 알록달록한 콜라주 그림과 반복되는 노래 가사가 아이들의 웃음을 터뜨려요.",
  "readAloud": "동물이 나올 때마다 아이와 함께 \"삼켰네, 삼켰네!\" 후렴을 크게 따라 부르며 읽어 보세요.",
  "cover": {
   "emoji": "🪰",
   "palette": [
    "#F4A300",
    "#6DBF67"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-smoky-night-9bfb",
  "lang": "en",
  "title": "Smoky Night",
  "author": "Eve Bunting & David Diaz",
  "publisher": "",
  "isbn": "9780152699543",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족",
   "일상",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "폭동이 일어난 밤, 불길과 혼란 속에서 한 소년이 이웃과 화해하고 함께하는 법을 배우는 감동적인 이야기예요.",
  "readAloud": "그림 속 콜라주 배경을 손가락으로 짚으며 \"이 밤에 어떤 기분이 들어?\" 하고 함께 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🔥",
   "palette": [
    "#1A1A2E",
    "#E07B39"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-grandfather-s-journey-3c8d",
  "lang": "en",
  "title": "Grandfather's Journey",
  "author": "Allen Say",
  "publisher": "",
  "isbn": "9780395570357",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "모험",
   "자연",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "일본과 미국 사이에서 두 나라 모두를 그리워했던 할아버지의 삶을 통해, 고향과 사랑하는 사람에 대한 그리움이 얼마나 깊고 아름다운 감정인지 조용히 전해 줘요.",
  "readAloud": "각 장면의 수채화 그림을 충분히 감상하며 천천히 읽어 주세요. 읽은 후 \"네가 가장 가고 싶은 곳은 어디야?\"라고 물어보면 좋아요.",
  "cover": {
   "emoji": "🚢",
   "palette": [
    "#C8A97A",
    "#4A7FA5"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-tar-beach-83e6",
  "lang": "en",
  "title": "Tar Beach",
  "author": "Faith Ringgold",
  "publisher": "",
  "isbn": "9780517580301",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "모험",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "할렘의 옥상(타르 비치)에서 별빛 아래 누운 소녀 카시가 꿈속에서 도시 위를 자유롭게 날아오르며 가족을 위한 더 나은 세상을 꿈꾸는 이야기로, 페이스 링골드의 퀼트 아트가 그대로 살아 숨 쉬는 아름다운 그림책이에요.",
  "readAloud": "책을 읽으며 \"네가 하늘을 날 수 있다면 어디로 가고 싶어?\" 라고 아이에게 물어보세요.",
  "cover": {
   "emoji": "🌃",
   "palette": [
    "#1B2A4A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-lon-po-po-1acf",
  "lang": "en",
  "title": "Lon Po Po",
  "author": "Ed Young",
  "publisher": "",
  "isbn": "9780399216190",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "동물",
   "가족",
   "모험"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "topics": [
   "무서운"
  ],
  "blurb": "할머니로 변장한 늑대에 맞서 세 자매가 꾀를 내는, 중국에서 전해 온 빨간 모자 이야기예요. 1990년 칼데콧 메달을 받았고 그림이 꽤 으스스해요.",
  "readAloud": "늑대의 목소리와 아이들의 목소리를 달리 연기하며 읽어주면 긴장감과 재미가 두 배!",
  "cover": {
   "emoji": "🐺",
   "palette": [
    "#2E4A1E",
    "#C8A96E"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-why-mosquitoes-buzz-in-people-s--3240",
  "lang": "en",
  "title": "Why Mosquitoes Buzz in People's Ears",
  "author": "Verna Aardema & Leo and Diane Dillon",
  "publisher": "",
  "isbn": "9780803760899",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "자연",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "모기의 작은 거짓말 하나가 동물들 사이에 연쇄 소동을 일으키는 서아프리카 전래 이야기로, 1976년 칼데콧 메달을 수상한 아름다운 그림책이에요.",
  "readAloud": "각 동물이 등장할 때마다 흉내 내는 소리(의성어)를 아이와 함께 크게 따라 말해 보세요!",
  "cover": {
   "emoji": "🦟",
   "palette": [
    "#E8A838",
    "#2E6B3E"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-madeline-s-rescue-889b",
  "lang": "en",
  "title": "Madeline's Rescue",
  "author": "Ludwig Bemelmans",
  "publisher": "",
  "isbn": "9780812428032",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "모험",
   "가족",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "용감한 소녀 마들린이 강에 빠졌다가 개에게 구조되면서 시작되는 따뜻한 우정 이야기로, 1954년 칼데콧 메달을 수상한 고전 그림책이에요.",
  "readAloud": "운율감 있는 영어 원문을 리듬에 맞춰 노래하듯 읽어 주면 아이가 훨씬 재미있어해요!",
  "cover": {
   "emoji": "🐕",
   "palette": [
    "#C8102E",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-madeline-d47e",
  "lang": "en",
  "title": "Madeline",
  "author": "Ludwig Bemelmans",
  "publisher": "",
  "isbn": "9780670445806",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "일상",
   "가족",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "파리의 기숙학교에 사는 작은 소녀 마들린은 겁이 없고 씩씩하게 온갖 모험을 헤쳐 나가요. 맹장 수술이라는 무서운 경험도 마들린에게는 신나는 이야기가 돼요!",
  "readAloud": "운율감 있는 영어 문장이라 리듬을 살려 노래하듯 읽어 주면 아이들이 더 즐거워해요.",
  "cover": {
   "emoji": "👒",
   "palette": [
    "#F5C518",
    "#C0392B"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-chicka-chicka-boom-boom-a96f",
  "lang": "en",
  "title": "Chicka Chicka Boom Boom",
  "author": "Bill Martin Jr. & John Archambault",
  "publisher": "",
  "isbn": "9780671679491",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "유머",
   "자연"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "알파벳 26글자가 하나씩 코코넛 나무 위로 올라가는 유쾌한 이야기로, 신나는 리듬과 반복 문장 덕분에 영어 알파벳을 자연스럽게 익힐 수 있어요.",
  "readAloud": "\"Chicka chicka boom boom!\" 후렴구를 아이와 함께 크게 따라 외치며 리듬감을 살려 읽어 보세요!",
  "cover": {
   "emoji": "🌴",
   "palette": [
    "#E8A020",
    "#3DAA5C"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-polar-bear-polar-bear-what-do-yo-3652",
  "lang": "en",
  "title": "Polar Bear, Polar Bear, What Do You Hear?",
  "author": "Bill Martin Jr. & Eric Carle",
  "publisher": "",
  "isbn": "9780805053883",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "숫자/글자",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "북극곰부터 공작새까지, 동물들이 내는 소리를 리듬감 넘치는 반복 구조로 배울 수 있는 감각적인 그림책이에요.",
  "readAloud": "각 동물 소리를 직접 흉내 내며 읽어 주면 아이가 더욱 신나게 참여해요!",
  "cover": {
   "emoji": "🐻‍❄️",
   "palette": [
    "#FFFFFF",
    "#1A6FAF"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-mitten-c101",
  "lang": "en",
  "title": "The Mitten",
  "author": "Jan Brett",
  "publisher": "",
  "isbn": "9780399219207",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "자연",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "눈 속에 떨어진 하얀 벙어리장갑 안으로 동물들이 하나둘 비집고 들어오는 유쾌한 이야기로, 잰 브렛의 섬세하고 아름다운 그림이 매 페이지를 풍성하게 채워 줘요.",
  "readAloud": "동물이 새로 등장할 때마다 \"다음엔 누가 들어올까?\" 하고 아이에게 먼저 물어보세요!",
  "cover": {
   "emoji": "🧤",
   "palette": [
    "#FFFFFF",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-frederick-b6ce",
  "lang": "en",
  "title": "Frederick",
  "author": "Leo Lionni",
  "publisher": "",
  "isbn": "9780394826141",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "자연",
   "친구"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "겨울을 앞두고 동료 들쥐들이 먹이를 모으는 동안, 프레데릭은 햇살·색깔·이야기를 모아요. 상상력과 예술이 삶을 얼마나 풍요롭게 하는지를 따뜻하게 일깨워 주는 고전 그림책이에요.",
  "readAloud": "\"너는 왜 일 안 해?\" 대목에서 아이와 함께 프레데릭이 모은 것들이 무엇인지 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🐭",
   "palette": [
    "#A8B5A2",
    "#E8D9B0"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-swimmy-298b",
  "lang": "en",
  "title": "Swimmy",
  "author": "Leo Lionni",
  "publisher": "",
  "isbn": "9780394817132",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "모험",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "혼자서는 작고 약한 물고기들이 힘을 합쳐 커다란 물고기 모양을 이루는 이야기로, 협동과 용기의 소중함을 아름다운 그림과 함께 전해 줘요.",
  "readAloud": "아이와 함께 \"우리가 힘을 합치면 어떤 일이 생길까?\" 질문을 던지며 읽어보세요.",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#1A6B8A",
    "#E8424A"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-little-blue-and-little-yellow-9d41",
  "lang": "en",
  "title": "Little Blue and Little Yellow",
  "author": "Leo Lionni",
  "publisher": "",
  "isbn": "9780688132859",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "감정",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "blurb": "파란 동그라미와 노란 동그라미가 서로 꼭 껴안자 초록색이 되어버리는, 우정과 색깔의 신비를 동시에 담은 사랑스러운 이야기예요.",
  "readAloud": "두 색깔이 합쳐지는 장면에서 아이와 함께 \"빨강+노랑=?\" 처럼 다른 색 혼합도 직접 맞혀 보세요!",
  "cover": {
   "emoji": "🔵",
   "palette": [
    "#4A90D9",
    "#F5E642"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-alexander-and-the-wind-up-mouse-4fcc",
  "lang": "en",
  "title": "Alexander and the Wind-Up Mouse",
  "author": "Leo Lionni",
  "publisher": "",
  "isbn": "9780394809144",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "동물",
   "감정",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "늘 쫓겨 다니는 생쥐 알렉산더는 사랑받는 태엽 쥐 윌리가 부러워요. 그런데 윌리가 버려질 위기에 놓이자 알렉산더가 소원을 빌어요.",
  "readAloud": "\"너는 어떤 친구가 되고 싶어?\" 하고 아이에게 물어보며 읽어 주세요.",
  "cover": {
   "emoji": "🐭",
   "palette": [
    "#7B9E6B",
    "#D97B4F"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-pancakes-for-breakfast-4680",
  "lang": "en",
  "title": "Pancakes for Breakfast",
  "author": "Tomie dePaola",
  "publisher": "",
  "isbn": "9781328710604",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "일상",
   "동물"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "팬케이크가 먹고 싶은 할머니가 재료를 하나하나 구해 아침을 준비하는 따뜻하고 소박한 이야기로, 글 없이 그림만으로도 이야기를 충분히 전달하는 독특한 그림책이에요.",
  "readAloud": "각 장면에서 \"다음엔 뭐가 필요할까?\" 하고 아이와 함께 그림을 짚으며 이야기를 만들어 보세요.",
  "cover": {
   "emoji": "🥞",
   "palette": [
    "#F5C842",
    "#D94F2B"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-strega-nona-157f",
  "lang": "en",
  "title": "Strega Nona",
  "author": "Tomie dePaola",
  "publisher": "",
  "isbn": "9780671666064",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "음식",
   "유머",
   "모험"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "마법의 파스타 냄비가 멈추지 않아 온 마을이 국수로 뒤덮일 위기에 처한다는 유쾌하고 따뜻한 이탈리아 민화풍 그림책으로, 욕심과 책임에 대한 교훈을 자연스럽게 전해요.",
  "readAloud": "\"버블, 버블, 파스타 냄비야~\" 주문을 함께 외치며 읽어 주세요!",
  "cover": {
   "emoji": "🍝",
   "palette": [
    "#C0392B",
    "#F5CBA7"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-tale-of-peter-rabbit-0bb3",
  "lang": "en",
  "title": "The Tale of Peter Rabbit",
  "author": "Beatrix Potter",
  "publisher": "",
  "isbn": "9780723247708",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "모험",
   "자연",
   "가족"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "말썽꾸러기 토끼 피터가 맥그리거 아저씨의 텃밭에 몰래 들어갔다가 쫓기는 짜릿한 모험 이야기로, 엄마의 따뜻한 품으로 돌아오는 결말이 마음을 포근하게 해 줘요.",
  "readAloud": "피터가 쫓길 때는 목소리를 높여 긴장감을 살리고, 마지막 장면에서는 차분하게 읽어 아이가 안도감을 느끼도록 해 보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#7BAE7F",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-the-tale-of-jemima-puddle-duck-235d",
  "lang": "en",
  "title": "The Tale of Jemima Puddle-Duck",
  "author": "Beatrix Potter",
  "publisher": "",
  "isbn": "9780723206002",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "모험"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "오리 제미마가 알을 품을 곳을 찾아 떠나는 여정에서 교활한 여우를 만나게 되는 이야기로, 순진함과 위험 속에서 살아남는 지혜를 따뜻하게 그려내요.",
  "readAloud": "여우의 말투를 달콤하고 의심스럽게 연기하며 읽어 주면 긴장감과 재미가 배가돼요!",
  "cover": {
   "emoji": "🦆",
   "palette": [
    "#a8c5a0",
    "#f5e6c8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-tale-of-benjamin-bunny-3f3b",
  "lang": "en",
  "title": "The Tale of Benjamin Bunny",
  "author": "Beatrix Potter",
  "publisher": "",
  "isbn": "9780723247739",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "모험",
   "가족",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "피터 래빗의 사촌 벤자민이 맥그리거 아저씨 정원에서 벌어지는 작은 모험을 통해 용기와 가족의 소중함을 느끼게 해주는 비어트릭스 포터의 사랑스러운 고전이에요.",
  "readAloud": "벤자민과 피터가 조마조마한 순간마다 아이에게 \"어떻게 하면 좋을까?\" 물으며 함께 이야기를 이어가 보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#8FBC8F",
    "#F5DEB3"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-the-tale-of-squirrel-nutkin-25c3",
  "lang": "en",
  "title": "The Tale of Squirrel Nutkin",
  "author": "Beatrix Potter",
  "publisher": "",
  "isbn": "9780723247715",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "모험",
   "유머"
  ],
  "mood": [
   "잔잔한",
   "웃긴"
  ],
  "blurb": "버릇없고 장난꾸러기 다람쥐 넛킨이 올빼미 할아버지에게 수수께끼를 던지며 벌어지는 유쾌한 이야기예요. 말썽을 부리다 꼬리를 잃을 뻔한 넛킨을 통해 예의와 결과에 대해 자연스럽게 생각해 볼 수 있어요.",
  "readAloud": "수수께끼 부분에서 아이와 함께 답을 맞혀 보며 읽으면 더욱 재미있어요!",
  "cover": {
   "emoji": "🐿️",
   "palette": [
    "#D2691E",
    "#4E7C3F"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-the-tale-of-mrs-tiggy-winkle-46db",
  "lang": "en",
  "title": "The Tale of Mrs. Tiggy-Winkle",
  "author": "Beatrix Potter",
  "publisher": "",
  "isbn": "9780723267751",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "일상",
   "환상",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "작은 고슴도치 세탁부 티기-윙클 아주머니의 아늑한 집을 배경으로, 잃어버린 손수건을 찾아 나선 루시의 포근하고 사랑스러운 모험 이야기예요.",
  "readAloud": "티기-윙클 아주머니의 대사를 읽을 때 귀엽고 바삐 움직이는 목소리로 연기해 보세요!",
  "cover": {
   "emoji": "🦔",
   "palette": [
    "#6B8E5A",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-the-cat-in-the-hat-0361",
  "lang": "en",
  "title": "The Cat in the Hat",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394800011",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "환상",
   "일상",
   "친구"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "topics": [
   "고양이"
  ],
  "blurb": "비 오는 지루한 날, 커다란 모자를 쓴 수상한 고양이가 나타나 집 안을 온통 뒤집어 놓는 엉뚱하고 유쾌한 이야기예요!",
  "readAloud": "고양이의 대사를 과장된 목소리로 읽어 주면 아이들이 더욱 신나게 즐길 수 있어요.",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#E63946",
    "#F1FAEE"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-the-lorax-927d",
  "lang": "en",
  "title": "The Lorax",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394823379",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "환상",
   "동물",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "blurb": "로락스라는 작은 수호자가 나무와 동물들을 지키기 위해 목소리를 높이는 이야기로, 환경을 소중히 여기는 마음을 자연스럽게 심어 줘요.",
  "readAloud": "나무가 하나씩 사라질 때마다 아이에게 \"우리가 할 수 있는 일은 뭐가 있을까?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🌳",
   "palette": [
    "#F4A636",
    "#5B8A3C"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-green-eggs-and-ham-191d",
  "lang": "en",
  "title": "Green Eggs and Ham",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394800165",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "유머",
   "감정",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "편식"
  ],
  "blurb": "\"싫어요, 먹기 싫다고요!\" 고집쟁이 주인공이 초록 달걀과 햄을 맛보기까지 벌어지는 유쾌한 설득 대작전, 새로운 것에 도전하는 용기를 웃음으로 가르쳐 주는 닥터 수스의 고전이에요.",
  "readAloud": "Sam-I-Am의 신나는 반복 대사를 아이와 번갈아 읽으며 목소리를 과장되게 바꿔 보세요!",
  "cover": {
   "emoji": "🍳",
   "palette": [
    "#6DBF67",
    "#F7E03C"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-how-the-grinch-stole-christmas-d5ae",
  "lang": "en",
  "title": "How the Grinch Stole Christmas!",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394800790",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "환상",
   "가족",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "크리스마스"
  ],
  "blurb": "크리스마스를 빼앗으려던 심술쟁이 그린치가 결국 사랑의 진정한 의미를 깨닫는 이야기로, 명절의 따뜻한 정신을 유쾌하게 전해요.",
  "readAloud": "그린치의 심술궂은 표정을 흉내 내며 읽다가, 마지막 장면에서는 목소리를 부드럽게 바꿔 보세요!",
  "cover": {
   "emoji": "🎄",
   "palette": [
    "#2E7D32",
    "#C62828"
   ]
  },
  "source": "curated",
  "quality": 1
 },
 {
  "id": "en-oh-the-places-you-ll-go-62e1",
  "lang": "en",
  "title": "Oh, the Places You'll Go!",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780679805274",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "감정",
   "환상",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "넓고 넓은 세상으로 나아가는 어린이에게 보내는 따뜻한 응원가로, 인생의 오르막과 내리막을 유쾌한 그림과 리듬감 넘치는 글로 담아냈어요. 졸업·입학 등 새 출발을 앞둔 아이에게 꼭 선물하고 싶은 책이에요.",
  "readAloud": "리듬과 라임이 살아있으니 목소리를 크게 높였다 낮추며 신나게 읽어 주세요!",
  "cover": {
   "emoji": "🎈",
   "palette": [
    "#F7C948",
    "#E8453C"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-one-fish-two-fish-red-fish-blue--487f",
  "lang": "en",
  "title": "One Fish Two Fish Red Fish Blue Fish",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394800134",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "동물",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "빨간 물고기, 파란 물고기, 하나, 둘… 닥터 수스 특유의 신나는 라임과 엉뚱한 그림으로 숫자·색깔·반대말을 자연스럽게 익힐 수 있는 클래식 그림책이에요.",
  "readAloud": "물고기 색깔과 숫자를 아이와 번갈아 외치며 읽으면 더 신나요!",
  "cover": {
   "emoji": "🐟",
   "palette": [
    "#E83B2A",
    "#2A6DB5"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-horton-hears-a-who-9743",
  "lang": "en",
  "title": "Horton Hears a Who!",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394800783",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "감정",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "코끼리 호튼은 먼지 한 톨 위에 작은 생명체들이 살고 있다는 것을 발견하고, 아무도 믿어주지 않아도 끝까지 그들을 지켜내요. \"아무리 작아도 생명은 소중하다\"는 따뜻한 메시지를 전하는 닥터 수스의 고전이에요.",
  "readAloud": "호튼이 \"A person's a person, no matter how small!\"을 외칠 때 아이와 함께 힘차게 따라 읽어 보세요!",
  "cover": {
   "emoji": "🐘",
   "palette": [
    "#F4A623",
    "#5B8CDB"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-fox-in-socks-c5e8",
  "lang": "en",
  "title": "Fox in Socks",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394800387",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "동물",
   "일상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "양말 신은 여우가 점점 빨라지는 말장난으로 독자를 웃음의 소용돌이로 끌어들이는 닥터 수스의 대표 언어 유희 그림책이에요. 빠르게 소리 내어 읽다 보면 혀가 꼬이는 재미가 폭발해요!",
  "readAloud": "처음엔 천천히, 점점 빠르게 읽으며 아이와 '혀 꼬이기' 대결을 해 보세요!",
  "cover": {
   "emoji": "🦊",
   "palette": [
    "#E8392A",
    "#F5F0E8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-knuffle-bunny-too-caaa",
  "lang": "en",
  "title": "Knuffle Bunny Too",
  "author": "Mo Willems",
  "publisher": "",
  "isbn": "9781423102991",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "등원"
  ],
  "blurb": "트릭시는 학교에서 자신만의 특별한 인형 너플 버니가 있다고 자랑했지만, 친구 소냐도 똑같은 너플 버니를 가지고 있다는 걸 발견하게 돼요! 작은 오해와 뒤바뀐 인형을 둘러싼 유쾌하고 따뜻한 우정 이야기예요.",
  "readAloud": "인형이 바뀐 장면에서 아이에게 \"네가 트릭시라면 어떤 기분일까?\" 물어보며 감정을 이야기해 보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#F4C842",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-knuffle-bunny-free-b2c3",
  "lang": "en",
  "title": "Knuffle Bunny Free",
  "author": "Mo Willems",
  "publisher": "",
  "isbn": "9780061929571",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "친구",
   "모험",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "이별"
  ],
  "blurb": "트릭시가 사랑하는 인형 너플 버니와 작별을 고하는 이야기로, 성장하며 소중한 것을 나눌 줄 알게 되는 따뜻한 감동을 전해요.",
  "readAloud": "트릭시가 너플 버니를 보내주는 장면에서 아이에게 \"네가 가장 소중한 것을 친구에게 줄 수 있을까?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#f5e6c8",
    "#4a90d9"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-the-pigeon-finds-a-hot-dog-19de",
  "lang": "en",
  "title": "The Pigeon Finds a Hot Dog!",
  "author": "Mo Willems",
  "publisher": "",
  "isbn": "9780786818693",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "음식",
   "감정",
   "동물"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "핫도그를 발견한 비둘기가 막 먹으려는데, 아기 오리가 자꾸만 물어봐요. “그거 무슨 맛이야?” 나눠 먹게 되기까지의 대화가 웃겨요.",
  "readAloud": "비둘기의 대사를 과장되게 읽어 주면 아이들이 배꼽을 잡아요, \"냠냠냠\" 씹는 소리도 함께!",
  "cover": {
   "emoji": "🌭",
   "palette": [
    "#F7C948",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-don-t-let-the-pigeon-stay-up-lat-5d13",
  "lang": "en",
  "title": "Don't Let the Pigeon Stay Up Late!",
  "author": "Mo Willems",
  "publisher": "",
  "isbn": "9781406308129",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "잠자리",
   "유머",
   "감정",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "비둘기가 온갖 핑계를 대며 잠자리에 들기 싫다고 떼를 쓰는 모습이 너무 사랑스럽고 웃겨서, 읽는 어른도 아이도 함께 빵 터지게 만드는 책이에요!",
  "readAloud": "비둘기의 대사를 최대한 칭얼대는 목소리로 읽어 주면 아이가 더 신나게 반응해요!",
  "cover": {
   "emoji": "🐦",
   "palette": [
    "#F7C948",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-there-is-a-bird-on-your-head-86c7",
  "lang": "en",
  "title": "There Is a Bird on Your Head!",
  "author": "Mo Willems",
  "publisher": "",
  "isbn": "9781423106869",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "감정",
   "친구"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "코끼리 제럴드의 머리 위에 새가 둥지를 틀면서 벌어지는 황당하고 유쾌한 소동! 친한 친구 피기와 함께 문제를 해결해 나가는 과정이 웃음을 터뜨리게 해요.",
  "readAloud": "제럴드의 당황한 표정을 따라 하며 \"머리 위에 새가 있대!\" 하고 같이 외쳐 보세요.",
  "cover": {
   "emoji": "🐦",
   "palette": [
    "#F5E642",
    "#A8D8EA"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-we-are-in-a-book-fcec",
  "lang": "en",
  "title": "We Are in a Book!",
  "author": "Mo Willems",
  "publisher": "",
  "isbn": "9781423133087",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "감정",
   "친구",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "코끼리 제럴드와 돼지 피기가 자신들이 책 속에 있다는 사실을 발견하고 독자를 향해 말을 거는, 메타픽션의 재미가 넘치는 유쾌한 이야기예요!",
  "readAloud": "아이와 함께 제럴드·피기의 대사를 실감 나게 따라 읽으며, \"바나나!\"를 외치는 장면에서 크게 소리쳐 보세요!",
  "cover": {
   "emoji": "🐘",
   "palette": [
    "#F9E04B",
    "#F4A03A"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-waiting-is-not-easy-6677",
  "lang": "en",
  "title": "Waiting Is Not Easy!",
  "author": "Mo Willems",
  "publisher": "",
  "isbn": "9781423199571",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "친구",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "제럴드가 기다리기 너무 힘들다고 투덜댈 때, 피기는 끝까지 기다리면 얼마나 멋진 일이 생기는지 보여 줘요. 기다림의 가치를 유쾌하게 배울 수 있는 책이에요.",
  "readAloud": "제럴드의 투덜거리는 대사를 과장되게 읽어 주면 아이가 더 깔깔 웃어요!",
  "cover": {
   "emoji": "🐘",
   "palette": [
    "#F7C948",
    "#E8F5E9"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-stuck-3944",
  "lang": "en",
  "title": "Stuck",
  "author": "Oliver Jeffers",
  "publisher": "",
  "isbn": "9780399257377",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "모험",
   "일상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "나무에 걸린 연을 떨어뜨리려고 플로이드가 신발을 던져요. 신발도 걸리고, 고양이도 걸리고, 사다리에 소방차까지! 던질수록 더 웃겨요.",
  "readAloud": "각 물건이 나무에 걸릴 때마다 아이와 함께 \"다음엔 뭐가 걸릴까?\" 예측 놀이를 해 보세요!",
  "cover": {
   "emoji": "🪁",
   "palette": [
    "#5B9BD5",
    "#F4A623"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-way-back-home-a913",
  "lang": "en",
  "title": "The Way Back Home",
  "author": "Oliver Jeffers",
  "publisher": "",
  "isbn": "9780399250743",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "우주",
   "친구",
   "탈것"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "어느 날 비행기를 타고 하늘 높이 날아오른 소년이 달에 홀로 고립되고, 그곳에서 만난 외계인 친구와 힘을 합쳐 각자의 집으로 돌아가는 길을 찾는 따뜻한 우정 이야기예요.",
  "readAloud": "\"집에 돌아가고 싶을 때 어떤 기분인지\" 아이와 함께 이야기 나누며 읽어 보세요.",
  "cover": {
   "emoji": "🚀",
   "palette": [
    "#1B2A4A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-here-we-are-notes-for-living-on--05d9",
  "lang": "en",
  "title": "Here We Are: Notes for Living on Planet Earth",
  "author": "Oliver Jeffers",
  "publisher": "",
  "isbn": "9780399167898",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "가족",
   "일상",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "아빠가 갓 태어난 아이에게 지구라는 별에서 살아가는 법을 다정하게 알려주는 그림책으로, 우리가 사는 세상의 경이로움과 서로를 돌봐야 한다는 따뜻한 메시지를 담고 있어요.",
  "readAloud": "각 페이지에서 \"이건 뭐야?\" 하고 아이에게 먼저 물어보며 함께 지구를 탐험하듯 읽어보세요.",
  "cover": {
   "emoji": "🌍",
   "palette": [
    "#89C4E1",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-this-moose-belongs-to-me-fc5d",
  "lang": "en",
  "title": "This Moose Belongs to Me",
  "author": "Oliver Jeffers",
  "publisher": "",
  "isbn": "9780399161032",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "친구",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "자기 규칙을 철저히 따르는 소년 윌프레드는 커다란 무스가 자기 것이라고 굳게 믿지만, 무스는 전혀 다른 생각인 것 같아요! 소유와 우정의 의미를 유쾌하게 풀어낸 그림책이에요.",
  "readAloud": "\"무스의 규칙\"과 \"윌프레드의 규칙\"을 번갈아 읽어 주며 아이와 함께 누구 말이 맞는지 이야기해 보세요.",
  "cover": {
   "emoji": "🫎",
   "palette": [
    "#c8dbe8",
    "#a0522d"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-jolly-postman-e318",
  "lang": "en",
  "title": "The Jolly Postman",
  "author": "Janet & Allan Ahlberg",
  "publisher": "",
  "isbn": "9780316126441",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "친구",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "유쾌한 우체부 아저씨가 동화 속 주인공들, 아기돼지 삼형제, 신데렐라, 마녀 할머니, 에게 편지와 엽서를 배달하는 이야기로, 책 속에 실제로 꺼내 볼 수 있는 편지가 봉투째 들어 있어 읽는 재미가 두 배예요!",
  "readAloud": "봉투에서 편지를 직접 꺼내 아이가 소리 내어 읽게 해 주세요, 우편배달부 놀이로 이어지면 더욱 신나요!",
  "cover": {
   "emoji": "✉️",
   "palette": [
    "#F4A623",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-peepo-d891",
  "lang": "en",
  "title": "Peepo!",
  "author": "Janet & Allan Ahlberg",
  "publisher": "",
  "isbn": "9780670871766",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "가족",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "아기의 눈에 비친 하루를 동그란 구멍으로 들여다봐요. 전쟁 시절 영국 가정의 살림살이가 그림 가득하고, 되풀이되는 “Peepo!”가 까꿍 놀이 같아요.",
  "readAloud": "구멍이 나올 때마다 \"Peepo!\" 하고 외치며 다음 장면을 함께 맞혀 보세요.",
  "cover": {
   "emoji": "👶",
   "palette": [
    "#F5E6C8",
    "#8B6F47"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-funnybones-a58d",
  "lang": "en",
  "title": "Funnybones",
  "author": "Janet & Allan Ahlberg",
  "publisher": "",
  "isbn": "9780140566925",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "환상",
   "일상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "해골 가족이 밤마다 도시를 누비며 벌이는 유쾌하고 엉뚱한 소동! 무서울 것 같지만 웃음이 먼저 터지는 이야기예요.",
  "readAloud": "해골 흉내를 내며 \"덜컹덜컹\" 소리를 같이 내보세요, 아이들이 까르르 웃을 거예요!",
  "cover": {
   "emoji": "💀",
   "palette": [
    "#1a1a2e",
    "#f5f0e8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-baby-s-catalogue-cad7",
  "lang": "en",
  "title": "The Baby's Catalogue",
  "author": "Janet & Allan Ahlberg",
  "publisher": "",
  "isbn": "9780140503852",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "가족",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "아기의 하루를 가득 채우는 모든 것들, 아침밥, 장난감, 낮잠, 목욕, 을 카탈로그처럼 나열하며 아기와 가족의 일상을 사랑스럽게 담아낸 책이에요.",
  "readAloud": "페이지마다 그림 속 사물을 손가락으로 짚어 가며 아이와 함께 이름을 말해 보세요.",
  "cover": {
   "emoji": "👶",
   "palette": [
    "#F9E4B7",
    "#A8D8A8"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-the-mixed-up-chameleon-684c",
  "lang": "en",
  "title": "The Mixed-Up Chameleon",
  "author": "Eric Carle",
  "publisher": "",
  "isbn": "9780064431620",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "지루한 카멜레온이 다른 동물들의 모습을 하나씩 갖고 싶어 하다가 결국 자기 자신이 최고임을 깨닫는 유쾌하고 따뜻한 이야기예요.",
  "readAloud": "각 동물 이름을 읽을 때 그 동물 소리나 몸짓을 함께 흉내 내며 읽으면 훨씬 재미있어요!",
  "cover": {
   "emoji": "🦎",
   "palette": [
    "#E63B2E",
    "#4BAF4F"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-grouchy-ladybug-dfb2",
  "lang": "en",
  "title": "The Grouchy Ladybug",
  "author": "Eric Carle",
  "publisher": "",
  "isbn": "9780064434508",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "화",
   "곤충"
  ],
  "blurb": "아침부터 싸움을 걸며 돌아다니던 심술쟁이 무당벌레가 하루 종일 다양한 동물들을 만나고 나서야 나눔과 친절의 소중함을 깨닫는 이야기예요.",
  "readAloud": "시간이 바뀌는 장면마다 \"지금 몇 시예요?\" 하고 물어보며 시계 읽기를 함께 해보세요!",
  "cover": {
   "emoji": "🐞",
   "palette": [
    "#E83B2A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-from-head-to-toe-3416",
  "lang": "en",
  "title": "From Head to Toe",
  "author": "Eric Carle",
  "publisher": "",
  "isbn": "9780064435963",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "일상",
   "숫자/글자"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "기린, 펭귄, 원숭이 등 다양한 동물들의 몸짓을 따라 하며 신체 부위와 움직임을 즐겁게 익히는 에릭 칼의 인터랙티브 그림책이에요.",
  "readAloud": "\"나도 할 수 있어요!\" 대사가 나올 때마다 아이가 직접 동물 동작을 따라 하게 해 보세요!",
  "cover": {
   "emoji": "🦒",
   "palette": [
    "#F5A623",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-papa-please-get-the-moon-for-me-311d",
  "lang": "en",
  "title": "Papa, Please Get the Moon for Me",
  "author": "Eric Carle",
  "publisher": "",
  "isbn": "9780887080265",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "환상",
   "자연",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "달을 갖고 싶다는 딸을 위해 아빠가 사다리를 타고 하늘 끝까지 올라가 달을 따다 주는, 아빠의 한없는 사랑을 담은 그림책이에요. 에릭 칼 특유의 콜라주 일러스트와 펼쳐지는 특대 페이지가 아이들의 눈과 마음을 사로잡아요.",
  "readAloud": "달이 점점 커졌다 작아지는 페이지를 펼칠 때 \"우와!\" 하며 함께 탄성을 질러 보세요.",
  "cover": {
   "emoji": "🌕",
   "palette": [
    "#1B2A6B",
    "#F5C518"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-a-house-for-hermit-crab-d1bd",
  "lang": "en",
  "title": "A House for Hermit Crab",
  "author": "Eric Carle",
  "publisher": "",
  "isbn": "9780887080562",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "일상",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "바다"
  ],
  "blurb": "껍데기가 작아진 소라게가 새 집을 찾아 꾸며 나가는 이야기로, 성장과 변화에 대한 두려움을 자연스럽게 극복하는 모습을 담았어요.",
  "readAloud": "각 달마다 새로운 친구가 등장할 때 \"다음엔 누가 올까?\" 하고 함께 예측해 보세요!",
  "cover": {
   "emoji": "🐚",
   "palette": [
    "#F4A460",
    "#4682B4"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-chicka-chicka-1-2-3-0cdf",
  "lang": "en",
  "title": "Chicka Chicka 1, 2, 3",
  "author": "Bill Martin Jr. & Michael Sampson",
  "publisher": "",
  "isbn": "9780689858819",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "유머",
   "동물",
   "일상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "숫자 1부터 100까지가 사과나무에 올라가려고 아옹다옹 모여드는 유쾌한 이야기로, 신나는 리듬감 속에 숫자 개념을 자연스럽게 익힐 수 있어요.",
  "readAloud": "숫자가 나올 때마다 아이와 함께 손가락으로 세어 보며 큰 소리로 따라 읽어 보세요!",
  "cover": {
   "emoji": "🔢",
   "palette": [
    "#F4A623",
    "#4CAF50"
   ]
  },
  "source": "curated",
  "quality": 0.72
 },
 {
  "id": "en-the-going-to-bed-book-5ebf",
  "lang": "en",
  "title": "The Going to Bed Book",
  "author": "Sandra Boynton",
  "publisher": "",
  "isbn": "9780671449025",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "잠자리",
   "동물",
   "일상"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "배 위에 사는 온갖 동물 친구들이 목욕하고, 운동하고, 이를 닦은 뒤 포근하게 잠자리에 드는 이야기로, 아이의 취침 루틴을 유쾌하고 사랑스럽게 담아낸 보드북이에요.",
  "readAloud": "\"잘 자요~\" 페이지에서 목소리를 낮게 속삭이듯 읽어 주세요.",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#1B3A5C",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-moo-baa-la-la-la-eb6c",
  "lang": "en",
  "title": "Moo, Baa, La La La!",
  "author": "Sandra Boynton",
  "publisher": "",
  "isbn": "9780671449018",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "유머",
   "숫자/글자"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "소, 양, 돼지… 동물 친구들의 울음소리를 신나게 따라 하다 보면 어느새 책 한 권이 끝! 샌드라 보인턴 특유의 유쾌한 그림과 리듬감 넘치는 문장이 아기의 귀와 눈을 사로잡는 스테디셀러 보드북이에요.",
  "readAloud": "각 동물이 나올 때 울음소리를 과장되게 흉내 내며 읽어 주면 아이가 깔깔 웃으며 따라 해요!",
  "cover": {
   "emoji": "🐄",
   "palette": [
    "#F5E642",
    "#F4A243"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-but-not-the-hippopotamus-b3b8",
  "lang": "en",
  "title": "But Not the Hippopotamus",
  "author": "Sandra Boynton",
  "publisher": "",
  "isbn": "9780671449049",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "감정",
   "친구",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "다른 동물 친구들이 신나게 어울리는 동안 혼자 멀찍이 서 있던 하마가 마침내 초대를 받는 이야기로, 소외감과 어울림의 기쁨을 유쾌하게 담아냈어요.",
  "readAloud": "하마가 초대받는 장면에서 아이와 함께 \"야호!\" 하고 크게 소리쳐 보세요!",
  "cover": {
   "emoji": "🦛",
   "palette": [
    "#C94B7B",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-barnyard-dance-bc51",
  "lang": "en",
  "title": "Barnyard Dance!",
  "author": "Sandra Boynton",
  "publisher": "",
  "isbn": "9781563054426",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "헛간 동물들이 신나는 음악에 맞춰 춤을 추는 유쾌한 보드북으로, 리듬감 넘치는 문장이 아이의 귀를 사로잡아요!",
  "readAloud": "노래하듯 리듬을 살려 읽어 주고, \"Stomp!\", \"Bow!\" 같은 동작을 아이와 함께 몸으로 따라 해 보세요.",
  "cover": {
   "emoji": "🐄",
   "palette": [
    "#F4A623",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-blue-hat-green-hat-93dd",
  "lang": "en",
  "title": "Blue Hat, Green Hat",
  "author": "Sandra Boynton",
  "publisher": "",
  "isbn": "9780671493202",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "숫자/글자",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "모자, 바지, 스웨터… 동물 친구들이 옷을 입는데, 칠면조 한 마리가 번번이 엉뚱하게 걸쳐 입어 웃음을 자아내요! 색깔과 옷 이름을 자연스럽게 익힐 수 있는 샌드라 보인턴의 유쾌한 보드북이에요.",
  "readAloud": "\"OOPS!\" 페이지에서 목소리를 크게 높여 읽어 주면 아이가 까르르 웃으며 더욱 집중해요.",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#4A90D9",
    "#6ABF69"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-snuggle-puppy-bff2",
  "lang": "en",
  "title": "Snuggle Puppy!",
  "author": "Sandra Boynton",
  "publisher": "",
  "isbn": "9780761130673",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "가족",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "엄마(또는 아빠)가 아기 강아지에게 사랑을 듬뿍 노래로 고백하는 책으로, 읽어 주면서 아이와 꼭 안아 주고 싶어지는 따스한 그림책이에요.",
  "readAloud": "노래처럼 리듬감 있게 읽어 주면서 \"꼭 안아줄게!\" 하며 아이를 껴안아 보세요!",
  "cover": {
   "emoji": "🐶",
   "palette": [
    "#F9E04B",
    "#F4A7B9"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-noisy-nora-14c4",
  "lang": "en",
  "title": "Noisy Nora",
  "author": "Rosemary Wells",
  "publisher": "",
  "isbn": "9780140567281",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "새동생"
  ],
  "blurb": "막내도 아니고 첫째도 아닌 둘째 노라는 늘 관심에서 밀려나는 느낌에 온갖 소동을 일으키지만, 결국 가족의 사랑을 확인하는 유쾌한 이야기예요.",
  "readAloud": "노라가 소란을 피우는 장면마다 목소리를 크게 높여 읽어 주면 아이가 깔깔 웃으며 더 집중해요.",
  "cover": {
   "emoji": "🐭",
   "palette": [
    "#E8C97A",
    "#C0D9E8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-yoko-cad7",
  "lang": "en",
  "title": "Yoko",
  "author": "Rosemary Wells",
  "publisher": "",
  "isbn": "9780439104722",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "친구",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "요코가 학교 점심시간에 싸 온 초밥 도시락이 친구들의 놀림감이 되지만, 결국 서로의 음식 문화를 이해하고 따뜻한 우정을 나누게 되는 이야기예요.",
  "readAloud": "요코가 도시락을 꺼낼 때 아이에게 \"너는 어떤 음식이 제일 좋아?\"라고 물어보며 자연스럽게 대화를 열어보세요.",
  "cover": {
   "emoji": "🍱",
   "palette": [
    "#F5C842",
    "#D94F3D"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-chicken-soup-with-rice-d57f",
  "lang": "en",
  "title": "Chicken Soup with Rice",
  "author": "Maurice Sendak",
  "publisher": "",
  "isbn": "9780064432535",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "숫자/글자",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "1월부터 12월까지, 어느 달이든 쌀을 넣은 닭고기 수프 한 그릇이면 좋다는 노래 같은 책이에요. 달 이름을 영어로 익히기 좋아요.",
  "readAloud": "각 달 페이지를 읽을 때 \"chicken soup with rice!\" 부분을 아이와 함께 합창해 보세요.",
  "cover": {
   "emoji": "🍲",
   "palette": [
    "#E83B2A",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-in-the-night-kitchen-c635",
  "lang": "en",
  "title": "In the Night Kitchen",
  "author": "Maurice Sendak",
  "publisher": "",
  "isbn": "9780064434362",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "음식",
   "잠자리",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "밤마다 잠든 사이 펼쳐지는 신나는 부엌 속 모험! 주인공 미키가 거대한 케이크 반죽 속으로 뛰어들며 꿈과 현실의 경계를 자유롭게 넘나드는 센닥 특유의 황홀한 환상 세계를 만나볼 수 있어요.",
  "readAloud": "반죽 속에 빠지는 장면에서 \"풍덩!\" 소리를 함께 크게 외치며 읽어 보세요!",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#F5C842",
    "#1A1A2E"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-outside-over-there-83d4",
  "lang": "en",
  "title": "Outside Over There",
  "author": "Maurice Sendak",
  "publisher": "",
  "isbn": "9780833528582",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "가족",
   "모험",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "topics": [
   "무서운"
  ],
  "blurb": "아빠가 바다로 떠난 사이 고블린들이 아기 동생을 데려가요. 언니 아이다가 뿔피리를 들고 동생을 찾으러 나서는, 조금 으스스하고 꿈 같은 이야기예요.",
  "readAloud": "읽기 전에 표지 그림을 함께 살펴보며 \"이 아이는 지금 어떤 기분일까?\" 질문으로 이야기를 열어보세요.",
  "cover": {
   "emoji": "🌕",
   "palette": [
    "#d4c27a",
    "#4a6741"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-planting-a-rainbow-7e1a",
  "lang": "en",
  "title": "Planting a Rainbow",
  "author": "Lois Ehlert",
  "publisher": "",
  "isbn": "9780152626105",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "blurb": "엄마와 아이가 함께 알뿌리를 심고 씨앗을 뿌려 무지개처럼 다채로운 꽃밭을 가꾸는 이야기로, 선명한 색채 그림과 함께 꽃 이름과 색깔을 자연스럽게 익힐 수 있어요.",
  "readAloud": "각 꽃 페이지에서 \"이 꽃은 무슨 색이야?\" 하고 물어보며 아이가 직접 색 이름을 맞혀보게 해보세요!",
  "cover": {
   "emoji": "🌈",
   "palette": [
    "#F4A300",
    "#6BBF4E"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-color-zoo-1cec",
  "lang": "en",
  "title": "Color Zoo",
  "author": "Lois Ehlert",
  "publisher": "",
  "isbn": "9780397322596",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "숫자/글자",
   "그림그리기"
  ],
  "mood": [
   "학습",
   "따뜻한"
  ],
  "blurb": "동물 얼굴 속에 숨어 있는 도형들을 찾아보세요! 선명한 색깔과 구멍 뚫린 페이지로 색깔과 모양을 동시에 배울 수 있는 감각적인 그림책이에요.",
  "readAloud": "페이지를 넘길 때마다 \"이 모양 이름이 뭐게?\" 하고 물어보며 아이가 직접 맞혀보게 해 주세요.",
  "cover": {
   "emoji": "🦁",
   "palette": [
    "#E83A2F",
    "#F5A623"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-growing-vegetable-soup-404d",
  "lang": "en",
  "title": "Growing Vegetable Soup",
  "author": "Lois Ehlert",
  "publisher": "",
  "isbn": "9780152325800",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "자연",
   "일상",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "topics": [
   "편식"
  ],
  "blurb": "아빠와 아이가 씨앗을 심고, 채소를 키우고, 직접 수프를 끓이기까지의 과정을 생생한 콜라주 그림으로 담은 책이에요. 텃밭 가꾸기의 즐거움과 먹거리가 자라는 신비를 아이의 눈높이에서 보여 줘요.",
  "readAloud": "채소 이름을 하나씩 짚어가며 읽고, 다 읽은 뒤 실제로 채소 수프를 함께 만들어 보세요!",
  "cover": {
   "emoji": "🥦",
   "palette": [
    "#4CAF50",
    "#FFF176"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-red-leaf-yellow-leaf-75ed",
  "lang": "en",
  "title": "Red Leaf, Yellow Leaf",
  "author": "Lois Ehlert",
  "publisher": "",
  "isbn": "9780152661977",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "단풍나무 한 그루가 씨앗에서 자라 마당에 뿌리내리기까지의 여정을 생생한 콜라주 그림으로 담아낸 책으로, 계절의 변화와 나무의 생애를 아이의 눈높이에서 아름답게 보여 줘요.",
  "readAloud": "책을 읽으며 창밖의 나무나 낙엽을 함께 관찰하고, \"이 잎은 무슨 색이야?\" 하고 물어보세요!",
  "cover": {
   "emoji": "🍂",
   "palette": [
    "#C0392B",
    "#F0A500"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-leaf-man-07eb",
  "lang": "en",
  "title": "Leaf Man",
  "author": "Lois Ehlert",
  "publisher": "",
  "isbn": "9780152053048",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "동물",
   "환상",
   "모험"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "알록달록 단풍잎들로 만들어진 '잎사귀 인간'이 바람을 타고 세상을 여행하는 이야기로, 실제 낙엽 콜라주 삽화가 자연의 아름다움을 생생하게 담아내요.",
  "readAloud": "책을 읽기 전에 직접 나뭇잎을 모아 함께 인물이나 동물 모양을 만들어 보세요!",
  "cover": {
   "emoji": "🍂",
   "palette": [
    "#D2691E",
    "#F4A460"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-napping-house-2f79",
  "lang": "en",
  "title": "The Napping House",
  "author": "Audrey Wood & Don Wood",
  "publisher": "",
  "isbn": "9780152567088",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "잠자리",
   "동물",
   "가족",
   "유머"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "비 내리는 날 할머니, 아이, 강아지, 고양이, 생쥐가 차례차례 포개어 낮잠을 자다가 작은 벼룩 한 마리에 의해 모두 와르르 깨어나는 유쾌한 이야기예요.",
  "readAloud": "등장인물이 하나씩 쌓일 때마다 목소리를 낮추다가, 벼룩이 등장하는 순간 깜짝 큰 소리로 읽어 주세요!",
  "cover": {
   "emoji": "😴",
   "palette": [
    "#7bafd4",
    "#f5e6c8"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-king-bidgood-s-in-the-bathtub-abf8",
  "lang": "en",
  "title": "King Bidgood's in the Bathtub",
  "author": "Audrey Wood & Don Wood",
  "publisher": "",
  "isbn": "9780152427306",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "환상",
   "일상",
   "가족"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "목욕"
  ],
  "blurb": "비드굿 왕이 욕조에서 나오지 않아요! 기사도 왕비도 신하도 모두 실패하는데, 누가 왕을 나오게 할 수 있을까요?",
  "readAloud": "각 장면마다 \"누가 왕을 욕조에서 꺼낼까요?\" 라고 물으며 아이가 다음을 예측하게 해 보세요!",
  "cover": {
   "emoji": "🛁",
   "palette": [
    "#3B6FA0",
    "#F4C842"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-quick-as-a-cricket-b2f6",
  "lang": "en",
  "title": "Quick as a Cricket",
  "author": "Audrey Wood & Don Wood",
  "publisher": "",
  "isbn": "9780859531511",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "귀뚜라미처럼 빠르고, 달팽이처럼 느리고… 다양한 동물에 자신을 빗대며 \"나는 이런 사람이야!\"라고 당당하게 외치는 자기표현과 자존감의 그림책이에요.",
  "readAloud": "동물 이름이 나올 때마다 아이와 함께 그 동물의 움직임을 몸으로 흉내 내며 읽어보세요!",
  "cover": {
   "emoji": "🦗",
   "palette": [
    "#F9E04B",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-little-mouse-the-red-ripe-st-45f2",
  "lang": "en",
  "title": "The Little Mouse, the Red Ripe Strawberry, and the Big Hungry Bear",
  "author": "Don Wood & Audrey Wood",
  "publisher": "",
  "isbn": "9780859533300",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "동물",
   "감정",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "작은 생쥐가 애써 딴 빨갛고 탐스러운 딸기를 배고픈 곰에게 빼앗기지 않으려고 안간힘을 쓰는 유쾌한 이야기로, 독자(화자)를 직접 끌어들이는 2인칭 서술이 읽는 재미를 두 배로 높여 줘요.",
  "readAloud": "화자가 아이에게 직접 말을 거는 장면에서 목소리를 낮추며 \"곰이 온대요, 쉿!\" 하고 속삭이듯 읽어주세요.",
  "cover": {
   "emoji": "🍓",
   "palette": [
    "#D72638",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-olivia-e56e",
  "lang": "en",
  "title": "Olivia",
  "author": "Ian Falconer",
  "publisher": "",
  "isbn": "9780689829536",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "일상",
   "감정",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "에너지 넘치는 꼬마 돼지 올리비아의 하루를 담은 책으로, 아이들이 자신만의 개성과 상상력을 마음껏 펼치는 모습을 유쾌하게 그려내요.",
  "readAloud": "올리비아가 \"지치게 만드는\" 장면에서 어른도 함께 과장된 표정을 지으며 읽으면 더 신나요!",
  "cover": {
   "emoji": "🐷",
   "palette": [
    "#E8474C",
    "#F5F0E8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-corduroy-17ba",
  "lang": "en",
  "title": "Corduroy",
  "author": "Don Freeman",
  "publisher": "",
  "isbn": "9780670241330",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "친구",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "백화점 선반 위에 홀로 앉아 새 주인을 기다리는 곰 인형 코듀로이가 마침내 진심 어린 친구를 만나는 감동적인 이야기예요.",
  "readAloud": "코듀로이가 단추를 잃어버린 장면에서 아이에게 \"네가 가장 소중한 물건은 뭐야?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🧸",
   "palette": [
    "#4B7A4A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-a-pocket-for-corduroy-912d",
  "lang": "en",
  "title": "A Pocket for Corduroy",
  "author": "Don Freeman",
  "publisher": "",
  "isbn": "9781984835772",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "친구",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "곰 인형 코듀로이가 자신만의 주머니를 찾아 세탁소를 탐험하는 이야기로, 소중한 친구와의 유대감을 따뜻하게 담아냈어요.",
  "readAloud": "코듀로이가 주머니를 찾을 때마다 \"여기 있을까?\" 하고 아이와 함께 두근두근 찾아보세요!",
  "cover": {
   "emoji": "🧸",
   "palette": [
    "#5B8CDB",
    "#F4C842"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-caps-for-sale-82ff",
  "lang": "en",
  "title": "Caps for Sale",
  "author": "Esphyr Slobodkina",
  "publisher": "",
  "isbn": "9780201091472",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "동물",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "모자 장수 아저씨가 나무 아래서 낮잠을 자는 사이, 원숭이들이 모자를 몽땅 훔쳐 달아나요! 과연 아저씨는 모자를 되찾을 수 있을까요?",
  "readAloud": "모자 색깔을 하나하나 큰 소리로 세어보고, 원숭이 흉내를 함께 내며 읽어보세요!",
  "cover": {
   "emoji": "🎩",
   "palette": [
    "#E8C07D",
    "#5B8CDB"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-harold-and-the-purple-crayon-e576",
  "lang": "en",
  "title": "Harold and the Purple Crayon",
  "author": "Crockett Johnson",
  "publisher": "",
  "isbn": "9780060229351",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "그림그리기",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "blurb": "꼬마 해럴드가 보라색 크레용 하나로 달도, 길도, 바다도 그리며 밤 산책을 해요. 그리는 것이 그대로 이야기가 돼요.",
  "readAloud": "아이와 함께 \"다음엔 뭘 그릴까?\" 물어보며 이야기를 이어 가 보세요!",
  "cover": {
   "emoji": "🖍️",
   "palette": [
    "#7B4FA6",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-carrot-seed-c427",
  "lang": "en",
  "title": "The Carrot Seed",
  "author": "Ruth Krauss & Crockett Johnson",
  "publisher": "",
  "isbn": "9780064432108",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "가족",
   "감정",
   "음식"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "아무도 자라지 않을 거라고 했지만, 꼬마 아이는 매일 씨앗에 물을 주고 돌봐요. 믿음과 끈기가 결국 작은 씨앗을 거대한 당근으로 피워내는 잔잔하고 감동적인 이야기예요.",
  "readAloud": "\"안 자란다고 했잖아\" 부분에서 가족 목소리를 흉내 내며 읽고, 마지막 장면에서 아이와 함께 크게 \"짜잔!\" 하고 외쳐 보세요.",
  "cover": {
   "emoji": "🥕",
   "palette": [
    "#F97316",
    "#A3C97A"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-if-you-give-a-mouse-a-cookie-261a",
  "lang": "en",
  "title": "If You Give a Mouse a Cookie",
  "author": "Laura Numeroff & Felicia Bond",
  "publisher": "",
  "isbn": "9780060245863",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "동물",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "쿠키 하나를 준 것뿐인데… 꼬리에 꼬리를 무는 생쥐의 끝없는 요구가 유쾌하고 사랑스러워요!",
  "readAloud": "생쥐가 무언가를 요구할 때마다 \"그 다음엔 뭘 달라고 할까?\" 하고 아이에게 먼저 예측하게 해 보세요.",
  "cover": {
   "emoji": "🍪",
   "palette": [
    "#F5C842",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-runaway-bunny-22b0",
  "lang": "en",
  "title": "The Runaway Bunny",
  "author": "Margaret Wise Brown & Clement Hurd",
  "publisher": "",
  "isbn": "9780060775827",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "동물",
   "환상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "아기 토끼가 엄마를 떠나 도망가려 해도, 엄마 토끼는 어떤 모습으로든 늘 곁에 있겠다고 다독여 주는 사랑스러운 이야기예요. 변함없는 엄마의 사랑을 포근하게 느낄 수 있어요.",
  "readAloud": "엄마 역할과 아기 토끼 역할을 나눠 읽으면 아이가 엄마의 사랑을 더욱 생생하게 느낄 수 있어요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#a8d8a8",
    "#f9f3e3"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-important-book-1e9d",
  "lang": "en",
  "title": "The Important Book",
  "author": "Margaret Wise Brown",
  "publisher": "",
  "isbn": "9780060207205",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "자연",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "숟가락, 사과, 비, 눈송이… 우리 주변의 평범한 사물들에서 가장 중요한 것이 무엇인지 반복되는 리듬으로 찬찬히 짚어주는 책이에요. 아이가 세상을 관찰하고 스스로 생각하는 힘을 키워 줘요.",
  "readAloud": "\"The important thing about _____ is…\" 문장 패턴을 함께 읽고, 책을 덮은 뒤 아이가 좋아하는 물건을 골라 직접 \"중요한 것\"을 말해보게 해 보세요!",
  "cover": {
   "emoji": "🌿",
   "palette": [
    "#F5E6C8",
    "#7BAF7B"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "en-big-red-barn-caeb",
  "lang": "en",
  "title": "Big Red Barn",
  "author": "Margaret Wise Brown",
  "publisher": "",
  "isbn": "9780060207489",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "자연",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "빨간 헛간 안팎에 사는 다양한 농장 동물들의 하루를 포근하게 담아낸 그림책으로, 반복되는 리듬감 있는 글이 어린 아이의 귀를 즐겁게 해요.",
  "readAloud": "각 동물이 나올 때마다 울음소리를 함께 흉내 내며 읽어 주세요!",
  "cover": {
   "emoji": "🐄",
   "palette": [
    "#C0392B",
    "#F9E4B7"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-stellaluna-3772",
  "lang": "en",
  "title": "Stellaluna",
  "author": "Janell Cannon",
  "publisher": "",
  "isbn": "9780590483797",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "친구",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "엄마를 잃고 새 둥지에서 자란 아기 박쥐 스텔라루나가 자신이 누구인지 찾아가는 따뜻하고 감동적인 이야기예요.",
  "readAloud": "박쥐와 새의 다른 점을 아이와 함께 찾아보며 \"달라도 친구가 될 수 있어요!\" 라고 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🦇",
   "palette": [
    "#1B2A4A",
    "#F5A623"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-the-kissing-hand-0201",
  "lang": "en",
  "title": "The Kissing Hand",
  "author": "Audrey Penn",
  "publisher": "",
  "isbn": "9781933718002",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "동물",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "등원",
   "걱정"
  ],
  "blurb": "학교에 처음 가는 것이 무서운 아기 너구리 체스터에게 엄마가 특별한 비밀을 알려줘요. 손바닥에 새겨진 엄마의 사랑이 언제 어디서든 함께한다는 것을요.",
  "readAloud": "아이의 손바닥에 직접 뽀뽀하며 읽어 주면 이야기 속 사랑이 현실로 전해져요.",
  "cover": {
   "emoji": "🦝",
   "palette": [
    "#7B3F00",
    "#F5E6CA"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-click-clack-moo-cows-that-type-2b9e",
  "lang": "en",
  "title": "Click, Clack, Moo: Cows That Type",
  "author": "Doreen Cronin & Betsy Lewin",
  "publisher": "",
  "isbn": "9780689832130",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "일상",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "농장의 소들이 타자기로 편지를 써서 농부 아저씨에게 요구사항을 전달한다는 엉뚱하고 유쾌한 이야기로, 협상과 의사소통의 즐거움을 담고 있어요.",
  "readAloud": "타자기 소리 \"딸깍, 딸깍, 음매~\"를 함께 리듬감 있게 따라 읽으며 소들의 목소리를 흉내 내 보세요!",
  "cover": {
   "emoji": "🐄",
   "palette": [
    "#E8C97A",
    "#5B8A5F"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-duck-on-a-bike-50af",
  "lang": "en",
  "title": "Duck on a Bike",
  "author": "David Shannon",
  "publisher": "",
  "isbn": "9780439050234",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "탈것",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "오리가 자전거를 타기 시작하자 농장 동물 친구들이 모두 깜짝 놀라요! 엉뚱하고 유쾌한 오리의 자전거 모험이 아이들에게 큰 웃음을 선사해요.",
  "readAloud": "각 동물이 등장할 때마다 그 동물의 소리를 내며 읽어 주면 아이들이 더욱 신나게 참여해요!",
  "cover": {
   "emoji": "🦆",
   "palette": [
    "#5DADE2",
    "#F9E79F"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-no-david-4890",
  "lang": "en",
  "title": "No, David!",
  "author": "David Shannon",
  "publisher": "",
  "isbn": "9780590930024",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "감정",
   "가족",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "하루 종일 “No, David!”를 듣는 개구쟁이 데이비드의 이야기예요. 마지막 포옹 장면에서 아이도 어른도 마음이 풀려요.",
  "readAloud": "\"No, David!\"를 번갈아 외치고, 마지막 장면에서는 꼭 안아 주세요.",
  "cover": {
   "emoji": "🙅",
   "palette": [
    "#E83B2A",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-a-bad-case-of-stripes-5924",
  "lang": "en",
  "title": "A Bad Case of Stripes",
  "author": "David Shannon",
  "publisher": "",
  "isbn": "9780590929974",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "일상",
   "환상",
   "친구"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "남의 눈치를 보느라 좋아하는 콩도 못 먹던 카밀라의 몸에 알록달록 줄무늬가 생겨요. 나답게 지내는 게 왜 중요한지 엉뚱하게 보여 줘요.",
  "readAloud": "책을 읽으며 아이에게 \"카밀라처럼 남들 눈치를 봤던 적 있어?\"라고 물어보세요.",
  "cover": {
   "emoji": "🌈",
   "palette": [
    "#E63946",
    "#F4D35E"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-the-three-snow-bears-7983",
  "lang": "en",
  "title": "The Three Snow Bears",
  "author": "Jan Brett",
  "publisher": "",
  "isbn": "9780399247927",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "동물",
   "모험",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "눈",
   "곰"
  ],
  "blurb": "「곰 세 마리」를 북극으로 옮긴 이야기예요. 이누이트 소녀 알루키가 북극곰 가족의 얼음집에 들어가요. 잰 브렛의 그림은 테두리까지 볼거리가 가득해요.",
  "readAloud": "각 페이지 테두리에 숨겨진 북극곰 가족의 움직임을 아이와 함께 손으로 짚어가며 읽어 보세요!",
  "cover": {
   "emoji": "🐻‍❄️",
   "palette": [
    "#A8D8EA",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "en-where-s-spot-e8f7",
  "lang": "en",
  "title": "Where's Spot?",
  "author": "Eric Hill",
  "publisher": "",
  "isbn": "9780399207587",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "일상",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "엄마 개 샐리가 아기 강아지 스팟을 찾아 집 안 곳곳을 뒤지는 숨바꼭질 이야기로, 플랩을 들출 때마다 깜짝 친구들이 나타나 아이들을 즐겁게 해 줘요.",
  "readAloud": "플랩을 들추기 전에 \"여기 있을까?\" 하고 아이에게 먼저 물어보세요!",
  "cover": {
   "emoji": "🐶",
   "palette": [
    "#F5C842",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-maisy-goes-to-the-library-a0af",
  "lang": "en",
  "title": "Maisy Goes to the Library",
  "author": "Lucy Cousins",
  "publisher": "",
  "isbn": "9780763643713",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "동물",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "사랑스러운 생쥐 메이지가 도서관에 가서 책을 고르고 친구들과 즐거운 시간을 보내는 이야기로, 아이들에게 도서관과 독서의 즐거움을 자연스럽게 알려줘요.",
  "readAloud": "책 속에 나오는 여러 종류의 책 이름을 짚어 가며, \"어떤 책을 빌리고 싶어?\" 하고 아이에게 물어보세요!",
  "cover": {
   "emoji": "📚",
   "palette": [
    "#F9E04B",
    "#5BB5E0"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-tabby-mctat-8036",
  "lang": "en",
  "title": "Tabby McTat",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "",
  "isbn": "9781407109244",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "친구",
   "가족",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "고양이"
  ],
  "blurb": "길거리 음악가 프레드와 함께 노래하던 줄무늬 고양이 태비 맥탯이 주인과 헤어진 뒤 새 가족을 찾고 다시 만나는 이야기로, 우정과 가족의 소중함을 따뜻하게 담아내요.",
  "readAloud": "태비 맥탯의 \"야옹\" 소리가 나올 때마다 아이와 함께 고양이 목소리로 크게 따라 읽어보세요!",
  "cover": {
   "emoji": "🐱",
   "palette": [
    "#F4A832",
    "#4A7BB5"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-highway-rat-09fd",
  "lang": "en",
  "title": "The Highway Rat",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "",
  "isbn": "9781407139326",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "동물",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "길을 지나는 동물들의 먹을 것을 빼앗는 못된 쥐 도둑의 이야기로, 통통 튀는 운율과 통쾌한 결말이 아이들을 단숨에 사로잡아요!",
  "readAloud": "쥐 도둑이 먹을 것을 빼앗는 장면마다 목소리를 높여 읽어 주고, \"Give me your buns!\"를 함께 외쳐 보세요.",
  "cover": {
   "emoji": "🐀",
   "palette": [
    "#2E4A1E",
    "#D4A017"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "en-a-squash-and-a-squeeze-d7c6",
  "lang": "en",
  "title": "A Squash and a Squeeze",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "",
  "isbn": "9781405055284",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "일상",
   "유머",
   "가족"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "좁은 집이 불만인 할머니가 현자의 말대로 동물들을 하나씩 들였다 내보내며 결국 \"원래 집이 최고!\"라는 깨달음을 얻는 유쾌한 이야기예요.",
  "readAloud": "동물이 하나씩 들어올 때마다 목소리를 달리 해보고, 할머니의 투덜거리는 목소리를 과장되게 표현하면 아이들이 더 좋아해요!",
  "cover": {
   "emoji": "🐔",
   "palette": [
    "#F5C842",
    "#7DBF6E"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-charlie-cook-s-favourite-book-95cd",
  "lang": "en",
  "title": "Charlie Cook's Favourite Book",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "",
  "isbn": "9781405034708",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "모험",
   "친구",
   "유머"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "찰리 쿡이 읽는 책 속에 또 책이 있고, 그 책 속에 또 책이 있는 '이야기 속 이야기' 구조로, 독자를 유쾌한 상상의 미로 속으로 빠져들게 해요. 줄리아 도널드슨 특유의 신나는 라임과 액셀 셰플러의 생동감 넘치는 그림이 책 읽기의 즐거움 자체를 주제로 담아낸 작품이에요.",
  "readAloud": "각 이야기가 바뀔 때마다 목소리 톤을 달리해 읽어 주면 아이가 '이야기 속 이야기' 구조를 훨씬 재미있게 느낄 수 있어요!",
  "cover": {
   "emoji": "📚",
   "palette": [
    "#E8412B",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-smartest-giant-in-town-c28f",
  "lang": "en",
  "title": "The Smartest Giant in Town",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "",
  "isbn": "9780333963968",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "친구",
   "일상",
   "동물",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "옷을 새로 사서 멋쟁이가 되고 싶었던 거인 조지, 하지만 도움이 필요한 동물 친구들을 만날 때마다 자신의 새 옷을 하나씩 나눠 주고 말아요. 나눔과 친절이 얼마나 큰 기쁨을 가져다주는지 따뜻하게 일깨워 주는 이야기예요.",
  "readAloud": "조지가 옷을 벗어 줄 때마다 \"과연 다음엔 누구를 도와줄까?\" 하고 아이에게 먼저 물어보세요!",
  "cover": {
   "emoji": "🧣",
   "palette": [
    "#E8A838",
    "#4A90A4"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-superworm-324b",
  "lang": "en",
  "title": "Superworm",
  "author": "Julia Donaldson & Axel Scheffler",
  "publisher": "",
  "isbn": "9781407132044",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "모험",
   "환상",
   "친구"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "슈퍼지렁이는 친구들을 위해 무엇이든 해주는 영웅이지만, 어느 날 사악한 마법사 도마뱀에게 붙잡히고 마는데, 과연 친구들이 슈퍼지렁이를 구해낼 수 있을까요?",
  "readAloud": "\"Super-worm, super-worm…\" 반복되는 리듬감 있는 구절을 아이와 함께 크게 따라 읽어 보세요!",
  "cover": {
   "emoji": "🪱",
   "palette": [
    "#4CAF50",
    "#FFF176"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-what-the-ladybird-heard-7c3b",
  "lang": "en",
  "title": "What the Ladybird Heard",
  "author": "Julia Donaldson & Lydia Monks",
  "publisher": "",
  "isbn": "9781509801459",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "모험",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "좀처럼 말이 없는 작은 무당벌레가 도둑들의 계획을 엿듣고 농장 동물들과 꾀를 내요. 작고 조용해도 큰일을 해낼 수 있다는 걸 보여 줘요.",
  "readAloud": "농장 동물들의 울음소리를 아이와 함께 흉내 내며 읽으면 더욱 신나게 즐길 수 있어요!",
  "cover": {
   "emoji": "🐞",
   "palette": [
    "#E8334A",
    "#F5E642"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-millions-of-cats-2d62",
  "lang": "en",
  "title": "Millions of Cats",
  "author": "Wanda Gág",
  "publisher": "",
  "isbn": "9780698113633",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "감정",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "고양이"
  ],
  "blurb": "수백만, 수십억, 수조 마리의 고양이 중에서 딱 한 마리를 고르려는 할아버지의 좌충우돌 이야기로, 욕심과 선택의 의미를 재치 있게 담아낸 그림책의 고전이에요.",
  "readAloud": "\"hundreds of cats, thousands of cats, millions and billions and trillions of cats!\" 구절을 아이와 함께 리듬감 있게 따라 읽어 보세요!",
  "cover": {
   "emoji": "🐱",
   "palette": [
    "#F5E6C8",
    "#4A7C59"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-the-tale-of-the-flopsy-bunnies-f32c",
  "lang": "en",
  "title": "The Tale of the Flopsy Bunnies",
  "author": "Beatrix Potter",
  "publisher": "",
  "isbn": "9780723247791",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "모험",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "벤저민과 플롭시의 아기 토끼들이 상추를 잔뜩 먹고 잠들었다가 맥그리거 아저씨의 자루에 담겨요! 생쥐 아주머니의 도움으로 빠져나오는 이야기예요.",
  "readAloud": "토끼들이 깜빡 잠드는 장면에서 목소리를 낮추고 천천히 읽어 주면 아이가 긴장감을 더 실감 나게 느낄 수 있어요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#7dab6e",
    "#f5e6c8"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-frog-and-toad-are-friends-280d",
  "lang": "en",
  "title": "Frog and Toad Are Friends",
  "author": "Arnold Lobel",
  "publisher": "",
  "isbn": "9780064440202",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "초기챕터북",
  "themes": [
   "친구",
   "동물",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "개구리와 두꺼비, 성격은 달라도 서로를 아끼는 두 친구의 다섯 가지 이야기가 담겨 있어요. 진짜 우정이란 무엇인지 잔잔하고 따뜻하게 느끼게 해주는 책이에요.",
  "readAloud": "두 캐릭터의 목소리를 달리 해서 읽어 주면 아이가 더 재미있게 몰입할 수 있어요!",
  "cover": {
   "emoji": "🐸",
   "palette": [
    "#6BAF6B",
    "#A0522D"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-frog-and-toad-together-a710",
  "lang": "en",
  "title": "Frog and Toad Together",
  "author": "Arnold Lobel",
  "publisher": "",
  "isbn": "9780064440219",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "초기챕터북",
  "themes": [
   "친구",
   "감정",
   "일상",
   "자연"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "개구리와 두꺼비, 성격은 달라도 언제나 함께하는 두 친구의 일상을 담은 다섯 편의 따뜻한 이야기예요. 진정한 우정이 무엇인지 자연스럽게 느끼게 해주는 고전 명작이에요.",
  "readAloud": "두 친구의 대화를 개구리(밝고 씩씩하게)와 두꺼비(느릿하고 투덜거리는 목소리)로 구분해 읽어 주면 아이가 더 즐거워해요!",
  "cover": {
   "emoji": "🐸",
   "palette": [
    "#6AAF3D",
    "#A0522D"
   ]
  },
  "source": "curated",
  "quality": 0.98
 },
 {
  "id": "en-fables-918a",
  "lang": "en",
  "title": "Fables",
  "author": "Arnold Lobel",
  "publisher": "",
  "isbn": "9780064430463",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "유머",
   "감정",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "악어, 원숭이, 돼지 등 개성 넘치는 동물들이 펼치는 짧고 기발한 20편의 우화, 각 이야기 끝에 담긴 재치 있는 교훈이 어른과 아이 모두를 미소 짓게 해요.",
  "readAloud": "각 이야기를 읽은 뒤 \"이 동물은 왜 그랬을까?\" 하고 아이에게 교훈을 직접 말해보게 해 보세요.",
  "cover": {
   "emoji": "🦊",
   "palette": [
    "#D4A843",
    "#4A7C3F"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-are-you-my-mother-0fe2",
  "lang": "en",
  "title": "Are You My Mother?",
  "author": "P. D. Eastman",
  "publisher": "",
  "isbn": "9780394800189",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "알에서 깨어난 아기 새가 엄마를 찾아 고양이, 개, 자동차, 굴착기까지 차례로 물어보는 이야기로, '넌 내 엄마니?'라는 반복 질문이 아이의 마음을 사로잡아요.",
  "readAloud": "각 장면마다 아이와 함께 \"넌 내 엄마야?\"를 번갈아 외치고, 마지막 재회 장면에서 꼭 안아 주세요!",
  "cover": {
   "emoji": "🐣",
   "palette": [
    "#F5C842",
    "#5B9BD5"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-go-dog-go-8d00",
  "lang": "en",
  "title": "Go, Dog. Go!",
  "author": "P. D. Eastman",
  "publisher": "",
  "isbn": "9780394800202",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "동물",
   "일상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "알록달록 강아지들이 자동차를 타고 신나게 달리는 이야기로, 반복되는 문장과 유쾌한 그림이 아이들의 첫 영어 읽기를 이끌어 줘요.",
  "readAloud": "\"Go, dog. Go!\" 대사가 나올 때마다 아이와 함께 신나게 외쳐 보세요!",
  "cover": {
   "emoji": "🐕",
   "palette": [
    "#E83B2A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-curious-george-aeba",
  "lang": "en",
  "title": "Curious George",
  "author": "H. A. Rey",
  "publisher": "",
  "isbn": "9780395150238",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "모험",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "호기심 많은 꼬마 원숭이 조지가 노란 모자 아저씨와 함께 도시에서 벌이는 좌충우돌 소동을 담은 사랑받는 고전 그림책이에요.",
  "readAloud": "조지가 사고를 칠 때마다 \"어머, 왜 그랬을까?\" 하고 아이와 함께 이유를 상상해 보세요!",
  "cover": {
   "emoji": "🐵",
   "palette": [
    "#F5C518",
    "#5B3A29"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-mike-mulligan-and-his-steam-shov-a205",
  "lang": "en",
  "title": "Mike Mulligan and His Steam Shovel",
  "author": "Virginia Lee Burton",
  "publisher": "",
  "isbn": "9780395169612",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "일상",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "낡은 증기 굴착기 메리 앤과 마이크가 새 기계들에 밀려나면서도 포기하지 않고 마지막 도전에 나서는, 우정과 끈기의 이야기예요.",
  "readAloud": "굴착기가 땅을 파는 장면에서 \"쾅쾅! 퍼퍼퍼!\" 소리를 함께 흉내 내며 읽어 주세요!",
  "cover": {
   "emoji": "🚜",
   "palette": [
    "#D94E2B",
    "#4A7C59"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-the-little-house-f54b",
  "lang": "en",
  "title": "The Little House",
  "author": "Virginia Lee Burton",
  "publisher": "",
  "isbn": "9780395181560",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "자연",
   "가족",
   "환상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "시골의 작은 집이 도시화의 물결 속에 변해가는 세상을 바라보며 고향을 그리워하는 이야기로, 변화와 자연, 삶의 터전에 대한 깊은 울림을 줘요.",
  "readAloud": "계절이 바뀌는 장면마다 잠깐 멈추고 \"지금은 어떤 계절일까? 집은 어떤 기분일까?\" 하고 아이에게 물어보세요.",
  "cover": {
   "emoji": "🏡",
   "palette": [
    "#E8C87A",
    "#4A7C59"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-the-story-of-ferdinand-298a",
  "lang": "en",
  "title": "The Story of Ferdinand",
  "author": "Munro Leaf & Robert Lawson",
  "publisher": "",
  "isbn": "9780448456942",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연",
   "감정",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "싸우기 싫고 꽃향기 맡는 걸 좋아하는 황소 페르디난드 이야기로, 자신만의 방식으로 살아가는 것이 얼마나 소중한지를 부드럽게 전해 줘요.",
  "readAloud": "페르디난드가 꽃밭에 앉는 장면에서 잠깐 멈추고 \"너는 어떤 것을 좋아해?\" 하고 아이에게 물어보세요.",
  "cover": {
   "emoji": "🌸",
   "palette": [
    "#4a7c3f",
    "#f5e6c8"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-harry-the-dirty-dog-6a4a",
  "lang": "en",
  "title": "Harry the Dirty Dog",
  "author": "Gene Zion & Margaret Bloy Graham",
  "publisher": "",
  "isbn": "9780064430098",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "일상",
   "가족"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "목욕",
   "강아지"
  ],
  "blurb": "목욕이 싫어서 도망친 흰 강아지 해리가 온 동네를 돌아다니다 새까맣게 변해 집으로 돌아오는 이야기로, 가족의 따뜻한 사랑을 유머러스하게 담았어요.",
  "readAloud": "해리가 더러워지는 장면마다 \"어머, 이제 몇 군데나 더러워졌지?\" 하며 아이와 함께 세어 보세요!",
  "cover": {
   "emoji": "🐶",
   "palette": [
    "#FFFFFF",
    "#2C2C2C"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-a-chair-for-my-mother-6916",
  "lang": "en",
  "title": "A Chair for My Mother",
  "author": "Vera B. Williams",
  "publisher": "",
  "isbn": "9780688040741",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "화재로 집을 잃은 가족이 한 푼 두 푼 동전을 모아 엄마를 위한 안락의자를 마련하는, 사랑과 희망이 담긴 이야기예요.",
  "readAloud": "저금통에 동전을 넣는 장면에서 아이와 함께 \"우리 가족이라면 무엇을 모을까?\" 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🪑",
   "palette": [
    "#E8513A",
    "#F9C74F"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-alexander-and-the-terrible-horri-ff95",
  "lang": "en",
  "title": "Alexander and the Terrible, Horrible, No Good, Very Bad Day",
  "author": "Judith Viorst & Ray Cruz",
  "publisher": "",
  "isbn": "9780689711732",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "일상",
   "유머",
   "가족"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "화"
  ],
  "blurb": "아침에 눈을 뜬 순간부터 모든 일이 꼬이는 알렉산더의 하루! 누구에게나 그런 날이 있다는 걸 알려 줘서 속상한 날 읽기 좋아요.",
  "readAloud": "아이가 최근에 속상했던 일을 떠올리며 \"나도 그런 날 있었어!\" 하고 이야기 나눠 보세요.",
  "cover": {
   "emoji": "😖",
   "palette": [
    "#F4A425",
    "#5B8CDB"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-goodnight-goodnight-construction-01c4",
  "lang": "en",
  "title": "Goodnight, Goodnight, Construction Site",
  "author": "Sherri Duskey Rinker & Tom Lichtenheld",
  "publisher": "",
  "isbn": "9780811877824",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "잠자리",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "낮 동안 열심히 일한 굴착기, 덤프트럭, 크레인이 하나씩 엔진을 끄고 잠자리에 드는 모습을 담은 책으로, 탈것을 좋아하는 아이들의 취침 루틴을 다정하게 도와줘요.",
  "readAloud": "각 차량 이름을 아이와 함께 따라 말하고, 마지막 페이지에서는 목소리를 점점 낮춰 속삭이듯 읽어 주세요.",
  "cover": {
   "emoji": "🚜",
   "palette": [
    "#E87B2F",
    "#1B3A5C"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-dragons-love-tacos-864f",
  "lang": "en",
  "title": "Dragons Love Tacos",
  "author": "Adam Rubin & Daniel Salmieri",
  "publisher": "",
  "isbn": "9780803736801",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "환상",
   "음식",
   "유머",
   "동물"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "용들이 세상에서 가장 좋아하는 음식은 바로 타코! 단, 매운 살사는 절대 안 된다는 사실을 잊지 마세요. 유쾌하고 엉뚱한 상상력이 가득한 이야기예요.",
  "readAloud": "\"용이 좋아하는 음식은 뭘까?\" 페이지마다 아이와 함께 타코 재료를 큰 소리로 외쳐 보세요!",
  "cover": {
   "emoji": "🐉",
   "palette": [
    "#E83B2A",
    "#2E7D32"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-last-stop-on-market-street-8ce2",
  "lang": "en",
  "title": "Last Stop on Market Street",
  "author": "Matt de la Peña & Christian Robinson",
  "publisher": "",
  "isbn": "9780399257742",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "일상",
   "감정",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "버스를 타고 도시 끝 정류장까지 향하는 할머니와 손자 CJ의 이야기로, 가진 것에 감사하고 세상의 아름다움을 발견하는 법을 가르쳐 줘요.",
  "readAloud": "버스 안 풍경을 함께 살펴보며 \"너라면 무엇이 아름답게 보여?\" 하고 아이에게 물어보세요.",
  "cover": {
   "emoji": "🚌",
   "palette": [
    "#4A90D9",
    "#F5A623"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-journey-2b09",
  "lang": "en",
  "title": "Journey",
  "author": "Aaron Becker",
  "publisher": "",
  "isbn": "9780763660536",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "모험",
   "환상",
   "그림그리기",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "모험"
  ],
  "blurb": "심심한 아이가 빨간 크레용으로 벽에 문을 그리고 새로운 세계로 들어가요. 글 없이 그림만으로 이어지는 모험이에요.",
  "readAloud": "다음 페이지를 펼치기 전, \"다음엔 어디로 갈 것 같아?\" 하고 아이에게 먼저 물어보세요.",
  "cover": {
   "emoji": "🖍️",
   "palette": [
    "#C0392B",
    "#1A1A2E"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-first-the-egg-9af8",
  "lang": "en",
  "title": "First the Egg",
  "author": "Laura Vaccaro Seeger",
  "publisher": "",
  "isbn": "9781596432727",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "동물"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "달걀에서 닭이, 씨앗에서 꽃이, 애벌레에서 나비가 태어나는 변화의 순간을 간결하고 아름다운 컷아웃 일러스트로 담아낸 책이에요. 세상의 변화와 순서를 자연스럽게 익힐 수 있어요.",
  "readAloud": "각 페이지의 구멍(컷아웃)을 손가락으로 짚으며 \"다음엔 뭐가 될까?\" 하고 아이에게 먼저 물어보세요!",
  "cover": {
   "emoji": "🥚",
   "palette": [
    "#F5E6C8",
    "#7DB87A"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-green-3b1d",
  "lang": "en",
  "title": "Green",
  "author": "Laura Vaccaro Seeger",
  "publisher": "",
  "isbn": "9781596433977",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "그림그리기",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "초록색 하나로 이토록 다양한 세상을 보여줄 수 있다니! 숲, 바다, 개구리, 잔디… 일상 속 '초록'의 수많은 얼굴을 아름다운 그림으로 만나보세요.",
  "readAloud": "각 장면마다 \"이건 어떤 초록색이야?\" 하고 물으며 아이가 직접 색을 묘사해 보도록 유도해 보세요.",
  "cover": {
   "emoji": "🌿",
   "palette": [
    "#4a7c59",
    "#d4e8c2"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-mr-tiger-goes-wild-e8ce",
  "lang": "en",
  "title": "Mr. Tiger Goes Wild",
  "author": "Peter Brown",
  "publisher": "",
  "isbn": "9780316200639",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "일상",
   "환상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "점잖고 딱딱한 도시 생활에 지친 호랑이가 어느 날 본능을 따라 네 발로 뛰고 포효하며 진짜 자신을 찾아가는 유쾌한 이야기로, 개성과 자유를 마음껏 응원해요.",
  "readAloud": "호랑이가 포효하는 장면에서 아이와 함께 \"으르렁!\" 소리를 내며 읽으면 더욱 신나요!",
  "cover": {
   "emoji": "🐯",
   "palette": [
    "#E8651A",
    "#2E4A1E"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-dot-aaa0",
  "lang": "en",
  "title": "The Dot",
  "author": "Peter H. Reynolds",
  "publisher": "",
  "isbn": "9780763619619",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "그림그리기",
   "감정",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "그림을 못 그린다고 생각했던 베이티가 점 하나에서 시작해 자신만의 예술을 꽃피우는 이야기로, 자신감과 창의력이 얼마나 소중한지 따뜻하게 일깨워 줘요.",
  "readAloud": "아이와 함께 책을 읽은 뒤 종이에 점을 하나 찍고 \"이 점으로 뭘 만들 수 있을까?\" 물어보세요!",
  "cover": {
   "emoji": "🔵",
   "palette": [
    "#1a3a6b",
    "#f5f0e8"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-creepy-carrots-9fcf",
  "lang": "en",
  "title": "Creepy Carrots!",
  "author": "Aaron Reynolds & Peter Brown",
  "publisher": "",
  "isbn": "9781442402973",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "동물",
   "감정",
   "환상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "topics": [
   "무서운",
   "토끼"
  ],
  "blurb": "당근을 너무 좋아하는 토끼 재스퍼, 어느 날부터 당근들이 자신을 쫓아오는 것 같아 덜덜 떨어요! 상상력이 빚어낸 유쾌한 공포(?)를 흑백과 주황의 강렬한 그림으로 즐길 수 있어요.",
  "readAloud": "당근이 등장할 때마다 목소리를 낮추고 긴장감 있게 읽어 주면 아이들이 깔깔 웃어요!",
  "cover": {
   "emoji": "🥕",
   "palette": [
    "#E8601C",
    "#2B2B2B"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-don-t-worry-little-crab-7d10",
  "lang": "en",
  "title": "Don't Worry, Little Crab",
  "author": "Chris Haughton",
  "publisher": "",
  "isbn": "9781536211191",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "동물",
   "가족",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "바다",
   "걱정"
  ],
  "blurb": "겁 많은 아기 게가 용기를 내어 큰 파도 속으로 뛰어드는 이야기로, 두려움을 이겨내는 따뜻한 성장을 담았어요.",
  "readAloud": "파도 소리를 흉내 내며 읽어 주면 아이가 더욱 생생하게 느낄 수 있어요!",
  "cover": {
   "emoji": "🦀",
   "palette": [
    "#1B6CA8",
    "#F4A828"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-oh-no-george-372e",
  "lang": "en",
  "title": "Oh No, George!",
  "author": "Chris Haughton",
  "publisher": "",
  "isbn": "9780763676520",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "감정",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "강아지"
  ],
  "blurb": "주인이 외출한 사이, 강아지 조지는 케이크도 먹고 고양이도 쫓고…도저히 참을 수가 없어요! 실수를 해도 사랑받는 조지의 이야기로 충동 조절과 용서의 의미를 자연스럽게 배울 수 있어요.",
  "readAloud": "\"오, 노, 조지!\" 하는 장면마다 아이와 함께 과장된 목소리로 외쳐 보세요!",
  "cover": {
   "emoji": "🐶",
   "palette": [
    "#E83E2D",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-a-bit-lost-23c2",
  "lang": "en",
  "title": "A Bit Lost",
  "author": "Chris Haughton",
  "publisher": "",
  "isbn": "9781406344257",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "가족",
   "감정",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "나무에서 떨어진 아기 올빼미가 엄마를 찾아가는 이야기로, 숲 속 동물 친구들과의 귀여운 엇갈림이 아이 마음을 따뜻하게 감싸 줘요.",
  "readAloud": "동물들이 등장할 때마다 \"이게 엄마일까요?\" 하고 아이에게 물어보며 함께 맞혀보세요!",
  "cover": {
   "emoji": "🦉",
   "palette": [
    "#2E5D3B",
    "#F5A623"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "en-goodnight-already-ff1c",
  "lang": "en",
  "title": "Goodnight Already!",
  "author": "Jory John & Benji Davies",
  "publisher": "",
  "isbn": "9780062286208",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "잠자리",
   "동물",
   "친구",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "잠들고 싶은 곰과 절대 잠 못 자는 오리의 좌충우돌 이웃 이야기, \"제발 이제 자자!\"를 외치는 곰의 심정에 아이들도 폭소를 터뜨릴 거예요.",
  "readAloud": "곰의 대사는 졸린 목소리로, 오리의 대사는 신나고 빠르게 읽어 대조를 살려 보세요!",
  "cover": {
   "emoji": "🐻",
   "palette": [
    "#4A90D9",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "en-the-bad-seed-69ce",
  "lang": "en",
  "title": "The Bad Seed",
  "author": "Jory John & Pete Oswald",
  "publisher": "",
  "isbn": "9780062467768",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "유머",
   "일상",
   "친구"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "못된 씨앗이 왜 그렇게 삐딱해졌는지 솔직하게 털어놓으며, 누구나 변할 수 있다는 따뜻한 메시지를 유머 넘치게 전하는 책이에요.",
  "readAloud": "씨앗의 '나쁜 행동' 목록을 읽을 때 과장된 목소리로 읽어 주면 아이들이 더 깔깔 웃어요!",
  "cover": {
   "emoji": "🌱",
   "palette": [
    "#F5C518",
    "#3B2A1A"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-the-storm-whale-06f3",
  "lang": "en",
  "title": "The Storm Whale",
  "author": "Benji Davies",
  "publisher": "",
  "isbn": "9781471115684",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "가족",
   "자연",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "이별",
   "바다"
  ],
  "blurb": "폭풍이 지나간 해변에서 작은 고래를 발견한 소년 노아의 짧지만 깊은 우정 이야기로, 자연과 이별, 가족의 따뜻함을 잔잔하게 담아냈어요.",
  "readAloud": "고래를 바다로 돌려보내는 장면에서 \"노아는 어떤 기분이었을까?\" 하고 아이에게 물어보세요.",
  "cover": {
   "emoji": "🐋",
   "palette": [
    "#4A7FB5",
    "#D9EAF7"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-ten-little-fingers-and-ten-littl-b00d",
  "lang": "en",
  "title": "Ten Little Fingers and Ten Little Toes",
  "author": "Mem Fox & Helen Oxenbury",
  "publisher": "",
  "isbn": "9780152060572",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "세상 곳곳에서 태어난 아기들이 모두 열 개의 손가락과 열 개의 발가락을 가졌다는 사실을 따뜻하게 노래하는 책이에요. 서로 달라 보여도 우리는 모두 하나라는 사랑스러운 메시지를 전해요.",
  "readAloud": "아기의 손가락과 발가락을 직접 세어 주며 읽어 주세요, 눈 맞춤과 스킨십으로 유대감이 쑥쑥 커져요!",
  "cover": {
   "emoji": "👶",
   "palette": [
    "#F9C8C8",
    "#FDEFC3"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-where-is-the-green-sheep-2f51",
  "lang": "en",
  "title": "Where Is the Green Sheep?",
  "author": "Mem Fox & Judy Horacek",
  "publisher": "",
  "isbn": "9780152049072",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "숫자/글자",
   "잠자리"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "파란 양, 빨간 양… 그런데 초록 양은 어디 있을까요? 반복되는 리듬 속에서 아이가 자연스럽게 색깔과 반대 개념을 익히고, 마지막 장에서 달콤한 잠든 초록 양을 발견하는 기쁨을 누릴 수 있어요.",
  "readAloud": "\"초록 양은 어디 있지?\" 하고 아이와 함께 페이지마다 큰 소리로 외쳐 보세요!",
  "cover": {
   "emoji": "🐑",
   "palette": [
    "#6DBF67",
    "#F9E04B"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-possum-magic-dcf0",
  "lang": "en",
  "title": "Possum Magic",
  "author": "Mem Fox & Julie Vivas",
  "publisher": "",
  "isbn": "9781862915657",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "환상",
   "음식",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "할머니 포스가 마법으로 손녀 허시를 보이지 않게 만들었는데, 되돌리는 방법을 잊어버렸어요! 둘은 오스트레일리아 곳곳의 음식을 먹으며 마법을 풀어요.",
  "readAloud": "오스트레일리아 음식 이름이 나올 때마다 \"이건 어떤 맛일까?\" 하고 아이와 함께 상상해 보세요!",
  "cover": {
   "emoji": "🐾",
   "palette": [
    "#c8e6a0",
    "#f4a460"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-paper-bag-princess",
  "lang": "en",
  "title": "The Paper Bag Princess",
  "author": "Robert Munsch & Michael Martchenko",
  "publisher": "Annick Press",
  "isbn": "9780920236161",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공주",
   "유머",
   "모험",
   "환상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "용에게 성과 옷을 모두 잃은 엘리자베스 공주가 종이 봉지 하나만 걸치고 꾀로 용을 물리치는, 씩씩한 공주 이야기의 고전이에요. 겉모습만 따지는 왕자를 시원하게 차 버리는 결말이 통쾌해요.",
  "readAloud": "마지막 장에서 \"엘리자베스는 어떤 기분이었을까?\" 하고 아이의 생각을 물어보세요.",
  "cover": {
   "emoji": "👑",
   "palette": [
    "#d9a066",
    "#f4e3c1"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-worst-princess",
  "lang": "en",
  "title": "The Worst Princess",
  "author": "Anna Kemp & Sara Ogilvie",
  "publisher": "Simon & Schuster",
  "isbn": "9781847388766",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공주",
   "유머",
   "환상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "탑에서 구출되길 기다리던 수 공주, 그런데 왕자는 공주를 또 탑에 가두려 해요. 수 공주가 용과 한편이 되어 모험을 떠나 버리는 유쾌한 반전 공주 이야기예요.",
  "readAloud": "왕자의 잘난 척하는 대사를 한껏 느끼하게 읽으면 아이가 까르르 웃어요.",
  "cover": {
   "emoji": "🐉",
   "palette": [
    "#f4a6c0",
    "#9cd07f"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "en-ten-little-princesses",
  "lang": "en",
  "title": "Ten Little Princesses",
  "author": "Mike Brownlow & Simon Rickerty",
  "publisher": "Orchard Books",
  "isbn": "9781408330128",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "공주",
   "숫자/글자",
   "모험"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "꼬마 공주 열 명이 길을 나섰다가 마녀, 괴물, 늑대를 만나 한 명씩 사라져요. 10에서 1까지 거꾸로 세며 숫자 놀이를 해요.",
  "readAloud": "공주가 사라질 때마다 손가락을 하나씩 접으며 함께 세어 보세요.",
  "cover": {
   "emoji": "👑",
   "palette": [
    "#f4a6c0",
    "#c4a6e6"
   ]
  },
  "source": "curated",
  "quality": 0.75
 },
 {
  "id": "en-interstellar-cinderella",
  "lang": "en",
  "title": "Interstellar Cinderella",
  "author": "Deborah Underwood & Meg Hunt",
  "publisher": "Chronicle Books",
  "isbn": "9781452125329",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공주",
   "우주",
   "환상",
   "탈것"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "blurb": "우주를 배경으로 새로 쓴 신데렐라, 로켓 수리가 특기인 신데렐라가 왕자의 고장 난 우주선을 고쳐 주고, 신부가 아니라 수석 정비사가 되기로 선택하는 라임 그림책이에요.",
  "readAloud": "\"신데렐라는 왜 결혼 대신 정비사를 골랐을까?\" 하고 아이와 이야기해 보세요.",
  "cover": {
   "emoji": "🚀",
   "palette": [
    "#2b3a67",
    "#f4a6c0"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "en-little-blue-truck",
  "lang": "en",
  "title": "Little Blue Truck",
  "author": "Alice Schertle & Jill McElmurry",
  "publisher": "Harcourt",
  "isbn": "9780152056612",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "자동차",
   "동물",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "파란 꼬마 트럭이 빵빵 인사하며 농장 동물 친구들을 사귀고, 진흙에 빠진 거만한 덤프트럭을 다 같이 밀어 구해 주는 이야기예요. 친절이 돌아온다는 마음이 자연스럽게 전해져요.",
  "readAloud": "\"Beep! Beep!\"과 동물 울음소리를 아이와 역할을 나눠 내 보세요.",
  "cover": {
   "emoji": "🚚",
   "palette": [
    "#7ec4e6",
    "#9cd07f"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-duck-in-the-truck",
  "lang": "en",
  "title": "Duck in the Truck",
  "author": "Jez Alborough",
  "publisher": "HarperCollins",
  "isbn": "9780007118502",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자동차",
   "동물",
   "유머"
  ],
  "mood": [
   "웃긴"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "오리의 트럭이 진흙탕에 푹! 개구리, 양, 염소가 밀고 당기고 끌어서 트럭을 빼내는 라임 소동극이에요. 정작 오리만 쏙 빠져나가는 마지막 장면이 얄밉고도 웃겨요.",
  "readAloud": "\"stuck\", \"muck\", \"truck\" 같은 라임을 리듬 타며 읽으면 소리의 재미가 살아나요.",
  "cover": {
   "emoji": "🦆",
   "palette": [
    "#9c7b4f",
    "#f7b733"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "en-cars-and-trucks-things-that-go",
  "lang": "en",
  "title": "Cars and Trucks and Things That Go",
  "author": "Richard Scarry",
  "publisher": "Golden Books",
  "isbn": "9780307157850",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자동차",
   "탈것",
   "유머"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "돼지 가족의 소풍길을 따라 오이차, 연필차, 소방차까지 수백 대의 기상천외한 탈것이 쏟아지는 리처드 스캐리의 고전이에요. 페이지마다 숨은 골드버그 찾기로 한참을 들여다보게 돼요.",
  "readAloud": "페이지마다 숨어 있는 골드버그(Goldbug)를 누가 먼저 찾나 시합해 보세요.",
  "cover": {
   "emoji": "🚗",
   "palette": [
    "#f7b733",
    "#e8643c"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "en-dinosaur-roar",
  "lang": "en",
  "title": "Dinosaur Roar!",
  "author": "Paul & Henrietta Stickland",
  "publisher": "Puffin",
  "isbn": "9780140568080",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "숫자/글자",
   "유머"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "blurb": "으르렁 공룡, 찍찍 공룡, 빠른 공룡, 느린 공룡, 알록달록 공룡들이 반대말을 몸으로 보여 주는 라임 그림책이에요. 공룡 입문서로 손꼽히는 스테디셀러예요.",
  "readAloud": "\"roar!\"는 크게, \"squeak!\"은 모기만 하게, 목소리 크기로 반대말을 표현해 보세요.",
  "cover": {
   "emoji": "🦖",
   "palette": [
    "#9cd07f",
    "#e8643c"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "en-how-do-dinosaurs-say-good-night",
  "lang": "en",
  "title": "How Do Dinosaurs Say Good Night?",
  "author": "Jane Yolen & Mark Teague",
  "publisher": "Blue Sky Press",
  "isbn": "9780590316811",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "잠자리",
   "유머",
   "가족"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "잘 시간이 된 공룡 아이들은 문을 쾅 닫고 발을 쿵쿵 구를까요? 아니에요, 꼬리를 이불에 넣고 뽀뽀하고 불을 끄지요. 잠자리 거부가 심한 시기에 딱 맞는 유쾌한 굿나잇 책이에요.",
  "readAloud": "다 읽고 \"그럼 우리 공룡은 어떻게 잘까?\" 하며 아이만의 굿나잇 의식을 만들어 보세요.",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#2b3a67",
    "#9cd07f"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-harry-bucketful-of-dinosaurs",
  "lang": "en",
  "title": "Harry and the Bucketful of Dinosaurs",
  "author": "Ian Whybrow & Adrian Reynolds",
  "publisher": "Puffin",
  "isbn": "9780140569803",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "일상",
   "환상"
  ],
  "mood": [
   "따뜻한"
  ],
  "blurb": "다락방에서 먼지 쌓인 장난감 공룡들을 발견한 해리가 하나하나 이름을 외워 주고, 기차에 양동이를 두고 내렸을 때 그 이름들이 공룡을 되찾아 주는 따뜻한 이야기예요.",
  "readAloud": "아이가 아끼는 인형이나 장난감들의 이름을 함께 지어 불러 보세요.",
  "cover": {
   "emoji": "🪣",
   "palette": [
    "#7ec4e6",
    "#f7b733"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-tyrannosaurus-drip",
  "lang": "en",
  "title": "Tyrannosaurus Drip",
  "author": "Julia Donaldson & David Roberts",
  "publisher": "Macmillan Children's Books",
  "isbn": "9781509892433",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "가족",
   "유머",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "티라노사우루스 둥지에 굴러 들어간 오리주둥이공룡의 알! 순한 드립은 놀림을 받다가 진짜 가족을 찾아가고, 꾀로 사나운 티라노들을 물리쳐요.",
  "readAloud": "티라노 가족의 으르렁 목소리와 드립의 조그만 목소리를 확실히 다르게 연기해 보세요.",
  "cover": {
   "emoji": "💧",
   "palette": [
    "#9cd07f",
    "#7ec4e6"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "en-whatever-next",
  "lang": "en",
  "title": "Whatever Next!",
  "author": "Jill Murphy",
  "publisher": "Macmillan Children's Books",
  "isbn": "9780333636220",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "환상",
   "잠자리",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "목욕하기 전, 아기 곰이 종이 상자 로켓에 체를 헬멧처럼 쓰고 장화를 신고 달나라로 슝! 부엉이와 소풍을 즐기고 돌아와요.",
  "readAloud": "책을 덮고 집에 있는 빈 상자로 우리만의 로켓을 만들어 보세요.",
  "cover": {
   "emoji": "📦",
   "palette": [
    "#2b3a67",
    "#f2d680"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-roaring-rockets",
  "lang": "en",
  "title": "Roaring Rockets",
  "author": "Tony Mitton & Ant Parker",
  "publisher": "Kingfisher",
  "isbn": "9780753453056",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "탈것"
  ],
  "mood": [
   "학습",
   "모험"
  ],
  "blurb": "동물 우주비행사들이 로켓을 타고 발사, 무중력, 달 착륙, 바다 귀환까지, 우주 비행의 한 사이클을 신나는 라임에 담은 Amazing Machines 시리즈예요. 탈것 좋아하는 아이의 우주 입문서로 좋아요.",
  "readAloud": "발사 장면에서 \"10, 9, 8…\" 카운트다운을 아이와 함께 외쳐 보세요.",
  "cover": {
   "emoji": "🚀",
   "palette": [
    "#e8643c",
    "#2b3a67"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "kr-jongi-bongji-gongju",
  "lang": "ko",
  "title": "종이 봉지 공주",
  "titleRoman": "The Paper Bag Princess",
  "author": "로버트 먼치",
  "publisher": "비룡소",
  "isbn": "9788949110479",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "공주",
   "유머",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "용이 성을 불태우고 왕자를 잡아가자, 종이 봉지를 걸친 엘리자베스 공주가 꾀로 용을 지치게 하고 왕자를 구해요. 겉모습만 탓하는 왕자에게 던지는 마지막 한마디가 통쾌해요.",
  "readAloud": "용을 골탕 먹이는 장면에서 \"공주는 다음에 뭐라고 시킬까?\" 하고 먼저 맞혀 보게 하세요.",
  "cover": {
   "emoji": "👑",
   "palette": [
    "#d9a066",
    "#f4e3c1"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "kr-moreuneun-cheok-gongju",
  "lang": "ko",
  "title": "모르는 척 공주",
  "author": "최숙희",
  "publisher": "책읽는곰",
  "isbn": "9788993242720",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공주",
   "감정",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "부모님의 다툼을 모르는 척하며 블록 탑만 높이 쌓다 그 안에 갇혀 버린 공주가, 마침내 무섭고 슬픈 진짜 마음을 말하자 탑이 무너지고 부모님 품에 안기는 최숙희의 창작 그림책이에요.",
  "readAloud": "\"공주는 어떤 마음을 숨기고 있었을까?\" 하고 아이의 말로 감정을 이름 붙여 보세요.",
  "cover": {
   "emoji": "🏰",
   "palette": [
    "#f4a6c0",
    "#c4a6e6"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "kr-neon-jeongmal-meotjyeo",
  "lang": "ko",
  "title": "넌 정말 멋져",
  "author": "미야니시 타츠야",
  "publisher": "달리",
  "isbn": "9788959980949",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "친구",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "심술쟁이 티라노사우루스가 바다에 빠졌을 때 엘라스모사우루스가 구해 줘요. 둘은 친구가 되고, 티라노사우루스는 처음으로 다정한 마음을 배워요.",
  "readAloud": "다 읽고 아이에게도 \"넌 정말 멋져\" 하고 꼭 안아 주며 마무리해 보세요.",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#7ec4e6",
    "#e8643c"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "kr-gongryong-x-ray",
  "lang": "ko",
  "title": "공룡 엑스레이",
  "author": "경혜원",
  "publisher": "한림출판사",
  "isbn": "9788970949635",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "자연"
  ],
  "mood": [
   "학습"
  ],
  "blurb": "엑스레이로 공룡의 몸속 뼈대를 들여다보며 여러 공룡의 생김새와 특징을 알아 가는 한국 창작 지식 그림책이에요. 공룡 이름을 줄줄 외우는 아이의 호기심을 한 단계 깊게 만들어 줘요.",
  "readAloud": "엑스레이 장면마다 \"이건 무슨 공룡 뼈일까?\" 퀴즈를 내고 다음 장에서 확인해 보세요.",
  "cover": {
   "emoji": "🦴",
   "palette": [
    "#2b3a67",
    "#cfe3f0"
   ]
  },
  "source": "curated",
  "quality": 0.75
 },
 {
  "id": "kr-uju-taekbae",
  "lang": "ko",
  "title": "우주 택배",
  "author": "이수현",
  "publisher": "시공주니어",
  "isbn": "9791165797089",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "환상",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "우주를 좋아하는 수롱이네 농장의 팝콘 옥수수를 외계인이 주문해요! 수롱이가 택배와 함께 우주로 떠나는 유쾌한 상상이에요.",
  "readAloud": "\"우리가 우주로 택배를 보낸다면 누구에게 뭘 보낼까?\" 하고 상상 놀이로 이어 보세요.",
  "cover": {
   "emoji": "📦",
   "palette": [
    "#2b3a67",
    "#f7b733"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "kr-ujuro-gan-kimttangkong",
  "lang": "ko",
  "title": "우주로 간 김땅콩",
  "author": "윤지회",
  "publisher": "사계절",
  "isbn": "9791160944518",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "환상",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴"
  ],
  "topics": [
   "등원"
  ],
  "blurb": "유치원에 가기 싫은 김땅콩이 '내가 사라지면 어떻게 될까' 상상을 펼치다 온 세상이 자기를 찾아 나서고 급기야 우주까지 가게 되는, 아이의 엉뚱한 상상력을 그대로 옮긴 그림책이에요.",
  "readAloud": "\"네가 사라지면 엄마 아빠는 어디까지 찾으러 갈 것 같아?\" 하고 아이의 상상을 들어 보세요.",
  "cover": {
   "emoji": "🥜",
   "palette": [
    "#f2d680",
    "#2b3a67"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "kr-naneun-jihacheol",
  "lang": "ko",
  "title": "나는 지하철입니다",
  "author": "김효은",
  "publisher": "문학동네",
  "isbn": "9788954642491",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "일상",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "기차"
  ],
  "blurb": "매일 같은 길을 달리는 지하철의 눈으로, 딸을 보러 가는 아빠와 해산물을 인 할머니까지 칸칸이 실린 승객들의 사연을 들려주는 한국 창작 그림책이에요. 지하철 타는 날이 다르게 보여요.",
  "readAloud": "지하철을 탈 때 \"이 칸 사람들은 어떤 이야기를 갖고 있을까?\" 하고 함께 상상해 보세요.",
  "cover": {
   "emoji": "🚇",
   "palette": [
    "#9cd07f",
    "#3a3026"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "kr-jadongchaga-bureungbureung",
  "lang": "ko",
  "title": "자동차가 부릉부릉",
  "titleRoman": "Beep Beep",
  "author": "페트르 호라체크",
  "publisher": "시공주니어",
  "isbn": "9788952785138",
  "ages": [
   "0-2"
  ],
  "level": "보드북",
  "themes": [
   "자동차",
   "일상"
  ],
  "mood": [
   "웃긴"
  ],
  "blurb": "부릉부릉 달리는 자동차를 따라 알록달록한 그림과 의성어로 탈것의 소리와 움직임을 즐기는 아기용 보드북이에요. 차만 보면 눈이 반짝이는 영아에게 첫 자동차 책으로 좋아요.",
  "readAloud": "\"부릉부릉\", \"빵빵\" 소리를 아이가 따라 하게 하고, 실제 차를 볼 때마다 함께 외쳐 보세요.",
  "cover": {
   "emoji": "🚗",
   "palette": [
    "#e8643c",
    "#7ec4e6"
   ]
  },
  "source": "curated",
  "quality": 0.72
 },
 {
  "id": "kr-waengwaeng-kkoma-buljadongcha",
  "lang": "ko",
  "title": "왱왱 꼬마 불자동차",
  "titleRoman": "The Little Fire Engine",
  "author": "로이스 렌스키",
  "publisher": "비룡소",
  "isbn": "9788949180977",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자동차",
   "모험",
   "일상"
  ],
  "mood": [
   "모험",
   "따뜻한"
  ],
  "topics": [
   "소방차"
  ],
  "blurb": "작지만 씩씩한 꼬마 불자동차가 왱왱 달려가 불을 끄고 마을을 지키는 로이스 렌스키의 1946년 고전이에요. 단순하고 또렷한 그림이라 소방차를 사랑하는 아이가 단번에 빠져들어요.",
  "readAloud": "\"왱왱!\" 사이렌 소리를 함께 내며 출동 장면의 긴박감을 살려 읽어 보세요.",
  "cover": {
   "emoji": "🚒",
   "palette": [
    "#e8643c",
    "#f7b733"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-꼬마구름-파랑이-d326",
  "lang": "ko",
  "title": "꼬마 구름 파랑이",
  "author": "토미 웅게러",
  "publisher": "비룡소",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자연",
   "환상",
   "감정"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "무엇이든 지나가면 파랗게 만드는 꼬마 구름 파랑이가, 서로 싸우는 사람들을 만나요. 파랑이는 온 마을에 파란 비를 내려요.",
  "readAloud": "창밖 구름을 보며 \"저 구름은 무슨 색 비를 내릴까?\" 하고 이야기해 보세요.",
  "cover": {
   "emoji": "🌧️",
   "palette": [
    "#87CEEB",
    "#B0C4DE"
   ]
  },
  "source": "curated",
  "quality": 0.6
 },
 {
  "id": "ko-마음이-아플까봐-e079",
  "lang": "ko",
  "title": "마음이 아플까봐",
  "author": "올리버 제퍼스",
  "publisher": "아름다운사람들",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "이별"
  ],
  "blurb": "늘 곁에서 세상을 이야기해 주던 할아버지가 떠나자, 소녀는 마음이 아플까 봐 마음을 병에 넣어 버려요. 잃은 사람을 그리워하는 아이 곁에서 읽기 좋아요.",
  "readAloud": "서두르지 말고 읽고, 아이가 보고 싶은 사람 이야기를 꺼내면 들어 주세요.",
  "cover": {
   "emoji": "💛",
   "palette": [
    "#F5E6C8",
    "#7EB5D6"
   ]
  },
  "source": "curated",
  "quality": 0.5
 },
 {
  "id": "en-the-crayons-christmas-af2b",
  "lang": "en",
  "title": "The Crayons' Christmas",
  "author": "Drew Daywalt & Oliver Jeffers",
  "publisher": "",
  "isbn": "9780525515746",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "유머",
   "일상",
   "친구"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "크리스마스"
  ],
  "blurb": "크리스마스를 맞은 크레용들에게 편지와 선물이 도착해요. 봉투에서 꺼내 보는 편지와 놀잇감이 들어 있어 만지며 읽는 책이에요.",
  "readAloud": "각 크레용의 편지를 읽을 때 해당 색 목소리를 다르게 흉내 내며 읽어 주세요!",
  "cover": {
   "emoji": "🖍️",
   "palette": [
    "#E63946",
    "#F4D35E"
   ]
  },
  "source": "curated",
  "quality": 0.45
 },
 {
  "id": "en-the-day-the-crayons-came-home-5c4c",
  "lang": "en",
  "title": "The Day the Crayons Came Home",
  "author": "Drew Daywalt & Oliver Jeffers",
  "publisher": "",
  "isbn": "9780399172755",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "유머",
   "감정",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "잃어버렸거나 상처받은 크레용들이 집으로 돌아오고 싶다는 편지를 보내오는 유쾌하고 따뜻한 이야기로, 색깔마다 개성 넘치는 목소리가 웃음을 자아내요.",
  "readAloud": "각 크레용의 편지를 읽을 때 목소리와 표정을 달리해 보세요, 아이가 직접 크레용이 되어 읽어도 신나요!",
  "cover": {
   "emoji": "🖍️",
   "palette": [
    "#FF6B6B",
    "#FFD93D"
   ]
  },
  "source": "curated",
  "quality": 0.72
 },
 {
  "id": "en-cave-baby-c276",
  "lang": "en",
  "title": "Cave Baby",
  "author": "Julia Donaldson & Emily Gravett",
  "publisher": "",
  "isbn": "9781529027778",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "모험",
   "가족",
   "동물",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "동굴 벽에 그림을 그리다 혼난 아기를 털북숭이 매머드가 등에 태워 달밤 나들이를 가요. 벽에 낙서하고 싶은 아이가 좋아해요.",
  "readAloud": "동물들이 등장할 때마다 목소리를 바꿔 읽어 주면 아이가 더 즐거워해요!",
  "cover": {
   "emoji": "🦣",
   "palette": [
    "#8B5E3C",
    "#1A1A2E"
   ]
  },
  "source": "curated",
  "quality": 0.6
 },
 {
  "id": "ko-구두구두-걸어라-073f",
  "lang": "ko",
  "title": "구두구두 걸어라",
  "author": "하야시 아키코",
  "publisher": "한림출판사",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "작은 구두 한 켤레가 아장아장, 깡충깡충 나들이를 가요. 걸음마를 시작한 아기의 발걸음을 꼭 닮았어요.",
  "readAloud": "아이의 발을 잡고 \"구두구두 걸어라!\" 하며 리듬감 있게 함께 읽어 보세요.",
  "cover": {
   "emoji": "👟",
   "palette": [
    "#F4A460",
    "#FFFAF0"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-손이-나왔네-afed",
  "lang": "ko",
  "title": "손이 나왔네",
  "author": "하야시 아키코",
  "publisher": "한림출판사",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "가족",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "커다란 옷 속에서 손이 쏙, 머리가 쏙, 발이 쏙! 혼자 옷을 입어 보려는 아기의 모습을 짧은 말로 보여 줘요.",
  "readAloud": "\"손이 나왔네~!\" 부분에서 아이의 손을 살짝 잡아 흔들어 주면 더욱 생생한 교감이 돼요.",
  "cover": {
   "emoji": "👶",
   "palette": [
    "#F9C74F",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-목욕은-즐거워-9b14",
  "lang": "ko",
  "title": "목욕은 즐거워",
  "author": "마쓰오카 교코 · 하야시 아키코",
  "publisher": "한림출판사",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "가족",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "목욕"
  ],
  "blurb": "혼자 목욕을 하는데 욕조에서 거북이, 펭귄, 하마가 차례로 나타나요. 목욕탕이 동물들로 가득 차는 즐거운 상상이에요.",
  "readAloud": "\"첨벙첨벙!\" \"뽀글뽀글!\" 같은 목욕 소리를 아이와 함께 신나게 따라 해 보세요.",
  "cover": {
   "emoji": "🛁",
   "palette": [
    "#A8D8EA",
    "#FFF3C4"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "ko-누구-그림자일까-3630",
  "lang": "ko",
  "title": "누구 그림자일까?",
  "author": "최숙희",
  "publisher": "보림",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "일상"
  ],
  "mood": [
   "학습",
   "잔잔한"
  ],
  "blurb": "그림자만 보고 무엇인지 맞혀 보는 놀이 책이에요. 책장을 넘기면 생각지도 못한 답이 나와 아기가 까르르 웃어요.",
  "readAloud": "그림자 페이지에서 잠깐 멈추고 \"이게 누구 그림자일까?\" 물어보며 아이 스스로 맞혀볼 시간을 주세요.",
  "cover": {
   "emoji": "🐾",
   "palette": [
    "#2C2C2C",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-응가하자-끙끙-8948",
  "lang": "ko",
  "title": "응가하자, 끙끙",
  "author": "최민오",
  "publisher": "보림",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "동물",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "배변",
   "똥"
  ],
  "blurb": "염소도, 병아리도, 하마도, 악어도 끙끙 힘을 주면 응가가 나와요! 변기와 친해져야 할 아이가 즐겁게 따라 할 수 있어요.",
  "readAloud": "\"끙끙~\" 소리를 아이와 함께 크게 따라 하며 읽으면 까르르 웃음이 터져요!",
  "cover": {
   "emoji": "💩",
   "palette": [
    "#F5C842",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-열두-띠-동물-까꿍놀이-2f12",
  "lang": "ko",
  "title": "열두 띠 동물 까꿍놀이",
  "author": "최숙희",
  "publisher": "보림",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "숫자/글자",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "쥐·소·호랑이…열두 띠 동물들이 숨었다 나타나며 까꿍 놀이를 펼쳐요. 아이가 가장 좋아하는 '까꿍' 놀이와 우리 전통 십이지를 한 번에 만날 수 있는 책이에요.",
  "readAloud": "페이지를 넘기기 전에 \"누가 숨어 있을까?\" 하고 물어보며 아이가 동물 이름을 먼저 맞혀보게 해 보세요!",
  "cover": {
   "emoji": "🐯",
   "palette": [
    "#E8412A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-엄마랑-뽀뽀-44a6",
  "lang": "ko",
  "title": "엄마랑 뽀뽀",
  "author": "김동수",
  "publisher": "보림",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "가족",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "엄마와 아기 동물들이 장면마다 쪽 뽀뽀해요. 짧은 말이 되풀이되고, 마지막에는 우리 아이 차례예요.",
  "readAloud": "책을 읽으며 실제로 아이에게 뽀뽀해 주면 훨씬 더 생생하게 감정을 나눌 수 있어요!",
  "cover": {
   "emoji": "😘",
   "palette": [
    "#FADADD",
    "#FFF8E7"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "ko-잘잘잘-123-88a9",
  "lang": "ko",
  "title": "잘잘잘 1 2 3",
  "author": "이억배",
  "publisher": "사계절",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "일상",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "“하나 하면 할머니가 지팡이를 짚는다고 잘잘잘~” 전래 동요를 따라 하나부터 열까지 세어요. 이발소와 윷놀이 같은 옛 풍경도 만날 수 있어요.",
  "readAloud": "노래처럼 부르며 손가락을 하나씩 펴 보세요.",
  "cover": {
   "emoji": "🔢",
   "palette": [
    "#F9C74F",
    "#90BE6D"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "ko-잘-자요-7f7a",
  "lang": "ko",
  "title": "잘 자요",
  "author": "안나 클라라 티돌름",
  "publisher": "사계절",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "잠자리",
   "가족",
   "동물",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "하루를 마무리하며 사랑하는 존재들에게 하나씩 \"잘 자요\"라고 인사하는 포근한 잠자리 그림책이에요. 아이가 스스로 잠드는 시간을 자연스럽고 평화롭게 받아들이도록 이끌어 줘요.",
  "readAloud": "아이가 아는 사람·동물·사물의 이름을 넣어 \"○○도 잘 자요~\"라고 함께 인사하며 읽어 보세요.",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#4A6FA5",
    "#F9EBD3"
   ]
  },
  "source": "curated",
  "quality": 0.75,
  "off": true
 },
 {
  "id": "ko-아기-오리는-어디로-갔을까요-e7df",
  "lang": "ko",
  "title": "아기 오리는 어디로 갔을까요?",
  "author": "낸시 태퍼리",
  "publisher": "비룡소",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "가족",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "나비를 따라간 아기 오리 한 마리가 사라져요. 엄마 오리가 찾아다니는 동안, 그림 구석에 숨은 아기 오리를 아이가 먼저 찾아내요.",
  "readAloud": "\"아기 오리가 어디 있을까?\" 하고 물으며 아이가 직접 페이지를 넘겨 찾아보게 유도해 보세요!",
  "cover": {
   "emoji": "🐥",
   "palette": [
    "#F9E04B",
    "#A8D8EA"
   ]
  },
  "source": "curated",
  "quality": 0.75
 },
 {
  "id": "ko-사랑해-사랑해-사랑해-48ef",
  "lang": "ko",
  "title": "사랑해 사랑해 사랑해",
  "author": "버나뎃 로제티 슈스탁",
  "publisher": "보물창고",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "자연",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "머리끝부터 발끝까지, 어제도 오늘도 내일도 사랑한다고 말해 주는 책이에요. 아기를 안고 눈을 맞추며 읽기 좋아요.",
  "readAloud": "아이를 꼭 안고 눈을 맞추며 천천히 읽어주세요, \"사랑해\"를 말할 때마다 이름을 넣어 불러주면 더욱 특별해져요.",
  "cover": {
   "emoji": "❤️",
   "palette": [
    "#F9A8C9",
    "#FFF8E7"
   ]
  },
  "source": "curated",
  "quality": 0.92
 },
 {
  "id": "ko-트럭-5a87",
  "lang": "ko",
  "title": "트럭",
  "author": "바이런 바튼",
  "publisher": "비룡소",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "탈것",
   "자동차",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "blurb": "빨간 트럭이 짐을 싣고 달리는 여정을 단순하고 굵직한 그림으로 담아낸 책으로, 탈것을 좋아하는 아이라면 페이지마다 눈을 반짝일 거예요.",
  "readAloud": "트럭이 지나갈 때마다 \"부릉부릉!\" 효과음을 함께 내며 읽어 주세요.",
  "cover": {
   "emoji": "🚛",
   "palette": [
    "#D32F2F",
    "#FDD835"
   ]
  },
  "source": "curated",
  "quality": 0.72,
  "off": true
 },
 {
  "id": "ko-비행기-fbda",
  "lang": "ko",
  "title": "비행기",
  "author": "바이런 바튼",
  "publisher": "비룡소",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "탈것",
   "일상"
  ],
  "mood": [
   "학습",
   "잔잔한"
  ],
  "blurb": "여객기, 물 위에 내리는 수상기, 짐을 나르는 화물기, 헬리콥터까지 여러 비행기가 하는 일을 굵은 선과 선명한 색으로 보여 줘요.",
  "readAloud": "비행기가 이륙하는 장면에서 \"슈웅~!\" 하는 효과음을 함께 내보세요. 아이의 몰입도가 쑥 올라가요!",
  "cover": {
   "emoji": "✈️",
   "palette": [
    "#87CEEB",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.75
 },
 {
  "id": "ko-맛있는-건-맛있어-0750",
  "lang": "ko",
  "title": "맛있는 건 맛있어",
  "author": "김양미",
  "publisher": "시공주니어",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "일상",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "편식"
  ],
  "blurb": "새는 감을 쪼아 먹고 고양이는 오이를 훔쳐 먹고, 어린 동생은 뭐든 입에 넣어요. 먹는 일을 둘러싼 아이의 생각이 꼬리를 물고 이어져요.",
  "readAloud": "좋아하는 음식 이름을 직접 외치며 읽으면 더욱 신나고 맛있게 즐길 수 있어요!",
  "cover": {
   "emoji": "🍱",
   "palette": [
    "#F4A836",
    "#FFF5E1"
   ]
  },
  "source": "curated",
  "quality": 0.7
 },
 {
  "id": "en-peek-a-who-b79f",
  "lang": "en",
  "title": "Peek-a-Who?",
  "author": "Nina Laden",
  "publisher": "",
  "isbn": "9780811826020",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "동물",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "책장의 구멍으로 살짝 보이는 그림을 보고 누구인지 맞히는 까꿍 책이에요. 마지막 장에는 거울이 있어 아기 얼굴이 나와요.",
  "readAloud": "구멍을 손가락으로 가리키며 \"누구일까~?\" 하고 천천히 뜸 들였다가 페이지를 넘겨 함께 깜짝 놀라 보세요!",
  "cover": {
   "emoji": "👀",
   "palette": [
    "#F9E04B",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-global-babies-cb42",
  "lang": "en",
  "title": "Global Babies",
  "author": "The Global Fund for Children",
  "publisher": "",
  "isbn": "9781580891745",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "가족",
   "일상",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "세계 여러 나라 아기들의 사진이 가득한 책이에요. 입은 옷과 사는 곳은 달라도 모두 사랑받는 아기라는 걸 보여 줘요.",
  "readAloud": "각 페이지의 아기 사진을 보며 \"이 아기는 어디 있을까?\", \"우리 OO이랑 닮았네!\" 하고 아이와 함께 이야기 나눠 보세요.",
  "cover": {
   "emoji": "🌍",
   "palette": [
    "#E8A87C",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-pat-the-bunny-36d3",
  "lang": "en",
  "title": "Pat the Bunny",
  "author": "Dorothy Kunhardt",
  "publisher": "",
  "isbn": "9780307120007",
  "ages": [
   "0-2"
  ],
  "level": "보드북",
  "themes": [
   "동물",
   "일상",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "폭신폭신한 토끼 털을 직접 만져볼 수 있는 촉감 보드북으로, 아기가 오감으로 세상을 탐색하는 기쁨을 선사하는 1940년대 고전 명작이에요.",
  "readAloud": "\"Pat the bunny!\" 하고 읽을 때 아이 손을 잡고 함께 토끼 털 페이지를 쓰다듬어 보세요.",
  "cover": {
   "emoji": "🐰",
   "palette": [
    "#F9E4C8",
    "#FFFFFF"
   ]
  },
  "source": "curated",
  "quality": 0.97
 },
 {
  "id": "en-hug-32d0",
  "lang": "en",
  "title": "Hug",
  "author": "Jez Alborough",
  "publisher": "",
  "isbn": "9780744582734",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "가족",
   "동물",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "아기 침팬지 보보가 정글 속 동물 친구들 사이에서 엄마를 찾아 포옹을 바라는 이야기로, \"HUG\"라는 단 한 단어로 아이의 마음을 따뜻하게 적셔 줘요.",
  "readAloud": "\"HUG!\" 페이지마다 아이와 함께 크게 외치며 실제로 꼭 안아 주세요.",
  "cover": {
   "emoji": "🤗",
   "palette": [
    "#5B8A3C",
    "#F4C842"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-freight-train-3bb7",
  "lang": "en",
  "title": "Freight Train",
  "author": "Donald Crews",
  "publisher": "",
  "isbn": "9780688117016",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "보드북",
  "themes": [
   "탈것",
   "숫자/글자",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "학습"
  ],
  "topics": [
   "기차"
  ],
  "blurb": "알록달록 화물 기차가 색깔을 입고 달려가요! 색깔과 기차 각 칸의 이름을 자연스럽게 익힐 수 있는 클래식 그림책이에요.",
  "readAloud": "칸이 나올 때마다 \"red caboose, orange tank car\"처럼 색과 이름을 함께 말해 보세요.",
  "cover": {
   "emoji": "🚂",
   "palette": [
    "#E82A2A",
    "#1A3A6B"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-chugga-chugga-choo-choo-7356",
  "lang": "en",
  "title": "Chugga-Chugga Choo-Choo",
  "author": "Kevin Lewis & Daniel Kirk",
  "publisher": "",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "탈것",
   "일상",
   "잠자리"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "topics": [
   "기차"
  ],
  "blurb": "칙칙폭폭 달리는 장난감 기차가 하루를 신나게 보내고 잠자리에 드는 이야기로, 리드미컬한 의성어 반복이 아이의 귀를 사로잡아요.",
  "readAloud": "\"Chugga-chugga choo-choo!\" 구절을 기차 소리처럼 점점 빠르게, 그리고 잠들 때는 속삭이듯 천천히 읽어 주세요.",
  "cover": {
   "emoji": "🚂",
   "palette": [
    "#E83B2A",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.78
 },
 {
  "id": "en-dig-dig-digging-987e",
  "lang": "en",
  "title": "Dig Dig Digging",
  "author": "Margaret Mayo & Alex Ayliffe",
  "publisher": "",
  "isbn": "9780805068405",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "탈것",
   "자동차",
   "일상"
  ],
  "mood": [
   "학습",
   "웃긴"
  ],
  "topics": [
   "중장비",
   "소방차"
  ],
  "blurb": "굴착기, 소방차, 트랙터 등 다양한 작업 차량들이 신나게 일하는 모습을 리드미컬한 문장으로 담아낸 책으로, 탈것을 좋아하는 아이라면 눈을 떼지 못할 거예요!",
  "readAloud": "\"Dig dig digging!\" 구절을 읽을 때 팔을 크게 굴착기처럼 움직이며 함께 소리 내어 읽어보세요.",
  "cover": {
   "emoji": "🚜",
   "palette": [
    "#F4A020",
    "#4A90D9"
   ]
  },
  "source": "curated",
  "quality": 0.85
 },
 {
  "id": "en-my-car-8bb7",
  "lang": "en",
  "title": "My Car",
  "author": "Byron Barton",
  "publisher": "",
  "isbn": "9780060296247",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "자동차",
   "탈것",
   "일상"
  ],
  "mood": [
   "학습",
   "잔잔한"
  ],
  "blurb": "샘이 자기 자동차를 아끼고 돌보며 도시를 달리는 이야기로, 자동차 부품과 운전 과정을 쉽고 친근하게 알려 줘요.",
  "readAloud": "실제 자동차를 가리키며 \"이건 뭐지?\" 하고 물어보면서 함께 읽어 보세요!",
  "cover": {
   "emoji": "🚗",
   "palette": [
    "#E8352A",
    "#F5E642"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-the-wheels-on-the-bus-5b6d",
  "lang": "en",
  "title": "The Wheels on the Bus",
  "author": "Paul O. Zelinsky",
  "publisher": "",
  "isbn": "9780525465065",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "탈것",
   "일상",
   "숫자/글자"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "버스 바퀴가 빙글빙글, 와이퍼가 쓱싹쓱싹! 아이들이 가장 좋아하는 동요를 폴 O. 젤린스키가 팝업 장치를 곁들인 그림책으로 되살렸어요.",
  "readAloud": "각 페이지의 움직이는 장치를 아이 손으로 직접 조작하게 하며 노래를 함께 불러 보세요!",
  "cover": {
   "emoji": "🚌",
   "palette": [
    "#FFCC00",
    "#E63B2E"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-dinosaurs-dinosaurs-e44e",
  "lang": "en",
  "title": "Dinosaurs, Dinosaurs",
  "author": "Byron Barton",
  "publisher": "",
  "isbn": "9780064432986",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "공룡",
   "자연"
  ],
  "mood": [
   "학습",
   "잔잔한"
  ],
  "blurb": "뿔이 있는 공룡, 등에 뼈가 있는 공룡, 크고 무서운 공룡… 다양한 공룡들이 굵고 선명한 그림으로 펼쳐지며 아이들의 공룡 사랑을 활짝 깨워 줘요.",
  "readAloud": "각 공룡의 특징을 손가락으로 짚어가며 \"이 공룡은 어떤 점이 달라?\"라고 물어보세요.",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#E8A838",
    "#4A7C59"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-dinosaur-vs-bedtime-2cb9",
  "lang": "en",
  "title": "Dinosaur vs. Bedtime",
  "author": "Bob Shea",
  "publisher": "",
  "isbn": "9781423113355",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "잠자리",
   "유머",
   "일상"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "잠자리를 앞에 두고 \"내가 이긴다!\"를 외치는 씩씩한 공룡이지만, 결국 침대 앞에서 꾸벅꾸벅, 잠이 드는 순간을 유쾌하게 담아낸 잠자리 그림책이에요.",
  "readAloud": "\"ROAR!\" 외칠 때마다 아이와 함께 큰 소리로 따라 외치면 침대 들어가기 거부감이 쏙 사라져요!",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#E63B2E",
    "#F5E6C8"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-dinosaur-dance-8284",
  "lang": "en",
  "title": "Dinosaur Dance!",
  "author": "Sandra Boynton",
  "publisher": "",
  "isbn": "9781481480994",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "공룡",
   "일상",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "다양한 공룡들이 저마다의 개성 넘치는 춤을 신나게 추는 모습을 유머러스하게 담은 보드북으로, 아이들이 몸을 들썩이며 함께 즐길 수 있어요!",
  "readAloud": "각 공룡의 춤 동작을 따라 몸을 흔들며 읽어 주세요, 아이가 직접 일어나 춤추게 해도 좋아요!",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#F4A636",
    "#6DC8E0"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-hello-world-solar-system-e868",
  "lang": "en",
  "title": "Hello, World! Solar System",
  "author": "Jill McDonald",
  "publisher": "",
  "isbn": "9780553521030",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "우주",
   "자연"
  ],
  "mood": [
   "학습",
   "따뜻한"
  ],
  "blurb": "태양계의 행성들을 밝고 귀여운 그림과 함께 쉽고 재미있게 소개해 주는 책으로, 어린 아이들이 우주에 첫발을 내딛기에 딱 좋아요!",
  "readAloud": "각 행성 페이지에서 \"이 행성 이름이 뭘까?\" 하고 물으며 아이가 직접 따라 말해 보게 해 주세요.",
  "cover": {
   "emoji": "🪐",
   "palette": [
    "#1B2A6B",
    "#F9D84B"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-zoom-rocket-zoom-32b5",
  "lang": "en",
  "title": "Zoom, Rocket, Zoom!",
  "author": "Margaret Mayo & Alex Ayliffe",
  "publisher": "",
  "isbn": "9780802727909",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "탈것",
   "우주",
   "자연",
   "모험"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "로켓, 우주왕복선, 달 탐사차까지! 하늘을 가로질러 우주로 날아오르는 다양한 탈것들을 신나는 리듬감 넘치는 문장으로 만나 보세요.",
  "readAloud": "\"Zoom~!\" 부분에서 아이와 함께 두 팔을 쭉 뻗으며 로켓 소리를 흉내 내 보세요!",
  "cover": {
   "emoji": "🚀",
   "palette": [
    "#1B2A6B",
    "#F4A623"
   ]
  },
  "source": "curated",
  "quality": 0.72
 },
 {
  "id": "en-jamberry-1af2",
  "lang": "en",
  "title": "Jamberry",
  "author": "Bruce Degen",
  "publisher": "",
  "isbn": "9780694006519",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "음식",
   "환상",
   "자연",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "곰과 아이가 함께 딸기, 블루베리, 라즈베리 등 온갖 베리가 가득한 환상의 세계를 신나게 누비는 이야기로, 리드미컬한 말놀이가 읽는 재미를 두 배로 높여 줘요.",
  "readAloud": "\"Boomberry, zoomberry\" 같은 신조어 구절을 아이와 함께 큰 소리로 따라 읽으며 박자를 맞춰 보세요!",
  "cover": {
   "emoji": "🍓",
   "palette": [
    "#D94F5C",
    "#4AAD52"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-yummy-yucky-7529",
  "lang": "en",
  "title": "Yummy Yucky",
  "author": "Leslie Patricelli",
  "publisher": "",
  "isbn": "9780763619503",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "음식",
   "감정",
   "일상"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "topics": [
   "편식"
  ],
  "blurb": "스파게티는 냠냠(yummy), 지렁이는 으악(yucky)! 맛있는 것과 맛없는 것을 대비하며 아이가 언어와 감각을 신나게 익히는 보드북이에요.",
  "readAloud": "\"yummy\"와 \"yucky\"를 읽을 때 목소리와 표정을 과장되게 바꿔가며 읽으면 아이가 깔깔 웃으며 따라 해요!",
  "cover": {
   "emoji": "😋",
   "palette": [
    "#F9E04B",
    "#5DBB63"
   ]
  },
  "source": "curated",
  "quality": 0.82
 },
 {
  "id": "en-eating-the-alphabet-0425",
  "lang": "en",
  "title": "Eating the Alphabet",
  "author": "Lois Ehlert",
  "publisher": "",
  "isbn": "9780152244361",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "음식",
   "자연"
  ],
  "mood": [
   "학습",
   "잔잔한"
  ],
  "topics": [
   "편식"
  ],
  "blurb": "A부터 Z까지 알파벳 순서로 알록달록한 과일과 채소를 소개하는 책으로, 선명한 콜라주 그림이 눈을 사로잡아요.",
  "readAloud": "각 페이지에서 알파벳을 함께 소리 내어 말하고, 아이가 아는 채소나 과일을 찾아보게 해주세요!",
  "cover": {
   "emoji": "🍎",
   "palette": [
    "#E8F5A3",
    "#F4A623"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-time-for-bed-ee5b",
  "lang": "en",
  "title": "Time for Bed",
  "author": "Mem Fox & Jane Dyer",
  "publisher": "",
  "isbn": "9780152010669",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "잠자리",
   "동물",
   "가족"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "blurb": "엄마 동물들이 아기에게 \"이제 잘 시간이야\"라고 속삭이는 자장가 같은 그림책으로, 반복되는 리듬이 아이를 포근하게 잠자리로 이끌어 줘요.",
  "readAloud": "각 동물 엄마의 목소리를 부드럽게 낮추어 가며 읽어 주면 아이가 자연스럽게 졸음을 느낄 수 있어요.",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#4A6FA5",
    "#F7E6C4"
   ]
  },
  "source": "curated",
  "quality": 0.9
 },
 {
  "id": "en-llama-llama-red-pajama-dea5",
  "lang": "en",
  "title": "Llama Llama Red Pajama",
  "author": "Anna Dewdney",
  "publisher": "",
  "isbn": "9780670059836",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "잠자리",
   "가족",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "걱정"
  ],
  "blurb": "잠자리에 든 아기 라마가 엄마를 기다리며 불안해하는 마음을 리드미컬한 문장으로 담아낸 책으로, 엄마는 항상 곁에 있다는 따뜻한 메시지를 전해요.",
  "readAloud": "\"llama llama\" 부분을 아이와 함께 리듬감 있게 반복해서 읽어 보세요!",
  "cover": {
   "emoji": "🦙",
   "palette": [
    "#D94F3D",
    "#F7E6C4"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "en-ten-nine-eight-288a",
  "lang": "en",
  "title": "Ten, Nine, Eight",
  "author": "Molly Bang",
  "publisher": "",
  "isbn": "9780688009069",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "숫자/글자",
   "가족",
   "잠자리",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "열부터 하나까지 거꾸로 세며 잠자리에 드는 아이와 아빠의 다정한 밤을 담은 그림책으로, 숫자를 자연스럽게 익히며 포근한 취침 루틴을 만들어 줘요.",
  "readAloud": "아이와 함께 10부터 1까지 손가락으로 짚어가며 천천히 세어 보세요.",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#1B3A6B",
    "#F5C842"
   ]
  },
  "source": "curated",
  "quality": 0.93
 },
 {
  "id": "en-where-is-baby-s-belly-button-d6a6",
  "lang": "en",
  "title": "Where Is Baby's Belly Button?",
  "author": "Karen Katz",
  "publisher": "",
  "isbn": "9781416987338",
  "ages": [
   "0-2"
  ],
  "level": "보드북",
  "themes": [
   "일상",
   "가족",
   "감정"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "플랩을 들추며 아기의 눈, 귀, 배꼽을 찾아가는 까꿍 놀이 그림책으로, 아기 자신의 몸을 즐겁게 인식하게 해 줘요.",
  "readAloud": "플랩을 넘기기 전에 \"배꼽이 어디 있을까?\" 하고 아이 배를 살짝 간지럽히며 읽어 보세요!",
  "cover": {
   "emoji": "👶",
   "palette": [
    "#F9C74F",
    "#F4845F"
   ]
  },
  "source": "curated",
  "quality": 0.88
 },
 {
  "id": "en-hop-on-pop-6675",
  "lang": "en",
  "title": "Hop on Pop",
  "author": "Dr. Seuss",
  "publisher": "",
  "isbn": "9780394800295",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "숫자/글자",
   "유머",
   "가족",
   "일상"
  ],
  "mood": [
   "웃긴",
   "잔잔한"
  ],
  "blurb": "짧고 리듬감 넘치는 단어들이 반복되며 아이가 자연스럽게 영어 파닉스를 익힐 수 있는 닥터 수스의 대표 입문 리더스예요. 아빠 위에 껑충 뛰어오르는 장면까지, 읽는 내내 웃음이 터져요!",
  "readAloud": "한 줄씩 손가락으로 짚어가며 아이와 함께 소리 내어 따라 읽어 보세요, 운율이 살아 있어 금세 외울 수 있어요!",
  "cover": {
   "emoji": "🐱",
   "palette": [
    "#E8F4FC",
    "#F7C948"
   ]
  },
  "source": "curated",
  "quality": 0.95
 },
 {
  "id": "ko-truck-bujireon",
  "lang": "ko",
  "title": "트럭은 부지런해요",
  "author": "바이런 바튼",
  "publisher": "보물창고",
  "isbn": "9788961700733",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "자동차",
   "탈것",
   "일상"
  ],
  "mood": [
   "학습",
   "잔잔한"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "길 위의 트럭들이 저마다 부지런히 일해요. 굵은 선과 짧은 문장이라 차를 좋아하는 아기의 첫 책으로 좋아요.",
  "readAloud": "트럭이 나올 때마다 \"부릉부릉\" 소리를 내며 가리켜 보세요.",
  "cover": {
   "emoji": "🚚",
   "palette": [
    "#ffd35c",
    "#dff0ff"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-jal-jayo-dalnim",
  "lang": "ko",
  "title": "잘 자요, 달님",
  "author": "마거릿 와이즈 브라운",
  "publisher": "시공주니어",
  "isbn": "9788952782885",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "잠자리",
   "일상"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "토끼"
  ],
  "blurb": "초록빛 방에 누운 아기 토끼가 달님, 의자, 벙어리장갑에게 하나씩 잘 자라고 인사해요. 방이 조금씩 어두워지며 잠이 와요.",
  "readAloud": "목소리를 점점 작게 하고, 우리 방 물건에도 \"잘 자\"라고 인사해 보세요.",
  "cover": {
   "emoji": "🌙",
   "palette": [
    "#2f6b4f",
    "#ffe9a8"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-ttong-i-pungdeong",
  "lang": "ko",
  "title": "똥이 풍덩!",
  "author": "알로나 프랑켈",
  "publisher": "비룡소",
  "isbn": "9788949180762",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "가족"
  ],
  "mood": [
   "학습",
   "따뜻한"
  ],
  "topics": [
   "배변",
   "똥"
  ],
  "blurb": "기저귀를 차던 아이가 변기와 친해져 혼자 쓰게 되기까지를 차근차근 보여 줘요. 남자아이 편과 여자아이 편이 따로 있어요.",
  "readAloud": "변기 옆에 두고, 책 속 아이처럼 천천히 앉아 보게 해 주세요.",
  "cover": {
   "emoji": "🚽",
   "palette": [
    "#bfe3f5",
    "#fff3d6"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-gom-sanyang",
  "lang": "ko",
  "title": "곰 사냥을 떠나자",
  "author": "마이클 로젠",
  "publisher": "시공주니어",
  "isbn": "9788952739896",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "보드북",
  "themes": [
   "모험",
   "가족",
   "동물",
   "자연"
  ],
  "mood": [
   "모험",
   "웃긴"
  ],
  "topics": [
   "곰"
  ],
  "blurb": "온 가족이 풀밭과 강과 진흙을 지나 곰을 찾으러 가요. 되풀이되는 말이 신나서 몸으로 따라 하게 돼요.",
  "readAloud": "풀밭은 사각사각, 진흙은 처벅처벅, 걷는 시늉을 하며 읽어 보세요.",
  "cover": {
   "emoji": "🐻",
   "palette": [
    "#cfe8b0",
    "#fff6dc"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-baegopeun-aebeolle",
  "lang": "ko",
  "title": "아주아주 배고픈 애벌레",
  "author": "에릭 칼",
  "publisher": "시공주니어",
  "isbn": "9791165799892",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "음식",
   "자연",
   "숫자/글자"
  ],
  "mood": [
   "학습",
   "따뜻한"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "작은 애벌레가 월요일부터 날마다 사과, 자두, 배를 먹고 쑥쑥 자라 나비가 돼요. 요일과 숫자가 저절로 귀에 들어와요.",
  "readAloud": "뚫린 구멍에 손가락을 넣으며 몇 개를 먹었는지 세어 보세요.",
  "cover": {
   "emoji": "🐛",
   "palette": [
    "#8cc63f",
    "#fff3c9"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-allokdallok-dongmulwon",
  "lang": "ko",
  "title": "알록달록 동물원",
  "author": "로이스 앨러트",
  "publisher": "시공주니어",
  "isbn": "9788952783202",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "숫자/글자",
   "그림그리기"
  ],
  "mood": [
   "학습",
   "웃긴"
  ],
  "blurb": "동그라미, 세모, 네모가 겹쳐 호랑이가 되고, 한 장 넘기면 쥐가 돼요. 모양이 하나씩 빠질 때마다 아홉 동물이 차례로 나타나요.",
  "readAloud": "색종이를 동그라미, 세모로 오려 우리만의 동물을 만들어 보세요.",
  "cover": {
   "emoji": "🐯",
   "palette": [
    "#f26b3a",
    "#ffe14d"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-himsen-jungjangbi",
  "lang": "ko",
  "title": "힘센 중장비",
  "author": "베크 와드",
  "publisher": "비룡소",
  "isbn": "9788949181196",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "자동차",
   "탈것"
  ],
  "mood": [
   "학습"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "레미콘, 크레인, 굴삭기, 불도저가 어떻게 움직이는지 날개를 들추고 탭을 당기며 알아봐요.",
  "readAloud": "공사장을 지날 때 책에서 본 중장비를 함께 찾아보세요.",
  "cover": {
   "emoji": "🚜",
   "palette": [
    "#f7b733",
    "#e9eef2"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-ibul-deopgi-jeone",
  "lang": "ko",
  "title": "이불을 덮기 전에",
  "author": "김유진",
  "publisher": "창비",
  "isbn": "9788936455217",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "잠자리",
   "감정",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "밤마다 자기 싫은 아이 곁에 체크무늬 잠옷을 입은 토닥이가 찾아와요. 하루 이야기를 들어 주고 이불 놀이를 하다 꿈속으로 떠나요.",
  "readAloud": "이불을 덮어 주며 오늘 하루 가장 좋았던 일을 하나씩 말해 보세요.",
  "cover": {
   "emoji": "🛏️",
   "palette": [
    "#5b6fa8",
    "#ffeec2"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-ibul-e-pok",
  "lang": "ko",
  "title": "이불에 폭!",
  "author": "한얼",
  "publisher": "책읽는곰",
  "isbn": "9791158363734",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "잠자리",
   "동물"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "blurb": "다람쥐는 낙엽 이불, 병아리는 짚 이불, 두더지는 흙 이불. 아기 동물들이 저마다 이불을 덮고 잠들어요. 이제 우리 아이 차례예요.",
  "readAloud": "\"폭!\" 할 때마다 이불로 아이를 포근하게 감싸 주세요.",
  "cover": {
   "emoji": "🐿️",
   "palette": [
    "#f2c6a0",
    "#fff7e6"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-ttarattatta-jadongcha",
  "lang": "ko",
  "title": "따라따따 자동차",
  "author": "정은정",
  "publisher": "책읽는곰",
  "isbn": "9791158361877",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "보드북",
  "themes": [
   "자동차",
   "모험",
   "환상"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "“따라따따 빵빵, 따라따따 뿡뿡!” 자동차가 땅속으로, 바닷속으로, 하늘 위로 달려요. 되풀이되는 구호를 따라 하는 말놀이 책이에요.",
  "readAloud": "아이를 무릎에 앉히고 핸들을 돌리며 구호를 함께 외쳐 보세요.",
  "cover": {
   "emoji": "🚗",
   "palette": [
    "#ef6a5a",
    "#d8f0ff"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-eorinijip-geurigi",
  "lang": "ko",
  "title": "어린이집 그리기 놀이",
  "author": "김영명",
  "publisher": "사계절",
  "isbn": "9788958283454",
  "ages": [
   "0-2",
   "3-4"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "그림그리기",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "topics": [
   "등원"
  ],
  "blurb": "어린이집에 곧 가거나 막 다니기 시작한 아이를 위한 책이에요. 친구들과 그림을 그리며 노는 모습을 미리 만나 봐요.",
  "readAloud": "\"어린이집에 가면 무엇을 그리고 싶어?\" 하고 물어보세요.",
  "cover": {
   "emoji": "🖍️",
   "palette": [
    "#ffd1dc",
    "#e5f6ff"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-udangtangtang-gongryong",
  "lang": "ko",
  "title": "우당탕탕 꼬마 공룡",
  "author": "펠리시티 브룩스",
  "publisher": "어스본코리아",
  "isbn": "9791171200191",
  "ages": [
   "0-2"
  ],
  "level": "보드북",
  "themes": [
   "공룡",
   "친구",
   "가족"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "구멍에 손가락을 쏙 넣으면 손가락이 꼬마 공룡의 팔이 돼요. 트리케라톱스의 뿔을 만지고 친구와 첨벙첨벙 물놀이를 해요.",
  "readAloud": "아이 손가락을 구멍에 넣어 주고 발을 쿵쿵 구르며 읽어 보세요.",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#8fce7a",
    "#fff0d0"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-gongryong-ppyeoda",
  "lang": "ko",
  "title": "와! 공룡 뼈다",
  "author": "바이런 바튼",
  "publisher": "비룡소",
  "isbn": "9788949110981",
  "ages": [
   "0-2",
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "공룡",
   "모험"
  ],
  "mood": [
   "학습",
   "모험"
  ],
  "blurb": "땅속에서 공룡 뼈를 찾아 파내고, 싸서 트럭에 싣고, 박물관에서 하나씩 맞춰요. 공룡 뼈가 어떻게 박물관에 왔는지 쉽게 알려 줘요.",
  "readAloud": "블록을 이불 속에 숨겨 놓고 뼈 찾기 놀이를 해 보세요.",
  "cover": {
   "emoji": "🦴",
   "palette": [
    "#e8b04a",
    "#dcefff"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-uju-bihaengsa",
  "lang": "ko",
  "title": "우주 비행사가 되고 싶어요",
  "author": "바이런 바튼",
  "publisher": "비룡소",
  "isbn": "9788949111254",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "우주",
   "일상"
  ],
  "mood": [
   "학습",
   "모험"
  ],
  "blurb": "우주 비행사가 우주선에서 어떻게 먹고 자고 일하는지 굵은 선과 짧은 글로 보여 줘요. 우주에 막 관심이 생긴 아이에게 잘 맞아요.",
  "readAloud": "우주에서처럼 천천히 걸으며 밥 먹는 시늉을 해 보세요.",
  "cover": {
   "emoji": "🧑‍🚀",
   "palette": [
    "#27407a",
    "#ffe27a"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-peter-ui-uija",
  "lang": "ko",
  "title": "피터의 의자",
  "author": "에즈라 잭 키츠",
  "publisher": "시공주니어",
  "isbn": "9788972592006",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "새동생"
  ],
  "blurb": "새로 태어난 동생에게 내 것을 하나씩 내주게 된 피터가 작은 의자만은 들고 나가요. 그런데 앉아 보니 이제 의자가 너무 작아요.",
  "readAloud": "아이가 아기 때 쓰던 물건을 꺼내 보며 얼마나 자랐는지 이야기해 보세요.",
  "cover": {
   "emoji": "🪑",
   "palette": [
    "#f2a0a8",
    "#dff0d8"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-dongsaeng-taeeonal",
  "lang": "ko",
  "title": "동생이 태어날 거야",
  "author": "존 버닝햄",
  "publisher": "웅진주니어",
  "isbn": "9788901107615",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "가족",
   "감정",
   "환상"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "새동생"
  ],
  "blurb": "엄마 배 속에 동생이 있어요. 아이는 동생이 요리사가 될까, 선원이 될까 상상하며 기대했다가 걱정했다가 해요. 동생을 기다리는 열 달을 담았어요.",
  "readAloud": "\"동생은 커서 무엇이 될까?\" 하고 번갈아 상상해 보세요.",
  "cover": {
   "emoji": "👶",
   "palette": [
    "#f7d9a8",
    "#e3eefc"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-danggeun-yuchiwon",
  "lang": "ko",
  "title": "당근 유치원",
  "author": "안녕달",
  "publisher": "창비",
  "isbn": "9788936455484",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "감정",
   "동물",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "topics": [
   "등원",
   "토끼"
  ],
  "blurb": "새 유치원에 간 아기 토끼는 덩치도 목소리도 큰 곰 선생님이 낯설어요. 조금씩 마음을 열다 보니 유치원이 좋아져요.",
  "readAloud": "유치원에 가기 전날 읽고 \"우리 선생님은 어떤 동물을 닮았을까?\" 이야기해 보세요.",
  "cover": {
   "emoji": "🥕",
   "palette": [
    "#f58f3c",
    "#fff4df"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-nan-tomato",
  "lang": "ko",
  "title": "난 토마토 절대 안 먹어",
  "author": "로렌 차일드",
  "publisher": "국민서관",
  "isbn": "9788911020003",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "음식",
   "가족",
   "유머"
  ],
  "mood": [
   "웃긴"
  ],
  "topics": [
   "편식"
  ],
  "blurb": "당근은 ‘오렌지뽕가지뽕’, 으깬 감자는 ‘구름보푸라기’! 오빠가 새 이름을 붙여 주자 안 먹겠다던 동생이 한 입씩 먹기 시작해요.",
  "readAloud": "저녁 반찬에 엉뚱한 이름을 함께 지어 주세요.",
  "cover": {
   "emoji": "🍅",
   "palette": [
    "#e4523f",
    "#fdf1d0"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-sophie-hwanamyeon",
  "lang": "ko",
  "title": "소피가 화나면, 정말 정말 화나면",
  "author": "몰리 뱅",
  "publisher": "책읽는곰",
  "isbn": "9788993242935",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "화"
  ],
  "blurb": "언니에게 고릴라 인형을 빼앗긴 소피의 화가 폭발해요. 밖으로 달려 나가 나무에 오르고 바다를 바라보다 마음이 가라앉으면 집으로 돌아와요.",
  "readAloud": "\"너는 화가 나면 어떻게 해?\" 하고 마음을 가라앉히는 방법을 함께 찾아보세요.",
  "cover": {
   "emoji": "🌋",
   "palette": [
    "#d83a2b",
    "#ffd24a"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-mureup-ttakji",
  "lang": "ko",
  "title": "무릎딱지",
  "author": "샤를로트 문드리크",
  "publisher": "한울림어린이",
  "isbn": "9788991871670",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "가족"
  ],
  "mood": [
   "잔잔한"
  ],
  "topics": [
   "이별"
  ],
  "blurb": "엄마를 잃은 아이가 슬픔과 화를 지나, 엄마가 마음속에 있다는 걸 알게 돼요. 죽음을 겪은 아이와 천천히 읽을 수 있는 책이에요.",
  "readAloud": "첫 문장부터 엄마의 죽음이 나와요. 어른이 먼저 읽고, 아이 곁에서 읽어 주세요.",
  "cover": {
   "emoji": "🩹",
   "palette": [
    "#c8322f",
    "#ffe3d3"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-nun-oneun-nal",
  "lang": "ko",
  "title": "눈 오는 날",
  "author": "에즈라 잭 키츠",
  "publisher": "비룡소",
  "isbn": "9788949110172",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "자연"
  ],
  "mood": [
   "잔잔한",
   "따뜻한"
  ],
  "topics": [
   "눈"
  ],
  "blurb": "아침에 눈을 뜨니 온 세상이 하얘요. 피터가 발자국을 찍고 눈덩이를 주머니에 넣으며 눈 오는 날을 실컷 즐겨요.",
  "readAloud": "눈 밟는 소리를 \"뽀드득\" 하고 함께 내 보세요.",
  "cover": {
   "emoji": "❄️",
   "palette": [
    "#cfe6f7",
    "#e8503a"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-kkaman-crepas",
  "lang": "ko",
  "title": "까만 크레파스",
  "author": "나카야 미와",
  "publisher": "웅진주니어",
  "isbn": "9788901036373",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "그림그리기",
   "친구",
   "감정"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "친구들이 그림을 망친다며 끼워 주지 않던 까만 크레파스. 엉망이 된 도화지를 까맣게 칠하고 샤프가 슥슥 긁자 멋진 그림이 나타나요.",
  "readAloud": "크레파스로 알록달록 칠한 뒤 까맣게 덮고 긁어 그리는 놀이를 해 보세요.",
  "cover": {
   "emoji": "🖤",
   "palette": [
    "#2b2b33",
    "#ffd95e"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-bureungbureung-joha",
  "lang": "ko",
  "title": "부릉부릉 자동차가 좋아",
  "author": "리처드 스캐리",
  "publisher": "보물창고",
  "isbn": "9788961700023",
  "ages": [
   "3-4",
   "5-6"
  ],
  "level": "그림책",
  "themes": [
   "자동차",
   "탈것",
   "유머"
  ],
  "mood": [
   "웃긴",
   "학습"
  ],
  "topics": [
   "중장비"
  ],
  "blurb": "돼지 가족의 여행길에 연필 자동차, 바나나 자동차, 치즈 자동차까지 온갖 차가 쏟아져 나와요. 어느 쪽을 펴도 볼거리가 가득해요.",
  "readAloud": "페이지마다 숨은 풍뎅이 노랑이를 먼저 찾는 사람이 이기는 놀이를 해 보세요.",
  "cover": {
   "emoji": "🚕",
   "palette": [
    "#f5c542",
    "#cfe9ff"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-geopjaengi-billy",
  "lang": "ko",
  "title": "겁쟁이 빌리",
  "author": "앤서니 브라운",
  "publisher": "비룡소",
  "isbn": "9788949111636",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "감정",
   "잠자리",
   "가족"
  ],
  "mood": [
   "따뜻한",
   "잔잔한"
  ],
  "topics": [
   "걱정"
  ],
  "blurb": "모자도 구름도 비도 걱정인 빌리에게 할머니가 걱정 인형을 줘요. 자기 전에 걱정을 하나씩 말하고 베개 밑에 넣으면 인형이 대신 걱정해 줘요.",
  "readAloud": "자기 전에 걱정 하나를 인형에게 말하고 베개 밑에 넣어 보세요.",
  "cover": {
   "emoji": "🪆",
   "palette": [
    "#6b8fc9",
    "#ffe6b3"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-kkumeul-meokneun-yojeong",
  "lang": "ko",
  "title": "꿈을 먹는 요정",
  "author": "미하엘 엔데",
  "publisher": "시공주니어",
  "isbn": "9788952783226",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "잠자리",
   "환상",
   "공주",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "잠을 가장 잘 자는 사람이 왕이 되는 단잠나라에서, 단꿈 공주는 밤마다 무서운 꿈을 꿔요. 왕은 공주를 도울 방법을 찾아 직접 길을 떠나요.",
  "readAloud": "무서운 꿈을 꾼 날 읽고, 꿈을 먹는 요정을 부르는 말을 함께 지어 보세요.",
  "cover": {
   "emoji": "😴",
   "palette": [
    "#3e4a89",
    "#f4d6ff"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-nae-meotdaero-gongju",
  "lang": "ko",
  "title": "내 멋대로 공주",
  "author": "배빗 콜",
  "publisher": "비룡소",
  "isbn": "9788949111391",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "공주",
   "유머",
   "모험"
  ],
  "mood": [
   "웃긴"
  ],
  "blurb": "결혼하기 싫은 공주가 찾아오는 왕자들을 하나씩 거뜬히 물리쳐요. 오토바이를 타고 달리는, 자기 일은 자기가 정하는 공주예요.",
  "readAloud": "\"내가 공주라면 어떤 시험을 낼까?\" 하고 이야기해 보세요.",
  "cover": {
   "emoji": "👑",
   "palette": [
    "#e86fa0",
    "#fff0b8"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-chuldong-119",
  "lang": "ko",
  "title": "출동 119! 우리가 간다",
  "author": "김종민",
  "publisher": "사계절",
  "isbn": "9788958285427",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "자동차"
  ],
  "mood": [
   "학습",
   "모험"
  ],
  "topics": [
   "소방차"
  ],
  "blurb": "구조대원의 하루를 따라가며 소방서와 소방차, 장비를 구석구석 둘러봐요. 작가가 소방관들과 지내며 직접 보고 그렸어요.",
  "readAloud": "그림 속 소방차 종류를 찾아보고, 119에 전화하는 법을 연습해 보세요.",
  "cover": {
   "emoji": "🚒",
   "palette": [
    "#d9372a",
    "#f3f3f3"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-teullyeodo-gwaenchana",
  "lang": "ko",
  "title": "틀려도 괜찮아",
  "author": "마키타 신지",
  "publisher": "토토북",
  "isbn": "9788990611260",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "일상",
   "감정",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "학습"
  ],
  "topics": [
   "등원",
   "걱정"
  ],
  "blurb": "손을 들기가 겁나는 아이에게 교실은 틀리면서 답을 찾아가는 곳이라고 말해 줘요. 학교에 들어가는 아이에게 힘이 되는 책이에요.",
  "readAloud": "\"틀려도 괜찮아\"를 큰 소리로 함께 외치고, 어른이 틀렸던 이야기도 들려주세요.",
  "cover": {
   "emoji": "🙋",
   "palette": [
    "#8fc7e8",
    "#fff2c2"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-gonchung-gamyeon",
  "lang": "ko",
  "title": "알아맞혀 봐! 곤충 가면 놀이",
  "author": "안은영",
  "publisher": "천개의바람",
  "isbn": "9791187287735",
  "ages": [
   "3-4",
   "5-6",
   "7-9"
  ],
  "level": "그림책",
  "themes": [
   "동물",
   "자연"
  ],
  "mood": [
   "학습",
   "웃긴"
  ],
  "topics": [
   "곤충"
  ],
  "blurb": "곤충 얼굴로 만든 가면을 쓴 아이들이 퀴즈를 내요. 눈과 입, 더듬이를 보고 어떤 곤충인지 맞히다 보면 곤충이 어떻게 사는지도 알게 돼요.",
  "readAloud": "책장을 넘기기 전에 답을 정하고, 누가 더 많이 맞히는지 겨뤄 보세요.",
  "cover": {
   "emoji": "🐞",
   "palette": [
    "#5fae57",
    "#ffe070"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-manbok-tteokjip",
  "lang": "ko",
  "title": "만복이네 떡집",
  "author": "김리리",
  "publisher": "비룡소",
  "isbn": "9788949161341",
  "ages": [
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "음식",
   "환상",
   "친구",
   "유머"
  ],
  "mood": [
   "웃긴",
   "따뜻한"
  ],
  "blurb": "마음과 달리 나쁜 말이 툭툭 튀어나오는 만복이가 신기한 떡집을 발견해요. 떡을 하나씩 먹을 때마다 만복이가 조금씩 달라져요.",
  "readAloud": "어떤 힘이 있는 떡을 먹고 싶은지 이름을 지어 보세요.",
  "cover": {
   "emoji": "🍡",
   "palette": [
    "#f6b6c1",
    "#fff6e0"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-chaek-meokneun-yeou",
  "lang": "ko",
  "title": "책 먹는 여우",
  "author": "프란치스카 비어만",
  "publisher": "주니어김영사",
  "isbn": "9788934908067",
  "ages": [
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "동물",
   "유머",
   "음식"
  ],
  "mood": [
   "웃긴"
  ],
  "blurb": "책을 너무 좋아해서 다 읽은 뒤 소금과 후추를 뿌려 먹는 여우 아저씨 이야기예요. 책이 떨어지자 엉뚱한 일이 벌어져요.",
  "readAloud": "여우 아저씨가 좋아할 만한 책을 집에서 골라 보세요.",
  "cover": {
   "emoji": "🦊",
   "palette": [
    "#e07a2f",
    "#fff1d6"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-hwayoil-dukkeobi",
  "lang": "ko",
  "title": "화요일의 두꺼비",
  "author": "러셀 에릭슨",
  "publisher": "사계절",
  "isbn": "9788958287483",
  "ages": [
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "동물",
   "친구",
   "모험"
  ],
  "mood": [
   "따뜻한",
   "모험"
  ],
  "blurb": "올빼미에게 잡힌 두꺼비는 다가오는 화요일에 먹힐 운명이에요. 그런데 날마다 이야기를 나누며 둘은 조금씩 친구가 되어 가요.",
  "readAloud": "하루에 한 장씩 읽으며 화요일까지 며칠 남았는지 세어 보세요.",
  "cover": {
   "emoji": "🐸",
   "palette": [
    "#6f9e4f",
    "#ffe9b0"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-mokgirin-ssi",
  "lang": "ko",
  "title": "목기린 씨, 타세요!",
  "author": "이은정",
  "publisher": "창비",
  "isbn": "9788936414054",
  "ages": [
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "동물",
   "탈것",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "목이 너무 길어 마을버스를 탈 수 없는 목기린 씨. 이웃들이 머리를 맞대고 모두가 탈 수 있는 버스를 고민해요.",
  "readAloud": "모두가 탈 수 있는 버스를 그림으로 그려 보세요.",
  "cover": {
   "emoji": "🦒",
   "palette": [
    "#f4c430",
    "#d7efff"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-gipeun-bam-piltong",
  "lang": "ko",
  "title": "깊은 밤 필통 안에서",
  "author": "길상효",
  "publisher": "비룡소",
  "isbn": "9788949162072",
  "ages": [
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "환상",
   "일상",
   "친구"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "깊은 밤, 필통 안에서 연필들이 오늘 있었던 일을 이야기해요. 처음 글씨를 쓰고 어려운 문제를 푸는 아이를 연필들이 응원해요.",
  "readAloud": "필통을 열고 \"오늘 연필은 어떤 하루였을까?\" 하고 상상해 보세요.",
  "cover": {
   "emoji": "✏️",
   "palette": [
    "#31456e",
    "#ffd76a"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-schoolbus-taeyanggye",
  "lang": "ko",
  "title": "신기한 스쿨버스 4: 태양계에서 길을 잃다",
  "author": "조애너 콜",
  "publisher": "비룡소",
  "isbn": "9788949154046",
  "ages": [
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "우주",
   "탈것",
   "모험"
  ],
  "mood": [
   "학습",
   "모험"
  ],
  "blurb": "프리즐 선생님 반 아이들이 스쿨버스를 타고 우주로 떠나 태양계 행성들을 차례로 만나요. 이야기와 과학 정보를 함께 읽어요.",
  "readAloud": "행성마다 가장 놀라운 사실을 하나씩 골라 보세요.",
  "cover": {
   "emoji": "🚌",
   "palette": [
    "#1f2f5c",
    "#ffcf3f"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-gongju-deung-garyeowo",
  "lang": "ko",
  "title": "공주는 등이 가려워",
  "author": "수지 모건스턴",
  "publisher": "비룡소",
  "isbn": "9788949160313",
  "ages": [
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "공주",
   "유머"
  ],
  "mood": [
   "웃긴"
  ],
  "blurb": "모기에 물려 등이 가려운 공주가 등을 긁어 줄 왕자를 찾아요. 책을 좋아하는 공주가 고른 사람은 누구일까요?",
  "readAloud": "왕자들이 나올 때마다 점수를 매겨 보세요.",
  "cover": {
   "emoji": "🦟",
   "palette": [
    "#f29bb7",
    "#eaf7d9"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "ko-gaeguri-dukkeobi",
  "lang": "ko",
  "title": "개구리와 두꺼비는 친구",
  "author": "아놀드 로벨",
  "publisher": "비룡소",
  "isbn": "9788949160016",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "책읽기",
  "themes": [
   "친구",
   "동물",
   "일상"
  ],
  "mood": [
   "따뜻한",
   "웃긴"
  ],
  "blurb": "개구리는 두꺼비의 단추를 함께 찾아 주고, 두꺼비는 아픈 개구리에게 차를 가져다줘요. 짧은 이야기 다섯 편이라 혼자 읽기를 시작할 때 좋아요.",
  "readAloud": "개구리와 두꺼비를 나눠 맡아 번갈아 읽어 보세요.",
  "cover": {
   "emoji": "🐸",
   "palette": [
    "#7aa457",
    "#f6e7c1"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "en-princess-in-black",
  "lang": "en",
  "title": "The Princess in Black",
  "author": "Shannon Hale & Dean Hale",
  "publisher": "Candlewick",
  "isbn": "9780763665104",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "초기챕터북",
  "themes": [
   "공주",
   "모험",
   "유머"
  ],
  "mood": [
   "웃긴",
   "모험"
  ],
  "blurb": "분홍 드레스를 입은 매그놀리아 공주의 비밀! 괴물 경보가 울리면 검은 옷으로 갈아입고 염소를 지키러 달려가요. 짧은 장으로 나뉘어 혼자 읽기 좋아요.",
  "readAloud": "괴물이 나오면 망토를 두르고 함께 출동하는 시늉을 해 보세요.",
  "cover": {
   "emoji": "🦸‍♀️",
   "palette": [
    "#26262e",
    "#f49ac1"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "en-dinosaurs-before-dark",
  "lang": "en",
  "title": "Dinosaurs Before Dark",
  "author": "Mary Pope Osborne",
  "publisher": "Random House",
  "isbn": "9780785701255",
  "ages": [
   "7-9"
  ],
  "level": "초기챕터북",
  "themes": [
   "공룡",
   "모험",
   "환상"
  ],
  "mood": [
   "모험",
   "학습"
  ],
  "blurb": "잭과 애니가 숲속 나무 집에서 책을 펼치자 공룡 시대로 가게 돼요. 「마법의 시간 여행」 시리즈의 첫 권이에요.",
  "readAloud": "한 장이 짧아요. 하루에 한두 장씩 읽고 다음 일을 맞혀 보세요.",
  "cover": {
   "emoji": "🦕",
   "palette": [
    "#3f7d4e",
    "#ffd27a"
   ]
  },
  "source": "curated",
  "quality": 0.8
 },
 {
  "id": "en-mercy-watson-ride",
  "lang": "en",
  "title": "Mercy Watson Goes for a Ride",
  "author": "Kate DiCamillo",
  "publisher": "Candlewick",
  "isbn": "9780763645052",
  "ages": [
   "5-6",
   "7-9"
  ],
  "level": "초기챕터북",
  "themes": [
   "동물",
   "자동차",
   "유머"
  ],
  "mood": [
   "웃긴"
  ],
  "blurb": "버터 바른 토스트를 좋아하는 돼지 머시가 토요일 드라이브에 나섰다가 운전대를 차지해요! 그림이 많아 첫 영어 챕터북으로 좋아요.",
  "readAloud": "머시가 꿀꿀거릴 때마다 아이가 소리를 내게 해 보세요.",
  "cover": {
   "emoji": "🐷",
   "palette": [
    "#f7a8b8",
    "#bfe3f5"
   ]
  },
  "source": "curated",
  "quality": 0.8
 }
];
