"use strict";
// 유형별 읽기 — written in advance, shown on the test result and in the 도감.
// s 강점 · b 놓치기 쉬운 것 · w 일할 때 · r 우정과 연애 · x 지쳤을 때 · g 이 유형과 잘 지내려면
const READINGS = {
  INTJ: {
    ko: {
      s: "복잡한 문제를 보면 전체 구조부터 그려요. 남들이 오늘 일을 걱정할 때 이미 세 단계 뒤를 준비하고 있고, 한번 정한 방향은 쉽게 흔들리지 않아요.",
      b: "머릿속에서는 결론이 다 났는데 과정을 말하지 않아서, 주변은 통보받은 기분이 들 수 있어요. 결론만큼 ‘왜 그렇게 생각했는지’도 들려주세요.",
      w: "목표와 권한만 분명하면 혼자서도 끝까지 갑니다. 이유 없는 절차와 길기만 한 회의에서 힘이 가장 빨리 빠져요.",
      r: "넓게 사귀기보다 믿는 몇 사람에게 오래 마음을 써요. 다정한 말보다 문제를 해결해 주는 걸로 애정을 표현하는 편이라, 가끔은 말로도 확인해 주면 좋아요.",
      x: "지치면 평소답지 않게 폭식이나 정주행, 충동구매처럼 감각적인 쪽으로 쏠리기도 해요. 산책이나 집안일처럼 몸을 쓰는 단순한 일이 머리를 식혀 줘요.",
      g: "돌려 말하지 말고 핵심부터 말해 주세요. 약속을 갑자기 바꾸지 않고 혼자 생각할 시간을 주면 훨씬 부드러워져요."
    },
    en: {
      s: "You see the whole structure of a problem before its parts. While others worry about today you are preparing three steps ahead, and once you choose a direction you hold it.",
      b: "You reach the conclusion in your head and announce only that, so people can feel they were handed a verdict. Share the reasoning as well as the answer.",
      w: "Give you a clear goal and real authority and you will finish alone. Rules without reasons and meetings without decisions drain you fastest.",
      r: "You invest for years in a few people you trust rather than collecting many. You show love by fixing things, so say it in words now and then too.",
      x: "When worn out you may swing toward bingeing food, shows or shopping. Simple physical tasks such as a walk or cleaning quiet your head.",
      g: "Skip the hints and start with the point. Don't change plans at the last minute, leave some time alone, and this type softens a lot."
    }
  },
  INTP: {
    ko: {
      s: "당연하게 여기는 것도 ‘정말 그런가?’ 하고 다시 뜯어봐요. 논리의 빈틈을 잘 찾고, 전혀 다른 분야의 생각을 연결해 새 답을 만들어요.",
      b: "생각하는 재미에 빠져 시작이나 마무리가 늦어질 때가 있어요. 80%쯤 정리됐다면 일단 꺼내 보이는 게 더 빨라요.",
      w: "정답이 정해지지 않은 문제를 깊이 팔 때 가장 빛나요. 반복 업무와 잦은 진행 보고는 짧게 묶어서 처리하는 편이 나아요.",
      r: "관심사가 통하면 밤새 이야기할 수 있지만 안부 연락은 자주 잊어요. 무관심이 아니라 생각에 빠져 있는 거라고 미리 말해 두면 오해가 줄어요.",
      x: "지치면 별것 아닌 말에 서운해지거나 갑자기 외로워질 수 있어요. 혼자 분석하기보다 편한 한 사람에게 기분을 그대로 말해 보세요.",
      g: "틀렸다고 단정하기보다 근거를 물어봐 주세요. 대답이 늦어도 재촉하지 않으면 생각보다 훨씬 깊은 답이 돌아와요."
    },
    en: {
      s: "You take apart what everyone else accepts and ask whether it is really so. You spot the gap in an argument and connect ideas from fields that rarely meet.",
      b: "Thinking is so enjoyable that starting, or finishing, slips. When it is 80% sorted out, showing it to someone is the faster route.",
      w: "You are at your best digging into a problem with no known answer. Batch the routine tasks and status updates so they don't break your depth.",
      r: "With a shared interest you can talk until morning, yet you forget to check in. Tell people early that silence means you are thinking, not that you don't care.",
      x: "Under strain a small remark can sting, or loneliness arrives suddenly. Instead of analysing it, tell one safe person how you feel.",
      g: "Ask for the reasoning instead of declaring it wrong. Don't rush a slow reply and you will get a much deeper answer than you expected."
    }
  },
  ENTJ: {
    ko: {
      s: "흐릿한 목표도 사람과 일정과 순서로 바꿔 놓아요. 결정이 빠르고, 모두가 망설일 때 먼저 책임지겠다고 나서요.",
      b: "속도가 빠른 만큼 상대가 아직 준비 중이라는 걸 놓치기 쉬워요. 결정하기 전에 ‘걸리는 점 있어요?’ 한마디가 나중의 반발을 막아 줘요.",
      w: "판을 키우고 사람을 배치하는 자리에서 힘이 나요. 다만 모든 일을 직접 챙기려 하면 가장 먼저 지치는 건 본인이에요.",
      r: "좋아하는 사람의 성장을 진심으로 도와요. 그런데 위로가 필요한 순간에도 해결책이 먼저 나와요. 조언이 필요한지 그냥 들어 주길 바라는지 먼저 물어보세요.",
      x: "지치면 ‘나를 알아주는 사람이 없다’는 생각이 불쑥 올라와요. 성과와 상관없이 만나는 사람과 보내는 시간을 일정표에 넣어 두세요.",
      g: "불만은 쌓아 두지 말고 대안과 함께 바로 말해 주세요. 솔직한 반대를 무례하다고 여기지 않고 오히려 믿어요."
    },
    en: {
      s: "You turn a vague goal into people, dates and an order of work. You decide quickly and take responsibility while others are still hesitating.",
      b: "At your speed it is easy to miss that someone is not ready yet. Asking \"anything bothering you about this?\" before deciding prevents pushback later.",
      w: "You come alive when you can enlarge the plan and place the right people. If you try to oversee everything yourself, you burn out first.",
      r: "You truly help the people you love grow, but solutions come out even when comfort is needed. Ask first: advice, or just listening?",
      x: "When exhausted, the thought that nobody appreciates you can surface. Put time with people who don't care about your results into the calendar.",
      g: "Raise a complaint right away and bring an alternative. Honest disagreement does not offend this type. It earns trust."
    }
  },
  ENTP: {
    ko: {
      s: "하나를 들으면 다섯 가지 가능성이 떠올라요. 막힌 회의에서 엉뚱한 질문 하나로 판을 뒤집고, 처음 해 보는 일도 일단 재미있어해요.",
      b: "재미로 던진 반론이 상대에게는 공격처럼 들릴 수 있어요. 그리고 새 아이디어가 나올 때마다 앞의 일이 반쯤 남아 있곤 해요.",
      w: "기획 초반, 아이디어가 필요한 자리에서 최고예요. 마무리를 챙겨 줄 동료나 가까운 마감이 있으면 결과가 확 달라져요.",
      r: "같이 있으면 지루할 틈이 없어요. 대신 진지한 이야기를 농담으로 넘길 때가 있으니, 상대의 표정이 가라앉으면 장난을 멈추고 들어 주세요.",
      x: "지치면 평소에는 신경도 안 쓰던 사소한 것과 몸의 불편함에 매달려요. 잠과 식사부터 제시간에 맞추면 생각이 다시 움직여요.",
      g: "바로 자르지 말고 ‘재밌네, 그래서 어떻게 할까?’ 하고 받아 주세요. 논쟁과 싸움은 다르다는 걸 아는 사람을 오래 좋아해요."
    },
    en: {
      s: "You hear one thing and think of five possibilities. One odd question from you can unlock a stuck meeting, and something you've never tried sounds like fun.",
      b: "An objection you toss out for fun can land as an attack. And every new idea tends to leave the previous one half done.",
      w: "You are superb at the start, when ideas are needed. A colleague who minds the finish, or a close deadline, changes the outcome.",
      r: "Nobody is bored around you. You do joke your way past serious moments, so when the other person's face falls, drop the joke and listen.",
      x: "Run down, you fixate on small details and bodily discomforts you'd normally ignore. Get sleep and meals back on time and your mind moves again.",
      g: "Don't shut the idea down. Try \"fun, so how would we do it?\" This type stays fond of people who know a debate isn't a fight."
    }
  },
  INFJ: {
    ko: {
      s: "말하지 않은 마음까지 읽어요. 사람이 어디로 가고 있는지, 이 일이 어떤 의미인지 조용히 꿰뚫어 보고 필요한 순간에 정확한 한마디를 건네요.",
      b: "괜찮은 척 오래 참다가 어느 날 문을 닫아 버릴 때가 있어요. 서운함이 작을 때 말하는 게 관계를 지키는 길이에요.",
      w: "누군가에게 도움이 된다는 의미가 보이면 오래 집중해요. 경쟁이 심하거나 사람 사이의 갈등이 많은 곳에서는 실력보다 먼저 마음이 닳아요.",
      r: "가벼운 사이가 여럿인 것보다 깊은 한 사람을 원해요. 상대를 잘 알아주는 만큼, 정작 내 이야기는 숨기고 있지 않은지 돌아보세요.",
      x: "지치면 사람을 피하면서 먹는 것이나 영상에 빠지기도 해요. 죄책감 없이 혼자 있는 시간을 미리 정해 두면 회복이 빨라요.",
      g: "‘괜찮아’라는 말을 그대로 믿지 말고 한 번만 더 물어봐 주세요. 비밀을 지키고 진심으로 대하면 평생 편이 되어 줘요."
    },
    en: {
      s: "You read what people leave unsaid. You quietly sense where someone is heading and what it means, then offer the right sentence at the right moment.",
      b: "You say you're fine for a long time and then one day close the door. Speaking up while the hurt is still small is what protects the relationship.",
      w: "You focus for ages when the work clearly helps someone. In places full of rivalry and conflict your spirit wears out before your ability does.",
      r: "You want one deep bond more than many light ones. You understand others so well that it's worth checking whether you are hiding your own story.",
      x: "Worn out, you avoid people and disappear into food or videos. Scheduling time alone in advance, without guilt, speeds recovery.",
      g: "Don't take \"I'm fine\" at face value; ask once more. Keep confidences and be sincere, and you have an ally for life."
    }
  },
  INFP: {
    ko: {
      s: "작은 것에서도 마음을 움직이는 결을 찾아내요. 남의 아픔을 판단하지 않고 들어 주고, 옳다고 믿는 일에는 조용하지만 끝까지 버텨요.",
      b: "머릿속의 이상이 너무 선명해서 시작도 하기 전에 실망할 때가 있어요. 완벽한 첫 줄보다 엉성한 첫 줄이 먼저예요.",
      w: "내 가치와 맞는 일이면 누가 시키지 않아도 밤을 새워요. 할 일은 아주 작게 쪼개고, 마감은 친한 사람에게 미리 말해 두면 도움이 돼요.",
      r: "한번 마음을 주면 깊고 오래가요. 상대가 알아주길 기다리며 속으로 상처받기보다, ‘나 이런 말이 좀 아팠어’ 하고 짧게라도 표현해 보세요.",
      x: "지치면 평소와 다르게 날카로워져서 남의 실수를 콕콕 집게 돼요. 글이나 음악, 그림으로 마음을 밖에 꺼내 놓으면 다시 순해져요.",
      g: "진심을 비웃지 말아 주세요. 충고보다 ‘그랬구나’가 먼저이고, 혼자 있고 싶어 하는 건 싫어서가 아니라 충전 중인 거예요."
    },
    en: {
      s: "You find what moves the heart in small things. You listen to someone's pain without judging, and for what you believe is right you hold on quietly to the end.",
      b: "The ideal in your head is so vivid you can be disappointed before you begin. A clumsy first line beats a perfect one that never gets written.",
      w: "If the work fits your values you'll stay up all night unasked. Cut tasks very small and tell a friend your deadline.",
      r: "Once you give your heart it is deep and lasting. Rather than hurting in silence and hoping they notice, try a short \"that stung a little\".",
      x: "When drained you turn unusually sharp and pick at other people's mistakes. Getting the feeling out through writing, music or drawing makes you gentle again.",
      g: "Never mock their sincerity. \"I see, that was hard\" comes before advice, and wanting to be alone is recharging, not dislike."
    }
  },
  ENFJ: {
    ko: {
      s: "사람의 가능성을 본인보다 먼저 알아봐요. 어색한 모임도 금세 하나로 묶고, 누가 소외되는지 가장 먼저 눈치채요.",
      b: "모두를 챙기느라 내 부탁은 늘 마지막이에요. 도움을 줬는데 몰라주면 서운한 마음이 쌓이니, 안 되는 건 안 된다고 말해도 괜찮아요.",
      w: "사람을 키우고 설득하는 일에서 빛나요. 나쁜 소식을 전하거나 냉정하게 평가해야 할 때는, 기준을 미리 글로 정해 두면 덜 흔들려요.",
      r: "기념일과 취향을 다 기억하는 다정한 사람이에요. 다만 상대가 원하지 않는 도움까지 앞서가지 않도록 ‘해 줄까?’ 하고 먼저 물어보세요.",
      x: "지치면 말투가 차가워지고 스스로를 심하게 탓해요. 아무도 돌보지 않아도 되는 하루가 꼭 필요해요.",
      g: "고맙다는 말을 구체적으로 해 주세요. 그리고 ‘너는 요즘 어때?’ 하고 되물어 주는 사람을 가장 소중하게 여겨요."
    },
    en: {
      s: "You see people's potential before they do. You pull an awkward group together quickly and notice first who is being left out.",
      b: "You look after everyone and your own request always comes last. Resentment builds when help goes unnoticed, so it's fine to say no.",
      w: "You shine at developing and persuading people. For bad news or a hard evaluation, write the criteria down first so you waver less.",
      r: "You remember every anniversary and preference. Just check with \"would you like me to?\" so your help doesn't run ahead of what they want.",
      x: "Overstretched, your tone turns cold and you blame yourself harshly. You need a day when nobody has to be looked after.",
      g: "Say thank you, and be specific. This type treasures the person who asks back, \"and how are you lately?\""
    }
  },
  ENFP: {
    ko: {
      s: "처음 만난 사람과도 금방 친해지고, 남들이 지나친 데서 가능성을 봐요. 당신이 신나서 말하면 주변도 어느새 해 보고 싶어져요.",
      b: "시작할 때의 설렘이 가라앉으면 손이 잘 안 가요. 새 일을 벌이기 전에 지금 하는 일 하나를 먼저 끝내 보세요.",
      w: "사람을 만나고 아이디어를 내는 일에서 날아다녀요. 숫자 정리나 반복 업무는 시간을 짧게 정해 놓고 누군가와 함께 하면 훨씬 수월해요.",
      r: "표현이 풍부하고 상대의 이야기에 진심으로 반응해요. 연락이 들쭉날쭉할 때가 있으니, 바쁠 땐 한 줄이라도 남겨 두면 상대가 안심해요.",
      x: "지치면 갑자기 말수가 줄고 작은 실수나 몸 상태를 계속 걱정해요. 약속을 줄이고 하루쯤 아무 계획 없이 쉬어 주세요.",
      g: "아이디어에 먼저 웃어 주고 현실적인 이야기는 그다음에 해 주세요. 자유를 믿어 주는 사람 곁에 가장 오래 머물러요."
    },
    en: {
      s: "You befriend strangers in minutes and see possibility where others walk past. When you talk excitedly, people around you start wanting to try it.",
      b: "Once the thrill of the start fades, your hands slow down. Before opening something new, finish one thing already on the table.",
      w: "You fly when the work is people and ideas. Number-crunching and routine go far better in short timed blocks with someone beside you.",
      r: "You are expressive and respond with your whole heart. Your contact comes and goes, so a single line when you're busy reassures people.",
      x: "When drained you suddenly go quiet and keep worrying about small mistakes or your health. Cancel something and take a day with no plan.",
      g: "Smile at the idea first and save the practical points for second. This type stays longest with people who trust their freedom."
    }
  },
  ISTJ: {
    ko: {
      s: "하겠다고 한 일은 반드시 해요. 꼼꼼하게 확인하고 기록해 두는 덕분에, 모두가 당황한 순간에도 답을 가진 사람이 되곤 해요.",
      b: "해 오던 방식이 확실하다 보니 새 방법의 단점이 먼저 보여요. 작게 한번 시험해 보는 정도라면 잃을 게 별로 없어요.",
      w: "기준과 역할이 분명한 곳에서 누구보다 믿음직해요. 묵묵히 떠안은 일은 아무도 모를 수 있으니, 얼마나 하고 있는지 숫자로 알려 주세요.",
      r: "말보다 행동으로 챙겨요. 약 사다 주고 데리러 가는 게 사랑 표현이지만, 상대는 ‘좋아해’라는 말도 듣고 싶어 할 수 있어요.",
      x: "지치면 안 좋은 일이 줄줄이 생길 것 같은 걱정이 커져요. 걱정을 종이에 적고 지금 할 수 있는 것만 표시하면 가라앉아요.",
      g: "약속 시간을 지켜 주세요. 계획이 바뀌면 최대한 빨리, 이유와 함께 알려 주는 것만으로도 큰 배려예요."
    },
    en: {
      s: "If you said you would do it, it gets done. Because you check and keep records, you're often the one with the answer when everyone else is flustered.",
      b: "You know the proven way so well that you see a new one's flaws first. A small trial costs very little.",
      w: "Where roles and standards are clear, nobody is more dependable. Work you quietly absorb can go unseen, so tell people how much it is, in numbers.",
      r: "You care through actions: bringing medicine, picking someone up. They may still want to hear \"I love you\" in words.",
      x: "When exhausted you imagine one bad thing after another. Write the worries down, mark only what you can act on now, and they settle.",
      g: "Be on time. If plans change, telling them early and with the reason is already real kindness."
    }
  },
  ISFJ: {
    ko: {
      s: "누가 무엇을 못 먹는지, 지난번에 무엇을 힘들어했는지 다 기억해요. 티 내지 않고 챙겨서 당신이 빠지면 그제야 빈자리가 보여요.",
      b: "거절을 못 해서 일이 자꾸 모여요. ‘확인해 보고 말해 줄게요’라고 시간을 버는 것부터 연습해 보세요.",
      w: "세심함이 필요한 일에서 실수가 거의 없어요. 갑작스러운 변경은 부담스러우니, 바뀌는 이유와 순서를 미리 물어보면 훨씬 편해요.",
      r: "작은 배려를 오래 이어 가는 사람이에요. 해 준 것을 상대가 모르면 속으로 서운해하니, 바라는 것도 한 번씩 말해 주세요.",
      x: "지치면 일어나지 않은 나쁜 일까지 상상하게 돼요. 익숙한 음식, 늘 가던 길, 오래된 친구가 가장 좋은 약이에요.",
      g: "‘늘 고마워’보다 ‘어제 그거 챙겨 줘서 고마워’가 더 깊이 닿아요. 부탁을 들어줬다면 정말 괜찮은지도 물어봐 주세요."
    },
    en: {
      s: "You remember who can't eat what and what was hard for them last time. You help without announcing it, so people notice only when you're gone.",
      b: "You can't say no, so work piles up on you. Start by buying time: \"let me check and get back to you.\"",
      w: "Where care is needed you make almost no mistakes. Sudden changes weigh on you, so ask early for the reason and the order of steps.",
      r: "You keep up small kindnesses for years. It hurts quietly when they go unnoticed, so say what you'd like in return now and then.",
      x: "Worn out, you picture bad things that haven't happened. Familiar food, a familiar walk and an old friend are the best medicine.",
      g: "\"Thanks for doing that yesterday\" reaches deeper than \"thanks for everything\". When they say yes, ask if it's really all right."
    }
  },
  ESTJ: {
    ko: {
      s: "엉킨 일을 보면 순서를 정하고 사람을 나눠 바로 굴러가게 만들어요. 말한 대로 하기 때문에 믿고 맡기는 사람이 많아요.",
      b: "맞는 말도 너무 곧게 가면 상대는 내용보다 말투를 기억해요. 지적하기 전에 잘한 점 하나를 먼저 말해 보세요.",
      w: "현장을 운영하고 마감을 지키는 데 강해요. 효율이 떨어져 보이는 방식에도 이유가 있을 수 있으니, 고치기 전에 한 번 물어보세요.",
      r: "가족과 친구를 책임지고 챙기는 든든한 사람이에요. 상대가 힘들다고 할 때는 해야 할 일을 정리해 주기보다 먼저 들어 주는 게 힘이 돼요.",
      x: "지치면 무시당한 것 같은 기분에 예민해져요. 운동처럼 몸을 쓰고, 속마음을 털어놓을 한 사람을 만나 보세요.",
      g: "결론부터, 숫자와 날짜로 말해 주세요. 맡은 일을 제때 끝내는 것만으로 깊은 신뢰를 얻어요."
    },
    en: {
      s: "You see a tangle, set the order, assign people and get it moving. You do what you say, so many people rely on you.",
      b: "Say a true thing too bluntly and people remember the tone, not the content. Name one thing done well before the correction.",
      w: "You are strong at running operations and hitting deadlines. A method that looks inefficient may have a reason, so ask once before fixing it.",
      r: "You are the solid one who takes responsibility for family and friends. When someone is struggling, listening helps more than a to-do list.",
      x: "When tired you get touchy about being disregarded. Use your body, exercise for example, and see one person you can be open with.",
      g: "Lead with the conclusion, in numbers and dates. Simply finishing your part on time earns deep trust."
    }
  },
  ESFJ: {
    ko: {
      s: "자리에 온 모두가 편안한지 먼저 살펴요. 사람을 이어 주고 모임을 챙기는 일을 자연스럽게 해내서, 당신 덕분에 관계가 유지되는 사람들이 많아요.",
      b: "분위기를 지키려고 내 의견을 삼킬 때가 많아요. 모두가 좋아하는 답이 없어도 괜찮고, 반대한다고 미움받지는 않아요.",
      w: "함께 호흡을 맞추는 팀에서 가장 큰 힘을 내요. 비판을 사람에 대한 평가로 받아들이기 쉬우니, 일에 대한 말인지 한번 나눠서 들어 보세요.",
      r: "표현도 연락도 아끼지 않아요. 같은 만큼 돌아오지 않는다고 마음이 없는 건 아니에요. 표현하는 방식이 다를 뿐일 수 있어요.",
      x: "지치면 사람들의 말을 하나하나 따지며 비판적이 돼요. 챙김을 받는 쪽이 되어 보는 시간이 필요해요.",
      g: "챙겨 준 것에 바로 반응해 주세요. 읽고 답하지 않는 것보다 짧은 이모티콘 하나가 훨씬 나아요."
    },
    en: {
      s: "You check first that everyone in the room is comfortable. You connect people and keep gatherings going so naturally that many friendships last because of you.",
      b: "You often swallow your opinion to protect the mood. There needn't be an answer everyone likes, and disagreeing won't make people dislike you.",
      w: "You give most in a team that works in step. Criticism can feel like a verdict on you, so separate out what is only about the work.",
      r: "You are generous with words and messages. When the same amount doesn't come back, it may be a different style, not a lack of love.",
      x: "When exhausted you pick apart what people say and turn critical. You need a turn at being the one looked after.",
      g: "Respond quickly when they've done something for you. One short emoji is far better than being left on read."
    }
  },
  ISTP: {
    ko: {
      s: "고장 난 것을 보면 원리부터 파악하고 조용히 고쳐 놓아요. 급한 상황일수록 침착하고, 필요한 만큼만 정확하게 움직여요.",
      b: "말을 아끼다 보니 무슨 생각인지 모르겠다는 말을 들어요. ‘생각 중이야, 저녁에 말할게’ 정도만 알려 줘도 충분해요.",
      w: "직접 만지고 바로 결과가 보이는 일에서 실력이 나와요. 하나하나 간섭받으면 의욕이 사라지니, 결과물과 마감만 정하고 방법은 맡겨 달라고 하세요.",
      r: "나란히 앉아 각자 할 일을 해도 편한 사이를 좋아해요. 상대는 그게 애정인지 모를 수 있으니, 같이 있는 게 좋다고 한마디 해 주세요.",
      x: "지치면 쌓아 둔 감정이 한꺼번에 터지기도 해요. 혼자 몰두할 수 있는 취미로 식힌 다음, 짧게라도 이유를 설명해 주세요.",
      g: "감정을 말하라고 몰아붙이지 말고 시간을 주세요. 같이 무언가를 하면서 이야기하면 마음을 훨씬 쉽게 열어요."
    },
    en: {
      s: "You see something broken, work out the principle and quietly fix it. The more urgent things get, the calmer and more exact you are.",
      b: "You say so little that people can't tell what you think. \"Still thinking, I'll tell you tonight\" is enough.",
      w: "Your skill shows when you can touch the work and see results right away. Close supervision kills your drive, so agree on outcome and deadline and ask to choose the method.",
      r: "You love being side by side, each doing your own thing. They may not know that's affection, so mention that you like having them there.",
      x: "When worn out, stored-up feelings can burst all at once. Cool down with an absorbing hobby, then explain briefly.",
      g: "Don't corner them into talking about feelings; give it time. They open up far more easily while doing something together."
    }
  },
  ISFP: {
    ko: {
      s: "색, 소리, 분위기의 작은 차이를 알아채고 내 방식으로 아름답게 바꿔 놓아요. 있는 그대로 사람을 받아들여서 곁에 있으면 마음이 편해요.",
      b: "불편해도 말하지 않고 조용히 멀어지곤 해요. 상대는 이유를 몰라 더 당황하니, 한 줄이라도 남겨 주세요.",
      w: "내 감각을 살릴 여지가 있으면 놀랄 만큼 몰입해요. 먼 미래의 계획이 막막하다면 이번 주에 할 일 하나만 정해도 충분해요.",
      r: "거창한 말 대신 좋아할 만한 것을 골라 건네며 마음을 보여 줘요. 갈등을 피하다가 오해가 커지지 않도록, 편한 방식으로라도 이야기해 보세요. 글로 써도 좋아요.",
      x: "지치면 갑자기 무뚝뚝해지고 모든 걸 효율로 따지게 돼요. 자연 속을 걷거나 손으로 무언가를 만들면 원래의 나로 돌아와요.",
      g: "재촉하거나 비교하지 말아 주세요. 취향을 존중하고 조용히 기다려 주면 자기 세계를 조금씩 보여 줘요."
    },
    en: {
      s: "You notice tiny differences in colour, sound and mood and make things beautiful in your own way. You accept people as they are, so they relax around you.",
      b: "When uncomfortable you quietly drift away instead of saying so. The other person is left guessing, so leave at least one line.",
      w: "With room for your own taste you concentrate astonishingly well. If long-term plans feel foggy, choosing one thing for this week is enough.",
      r: "Instead of grand words you hand over something you knew they'd like. Don't let avoiding conflict grow the misunderstanding. Writing it down counts too.",
      x: "When drained you turn curt and start measuring everything by efficiency. Walking in nature or making something by hand brings you back.",
      g: "Don't rush or compare. Respect their taste, wait quietly, and they will show you their world little by little."
    }
  },
  ESTP: {
    ko: {
      s: "상황을 한눈에 읽고 바로 움직여요. 모두가 회의하는 동안 이미 해 보고 답을 가져오고, 위기에서 오히려 머리가 맑아져요.",
      b: "지금의 재미와 기회에 집중하다 나중 일을 놓칠 때가 있어요. 큰돈이나 오래갈 약속은 하룻밤 자고 결정해 보세요.",
      w: "협상, 현장, 영업처럼 순간 판단이 필요한 일에 강해요. 긴 문서와 장기 계획은 꼼꼼한 동료와 나누면 서로 편해요.",
      r: "같이 놀면 가장 재미있는 사람이에요. 상대가 깊은 이야기를 꺼낼 때 화제를 돌리지 않고 머물러 주면 관계가 한 단계 달라져요.",
      x: "지치면 괜히 안 좋은 의미를 찾고 불길한 예감에 휘둘려요. 몸을 움직이고 눈앞의 사실만 확인하면 금방 돌아와요.",
      g: "길게 설명하기보다 같이 해 보자고 하세요. 잔소리는 짧게, 약속은 구체적으로 하면 잘 통해요."
    },
    en: {
      s: "You read a situation at a glance and act. While others meet about it you've tried it and brought the answer, and a crisis clears your head.",
      b: "Focused on today's fun and chances, you can miss what comes later. For big money or long commitments, sleep on it.",
      w: "You are strong wherever quick judgement counts: negotiation, field work, sales. Share long documents and long-range plans with a careful colleague.",
      r: "You are the most fun person to go out with. When someone starts a deeper conversation, staying with it instead of changing the subject takes you a step closer.",
      x: "When tired you read bad meanings into things and get dark hunches. Move your body, check only the facts in front of you, and it passes.",
      g: "Skip the long explanation and say \"let's try it\". Keep nagging short and promises concrete."
    }
  },
  ESFP: {
    ko: {
      s: "들어서는 순간 공기가 밝아져요. 지금 이 사람이 무엇을 좋아하는지 금방 알아채고, 평범한 하루도 기억에 남는 날로 만들어요.",
      b: "불편한 이야기나 지루한 준비는 자꾸 뒤로 미루게 돼요. 미룬 일 하나를 아침에 10분만 해치우면 하루가 훨씬 가벼워요.",
      w: "사람을 직접 만나고 바로 반응이 오는 일에서 빛나요. 혼자 오래 앉아 있는 일은 짧게 끊고 중간에 사람을 만나세요.",
      r: "좋아하면 온몸으로 표현하고 아낌없이 나눠요. 심각한 이야기를 꺼낸 사람에게는 웃겨 주기 전에 잠깐 조용히 들어 주세요.",
      x: "지치면 앞날이 캄캄하게만 느껴지고 혼자 최악을 상상해요. 그럴 땐 큰 결정을 미루고, 편한 사람과 맛있는 것부터 먹어요.",
      g: "함께 웃고 바로 칭찬해 주세요. 계획에 가두기보다 중요한 약속 한두 개만 분명히 정하는 편이 좋아요."
    },
    en: {
      s: "The air brightens when you walk in. You quickly sense what someone enjoys and turn an ordinary day into one they remember.",
      b: "Awkward conversations and dull preparation keep sliding to later. Ten minutes on one postponed task each morning lightens the whole day.",
      w: "You shine where you meet people and get an instant response. Break up long solo work and see someone in between.",
      r: "You show love with your whole body and share freely. When someone brings up something serious, listen quietly for a moment before making them laugh.",
      x: "When drained, the future looks dark and you imagine the worst. Put off big decisions and start with good food and easy company.",
      g: "Laugh along and praise on the spot. Rather than boxing them into a plan, fix just one or two promises that matter."
    }
  }
};

// One line under each of the four scales. clear ≥ 80 % · mild · close (the letters nearly split).
const AXIS_NOTES = {
  E: { clear_ko: "사람들과 부딪치며 힘을 얻는 쪽이 뚜렷해요. 생각도 말하면서 정리돼요.", clear_en: "You clearly gain energy from people, and sort out thoughts by saying them.", mild_ko: "대체로 밖으로 향하지만, 혼자 쉬는 시간도 꽤 필요해요.", mild_en: "Mostly outward, though you need a fair amount of quiet too." },
  I: { clear_ko: "혼자 있는 시간에 힘이 차오르는 쪽이 뚜렷해요. 말하기 전에 먼저 정리해요.", clear_en: "You clearly recharge alone and sort things out before you speak.", mild_ko: "대체로 안으로 향하지만, 편한 사람들과는 먼저 나서기도 해요.", mild_en: "Mostly inward, though with the right people you take the lead." },
  S: { clear_ko: "직접 보고 겪은 사실을 가장 믿어요. 구체적일수록 편해요.", clear_en: "You trust what you have seen and lived. The more concrete, the better.", mild_ko: "현실적인 쪽이지만, 가끔은 ‘만약에’도 즐겨요.", mild_en: "On the practical side, though you enjoy a \"what if\" now and then." },
  N: { clear_ko: "눈앞의 사실보다 그 뒤의 의미와 가능성에 먼저 눈이 가요.", clear_en: "You look past the facts to the meaning and possibilities behind them.", mild_ko: "가능성을 먼저 보지만, 근거도 챙기는 편이에요.", mild_en: "You see possibilities first but still check the evidence." },
  T: { clear_ko: "결정할 때 기준과 논리가 먼저예요. 사실을 말하는 게 배려라고 느껴요.", clear_en: "Logic and criteria come first when you decide. Telling the truth feels like kindness.", mild_ko: "논리로 정하되, 상대가 어떻게 받아들일지도 살펴요.", mild_en: "You decide by logic but watch how it will land." },
  F: { clear_ko: "결정할 때 사람의 마음과 내 가치가 먼저예요. 맞는 말보다 따뜻한 말을 골라요.", clear_en: "People's feelings and your values come first. You choose the warm words over the merely correct ones.", mild_ko: "마음을 먼저 보지만, 필요하면 선도 그어요.", mild_en: "You look at feelings first, but draw a line when needed." },
  J: { clear_ko: "미리 정해 두어야 마음이 편해요. 끝난 일이 많을수록 쉬기도 잘 쉬어요.", clear_en: "You relax once it's decided. The more that's done, the better you rest.", mild_ko: "계획을 세우지만, 바뀌어도 크게 흔들리지는 않아요.", mild_en: "You plan, but a change doesn't throw you badly." },
  P: { clear_ko: "열어 두어야 숨이 트여요. 마감이 가까울수록 집중력이 살아나요.", clear_en: "You breathe easier with options open, and focus wakes up near the deadline.", mild_ko: "흐름에 맡기는 편이지만, 중요한 건 미리 챙겨요.", mild_en: "You go with the flow, but prepare the things that matter." },
  EI: { close_ko: "외향과 내향이 거의 반반이에요. 누구와 있느냐, 얼마나 지쳤느냐에 따라 달라져요.", close_en: "Extraversion and introversion are nearly even. It depends on the company and how tired you are." },
  SN: { close_ko: "현실과 상상이 거의 반반이에요. 일할 때와 놀 때의 내가 다를 수 있어요.", close_en: "The concrete and the imaginative are nearly even. You at work and you at play may differ." },
  TF: { close_ko: "논리와 마음이 거의 반반이에요. 일에서는 기준이, 가까운 사이에서는 마음이 앞설 수 있어요.", close_en: "Logic and feeling are nearly even. Criteria may lead at work, and the heart with people close to you." },
  JP: { close_ko: "계획과 여유가 거의 반반이에요. 중요한 일은 정해 두고 나머지는 열어 두는 편이에요.", close_en: "Planning and openness are nearly even. You settle what matters and leave the rest open." }
};
