// 홈페이지 "둘러보기" 코너의 이야기 모음. 문구를 바꿀 때는 여기만 고친다.
// kind: reason = 사주를 보는 이유, product = 상품 이야기(만화), curious = 궁금증 풀이
import type { ProductId } from "./product";

export type StoryKind = "reason" | "product" | "curious";
export type Speaker = "dosa" | "guest";

export interface Story {
  slug: string;
  kind: StoryKind;
  /** 목록 카드 제목(궁금증을 일으키는 한 줄) */
  title: string;
  /** 목록 카드 설명(한 줄) */
  hook: string;
  /** 만화 컷: 말하는 사람과 큰 말풍선 글 */
  panels: { who: Speaker; say: string; img?: string }[];
  /** 만화 아래 짧은 풀이(문단) */
  body: string[];
  /** 이야기 끝 버튼. product가 있으면 가격도 보여 준다. */
  cta: { label: string; href: string; product?: ProductId };
}

export const KIND_LABEL: Record<StoryKind, string> = {
  reason: "사주를 보는 이유",
  product: "상품 이야기",
  curious: "궁금증 풀이",
};

export const STORIES: Story[] = [
  {
    slug: "why-big-decision",
    kind: "reason",
    title: "큰 결정 앞에서 왜 사주를 볼까",
    hook: "이직, 이사, 투자… 망설일 때 보는 사람이 많아요",
    panels: [
      { who: "guest", say: "이직을 해야 할지 석 달째 망설이고 있어요." },
      { who: "dosa", say: "사주는 답을 정해 주는 게 아니라, 올해 흐름이 어떤지 알려 주는 지도라네." },
      { who: "guest", say: "움직일 때와 기다릴 때가 따로 있나요?" },
      { who: "dosa", say: "그렇지. 때를 알면 같은 결정도 마음이 훨씬 가벼워진다네." },
    ],
    body: [
      "큰 결정 앞에서는 누구나 불안합니다. 사주는 그 결정을 대신 내려 주지는 않지만, 올해와 내년이 어떤 흐름인지 미리 보여 주어 마음의 준비를 도와줍니다.",
      "천기록은 열두 달 흐름을 그림으로 보여 드려서, 서두를 달과 살필 달을 한눈에 알 수 있어요.",
    ],
    cta: { label: "올해·내년 흐름 보러 가기", href: "/daangn?p=core", product: "core" },
  },
  {
    slug: "why-tired",
    kind: "reason",
    title: "요즘 왜 이렇게 풀리지 않을까",
    hook: "힘든 시기도 흐름이라는 걸 알면 마음이 편해져요",
    panels: [
      { who: "guest", say: "요즘 하는 일마다 꼬이는 것 같아요." },
      { who: "dosa", say: "10년마다 바뀌는 큰 흐름이 있다네. 지금이 어느 구간인지부터 보세." },
      { who: "guest", say: "그럼 계속 이러진 않는 거네요?" },
      { who: "dosa", say: "겨울 다음엔 봄이 오지. 언제 바뀌는지 알면 견딜 힘이 생긴다네." },
    ],
    body: [
      "사주에서는 사람의 운을 10년 단위의 대운과 해마다의 세운으로 봅니다. 힘든 시기가 내 탓만이 아니라 흐름의 한 구간이라는 걸 알면 마음이 한결 가벼워져요.",
      "감정서에는 사주가 상대적으로 약한 부분을 보완하는 방법도 함께 담겨 있습니다.",
    ],
    cta: { label: "내 대운 흐름 보러 가기", href: "/daangn?p=full", product: "full" },
  },
  {
    slug: "why-know-myself",
    kind: "reason",
    title: "나는 어떤 사람일까",
    hook: "내가 왜 이런 성격인지 궁금했던 분께",
    panels: [
      { who: "guest", say: "저는 왜 이렇게 참기만 하는 걸까요?" },
      { who: "dosa", say: "타고난 기운이 그렇다네. 약점이 아니라 쓰임이 있는 성향이야." },
      { who: "guest", say: "그럼 어떻게 쓰면 좋을까요?" },
      { who: "dosa", say: "나에게 많은 기운과 모자란 기운을 알면 길이 보인다네." },
    ],
    body: [
      "사주의 오행 균형은 나에게 많은 기운과 모자란 기운을 보여 줍니다. 성격, 일하는 방식, 사람 관계에서 반복되는 모습을 이해하는 데 도움이 됩니다.",
      "천기록은 다섯 유형 중 내가 어디인지 막대 그림으로 먼저 보여 드려요.",
    ],
    cta: { label: "내 사주 유형 무료로 보기", href: "/#saju-form" },
  },
  {
    slug: "why-family",
    kind: "reason",
    title: "가족과 나는 잘 맞을까",
    hook: "부부, 부모 자식, 동업자 사이가 궁금할 때",
    panels: [
      { who: "guest", say: "남편과 자꾸 부딪히는데, 우리 정말 안 맞는 걸까요?" },
      { who: "dosa", say: "서로 다른 기운이라 부딪히는 것일 뿐, 나쁜 인연은 아니라네." },
      { who: "guest", say: "어떻게 맞춰 가면 되나요?" },
      { who: "dosa", say: "상대의 기운을 알면 말 한마디를 고르는 법이 달라지지." },
    ],
    body: [
      "궁합은 맞다 안 맞다를 가르는 시험이 아닙니다. 두 사람의 기운이 어디에서 서로 돕고 어디에서 부딪히는지 알면, 관계를 풀어 가는 방법이 보입니다.",
    ],
    cta: { label: "두 사람 궁합 보러 가기", href: "/daangn?p=gunghap", product: "gunghap" },
  },
  {
    slug: "why-gift",
    kind: "reason",
    title: "부모님께 드리는 마음 선물",
    hook: "글씨 크게, 그림 가득. 어르신도 편히 읽으세요",
    panels: [
      { who: "guest", say: "부모님 생신 선물로 뭐가 좋을까요?" },
      { who: "dosa", say: "올해 흐름을 큰 글씨 책자로 드리면 어떤가. 이야기 나눌 거리도 생기지." },
      { who: "guest", say: "눈이 침침하신데 읽으실 수 있을까요?" },
      { who: "dosa", say: "글씨를 크게 하고 그림으로 먼저 보이게 만든다네." },
    ],
    body: [
      "천기록 감정서는 어르신도 읽기 편하도록 글씨를 크게 하고 그림과 색을 많이 넣었습니다. 선물하기로 보내시면 받는 분이 직접 생년월일을 넣어 받을 수 있어요.",
    ],
    cta: { label: "선물하기 보러 가기", href: "/gift" },
  },
  {
    slug: "product-newyear",
    kind: "product",
    title: "2027년, 나는 어떤 한 해일까",
    hook: "신년 운세록 이야기 (네 컷 만화)",
    panels: [
      { who: "guest", say: "새해가 오는데 내년엔 좀 나아질까요?", img: "/story/newyear-1.jpg" },
      { who: "dosa", say: "열두 달을 하나씩 짚어 주마. 좋은 달은 초록, 살필 달은 빨강이라네.", img: "/story/newyear-2.jpg" },
      { who: "guest", say: "달마다 뭘 조심해야 하는지도 알려 주나요?", img: "/story/newyear-3.jpg" },
      { who: "dosa", say: "재물·일·관계·건강까지 월별로 적어 주지. 한 해를 미리 걷는 셈일세.", img: "/story/newyear-4.jpg" },
    ],
    body: [
      "신년 운세록은 한 해의 총운과 월별 흐름, 조심할 시기와 잡을 시기를 그림으로 정리한 책자입니다. 연말과 새해 시작에 가장 많이 찾으시는 상품이에요.",
    ],
    cta: { label: "신년 운세록 보러 가기", href: "/daangn?p=newyear", product: "newyear" },
  },
  {
    slug: "product-core",
    kind: "product",
    title: "핵심만 쏙, 명식록 이야기",
    hook: "처음 보시는 분께 가장 많이 권하는 상품",
    panels: [
      { who: "guest", say: "사주는 처음인데 어느 걸 보면 좋을까요?", img: "/story/core-1.jpg" },
      { who: "dosa", say: "타고난 본질과 오행 균형, 올해·내년 흐름만 담은 핵심 책자가 있다네.", img: "/story/core-2.jpg" },
      { who: "guest", say: "너무 어렵진 않나요?", img: "/story/core-3.jpg" },
      { who: "dosa", say: "그림으로 먼저 보이니 쉽다네. 어려운 말은 풀어서 적어 둔다네.", img: "/story/core-4.jpg" },
    ],
    body: [
      "핵심 명식록은 사주 여덟 글자와 오행 균형, 그리고 올해와 내년의 흐름을 간결하게 담았습니다. 가볍게 시작하고 싶은 분께 알맞아요.",
    ],
    cta: { label: "핵심 명식록 보러 가기", href: "/daangn?p=core", product: "core" },
  },
  {
    slug: "product-full",
    kind: "product",
    title: "평생의 흐름을 한 권으로, 종합 감정서",
    hook: "재물·직업·관계·건강·시기까지 다섯 부 구성",
    panels: [
      { who: "guest", say: "이왕 보는 거, 제대로 자세히 보고 싶어요.", img: "/story/full-1.jpg" },
      { who: "dosa", say: "다섯 부로 나누어 평생의 흐름을 풀어 주는 책자가 있다네.", img: "/story/full-2.jpg" },
      { who: "guest", say: "좋은 얘기만 있는 건 아니겠죠?", img: "/story/full-3.jpg" },
      { who: "dosa", say: "약한 부분도 숨기지 않고 어떻게 보완할지 함께 적어 준다네.", img: "/story/full-4.jpg" },
    ],
    body: [
      "종합 감정서는 타고난 본질부터 재물, 직업, 관계, 건강, 시기별 흐름까지 깊게 다룹니다. 좋은 점은 살리고 부족한 점은 보완하는 방법까지 담았어요.",
    ],
    cta: { label: "종합 감정서 보러 가기", href: "/daangn?p=full", product: "full" },
  },
  {
    slug: "product-naming",
    kind: "product",
    title: "좋은 이름 하나가 달라지게 한다면",
    hook: "작명록 이야기 (아기, 개명, 상호)",
    panels: [
      { who: "guest", say: "손주 이름을 지어 줘야 하는데 막막해요.", img: "/story/naming-1.jpg" },
      { who: "dosa", say: "아이 사주에 모자란 기운을 이름 글자로 채워 주면 된다네.", img: "/story/naming-2.jpg" },
      { who: "guest", say: "발음이나 한자 뜻도 따져 주나요?", img: "/story/naming-3.jpg" },
      { who: "dosa", say: "한자 뜻과 수리 길흉까지 그림으로 비교해 보여 준다네.", img: "/story/naming-4.jpg" },
    ],
    body: [
      "작명록은 사주에 맞는 이름 후보를 한자와 뜻, 수리 길흉과 함께 보여 드립니다. 아기 이름뿐 아니라 개명을 고민하시는 분께도 쓰여요.",
    ],
    cta: { label: "작명록 보러 가기", href: "/daangn?p=naming", product: "naming" },
  },
  {
    slug: "curious-samjae",
    kind: "curious",
    title: "삼재, 정말 있는 걸까",
    hook: "띠로만 보는 옛 풍속, 사주로는 어떻게 볼까",
    panels: [
      { who: "guest", say: "올해 삼재라는데 정말 조심해야 하나요?" },
      { who: "dosa", say: "삼재는 띠 하나로만 보는 옛 풍속이라네." },
      { who: "guest", say: "그럼 믿지 않아도 되나요?" },
      { who: "dosa", say: "사람마다 사주가 다르니 내 사주에서 그해가 어떤지가 더 중요하다네." },
    ],
    body: [
      "삼재는 같은 띠의 모든 사람에게 똑같이 적용하는 풍속입니다. 사주는 태어난 해·달·날·시 여덟 글자로 보기 때문에, 같은 띠여도 사람마다 그해의 모습이 다릅니다.",
    ],
    cta: { label: "내 사주로 올해 확인하기", href: "/#saju-form" },
  },
  {
    slug: "curious-daeun",
    kind: "curious",
    title: "대운이 바뀌면 인생이 바뀐다고?",
    hook: "10년마다 오는 큰 흐름 이야기",
    panels: [
      { who: "guest", say: "대운이 뭔가요? 자꾸 듣긴 하는데요." },
      { who: "dosa", say: "10년마다 바뀌는 큰 계절이라 보면 되네." },
      { who: "guest", say: "그럼 바뀌는 해에 큰일이 생기나요?" },
      { who: "dosa", say: "갑자기 바뀌기보다 서서히 옮겨 간다네. 미리 알면 준비할 수 있지." },
    ],
    body: [
      "대운은 태어난 달을 기준으로 10년마다 바뀌는 흐름입니다. 언제 시작하는지는 사람마다 달라서, 같은 나이라도 지금의 계절이 서로 다를 수 있어요.",
    ],
    cta: { label: "내 대운 보러 가기", href: "/daangn?p=full", product: "full" },
  },
  {
    slug: "curious-ddi",
    kind: "curious",
    title: "띠 운세와 사주는 뭐가 다를까",
    hook: "같은 띠인데 왜 운이 다를까",
    panels: [
      { who: "guest", say: "저랑 같은 띠인 친구는 잘 풀리는데 저는 왜 이럴까요?" },
      { who: "dosa", say: "띠는 태어난 해 하나일 뿐, 사주는 여덟 글자라네." },
      { who: "guest", say: "그럼 여덟 글자가 다 다르면 운도 다른가요?" },
      { who: "dosa", say: "그렇지. 그래서 사람마다 읽는 법이 달라지는 걸세." },
    ],
    body: [
      "띠 운세는 열두 가지로만 나누지만, 사주는 해·달·날·시의 여덟 글자로 수만 가지 조합을 봅니다. 그래서 같은 띠여도 풀이가 다릅니다.",
    ],
    cta: { label: "내 사주 무료로 보기", href: "/#saju-form" },
  },
  {
    slug: "curious-western",
    kind: "curious",
    title: "서양에도 사주 같은 게 있을까",
    hook: "별자리 운세와 사주, 무엇이 닮고 무엇이 다를까",
    panels: [
      { who: "guest", say: "서양 사람들은 사주를 안 본다던데, 정말인가요?" },
      { who: "dosa", say: "사주는 없어도 별자리 운세는 서양에서도 아주 즐겨 본다네." },
      { who: "guest", say: "그럼 둘이 비슷한 건가요?" },
      { who: "dosa", say: "별자리는 태어난 달 하나로, 사주는 해·달·날·시 여덟 글자로 보니 사주가 더 자세하지." },
    ],
    body: [
      "동양에는 사주, 서양에는 별자리와 점성술이 있습니다. 둘 다 태어난 때를 바탕으로 자기 성향과 시기의 흐름을 헤아려 보는 오래된 방법이에요. 종교와는 다르게, 믿음을 요구하지 않고 나를 돌아보는 참고 자료로 쓰입니다.",
      "별자리는 태어난 달 하나로 열두 가지로 나누지만, 사주는 태어난 해·달·날·시를 모두 써서 훨씬 많은 경우로 나눕니다. 그래서 같은 별자리여도 사주는 사람마다 달라요.",
      "천기록은 종교와 상관없이, 자신을 이해하고 한 해를 준비하는 참고 자료로 사주를 풀어 드립니다.",
    ],
    cta: { label: "내 사주 무료로 보기", href: "/#saju-form" },
  },
  {
    slug: "curious-myeongri",
    kind: "curious",
    title: "사주는 어떤 학문일까 (만화)",
    hook: "도사님이 여섯 컷으로 쉽게 알려 드려요",
    panels: [
      { who: "guest", say: "도사님, 사주가 도대체 뭐예요?", img: "/story/myeongri-1.jpg" },
      { who: "dosa", say: "태어난 해·달·날·시, 네 기둥에 여덟 글자를 세워 놓고 그 사람의 흐름을 살피는 학문이라네.", img: "/story/myeongri-2.jpg" },
      { who: "guest", say: "그 글자들로 뭘 보나요?", img: "/story/myeongri-3.jpg" },
      { who: "dosa", say: "나무·불·흙·쇠·물, 다섯 기운이 내게 많은지 적은지를 본다네. 균형을 맞추는 게 핵심이지.", img: "/story/myeongri-3.jpg" },
      { who: "guest", say: "그냥 재미로 보는 거 아니에요?", img: "/story/myeongri-4.jpg" },
      { who: "dosa", say: "천 년 가까이 선비들이 책으로 연구해 온 학문이라네. 옛 고전이 지금도 전해지지.", img: "/story/myeongri-4.jpg" },
      { who: "guest", say: "그럼 풀이는 어떻게 하나요?", img: "/story/myeongri-5.jpg" },
      { who: "dosa", say: "먼저 달력으로 정확히 계산하고, 그다음에 고전의 원리로 풀이한다네.", img: "/story/myeongri-5.jpg" },
      { who: "guest", say: "그러면 제 운명이 정해져 있다는 거예요?", img: "/story/myeongri-6.jpg" },
      { who: "dosa", say: "아니라네. 과학으로 증명된 건 아니고, 옛 지혜를 바탕으로 한 참고 지도일세. 길은 자네가 걷는 거지.", img: "/story/myeongri-6.jpg" },
    ],
    body: [
      "사주는 태어난 해·달·날·시를 네 기둥(사주), 여덟 글자(팔자)로 나타내고, 나무·불·흙·쇠·물 다섯 기운(오행)의 균형으로 성향과 때의 흐름을 헤아리는 동양의 전통 학문, 명리학입니다.",
      "송나라 때 정리된 뒤 오랜 세월 고전이 전해져 왔고, 조선에서도 관청에서 다루던 학문이었습니다. 그만큼 오랜 전통을 가진 분야예요.",
      "다만 솔직하게 말씀드리면, 명리학은 과학적으로 증명된 것이 아니라 오랜 경험과 전통에 바탕을 둔 해석입니다. 그래서 천기록은 정해진 운명이 아니라, 나를 이해하고 한 해를 준비하는 참고 자료로 풀이해 드립니다.",
    ],
    cta: { label: "내 사주로 2027년 흐름 보기", href: "/daangn?p=newyear" },
  },
  {
    slug: "how-to-read-saju",
    kind: "curious",
    title: "사주 보는 법, 여덟 글자는 이렇게 읽어요",
    hook: "네 기둥과 여덟 글자, 처음 보는 분을 위한 안내",
    panels: [
      { who: "guest", say: "사주팔자가 여덟 글자라는데, 어디서 나오는 거예요?" },
      { who: "dosa", say: "태어난 해·달·날·시, 네 기둥에 위아래 두 글자씩이니 모두 여덟 글자라네." },
      { who: "guest", say: "그중에서 제일 중요한 글자가 있나요?" },
      { who: "dosa", say: "태어난 날의 윗글자가 \u2018나\u2019를 나타낸다네. 나머지 글자와 어떻게 어울리는지를 본다네." },
    ],
    body: [
      "사주팔자(四柱八字)는 태어난 해(연주)·달(월주)·날(일주)·시(시주) 네 기둥을 세우고, 기둥마다 위의 글자(천간)와 아래 글자(지지) 두 글자씩, 모두 여덟 글자로 적은 것입니다.",
      "여덟 글자는 나무·불·흙·쇠·물 다섯 기운(오행)으로 나뉘고, 어느 기운이 많고 적은지, 태어난 날의 글자(일간)를 중심으로 서로 돕는지 부딪히는지를 살펴 풀이합니다.",
      "여덟 글자를 직접 세우는 일은 달력(만세력)을 보고 하는 계산입니다. 천기록의 무료 만세력에 생년월일시를 넣으면 내 여덟 글자가 바로 나옵니다.",
    ],
    cta: { label: "무료 만세력으로 내 여덟 글자 보기", href: "/manseryeok" },
  },
  {
    slug: "why-ten-and-twelve",
    kind: "curious",
    title: "천간은 10개, 지지는 12개인 이유",
    hook: "갑자·을축… 육십갑자는 이렇게 만들어져요",
    panels: [
      { who: "guest", say: "윗글자는 열 개, 아랫글자는 열두 개라던데 왜 개수가 달라요?" },
      { who: "dosa", say: "윗글자 열 개는 갑·을·병·정…, 아랫글자 열두 개는 자·축·인·묘…, 곧 띠 열두 동물이라네." },
      { who: "guest", say: "둘을 어떻게 짝지어요?" },
      { who: "dosa", say: "갑자, 을축, 병인… 하나씩 짝지어 가면 60번째에 다시 갑자로 돌아온다네. 그게 육십갑자일세." },
    ],
    body: [
      "하늘의 글자 천간(갑을병정무기경신임계) 10개와 땅의 글자 지지(자축인묘진사오미신유술해) 12개를 차례로 짝지으면, 10과 12의 최소공배수인 60번째에 처음 짝으로 돌아옵니다. 이것이 육십갑자입니다.",
      "그래서 해마다 이름이 있습니다. 2027년은 정미(丁未)년으로, 정은 불의 기운, 미는 양띠입니다. 달과 날, 시도 같은 방식으로 간지를 붙입니다.",
      "60년이 지나면 같은 간지가 돌아온다고 해서 만 60세를 환갑(還甲)이라 부릅니다.",
    ],
    cta: { label: "내 사주의 간지 보기", href: "/manseryeok" },
  },
  {
    slug: "saju-starts-at-ipchun",
    kind: "curious",
    title: "사주는 설날이 아니라 입춘부터 새해예요",
    hook: "1월·2월 초에 태어났다면 꼭 확인하세요",
    panels: [
      { who: "guest", say: "저는 1월 생인데 띠가 작년 띠라고 하더라고요." },
      { who: "dosa", say: "사주에서는 해가 바뀌는 날이 1월 1일도 설날도 아니고 입춘이라네." },
      { who: "guest", say: "그럼 달도 다르게 세나요?" },
      { who: "dosa", say: "그렇지. 달도 음력 1일이 아니라 절기가 바뀔 때 넘어간다네." },
    ],
    body: [
      "사주에서 해(연주)는 입춘(立春)을, 달(월주)은 입춘·경칩·청명 같은 절기를 기준으로 바뀝니다. 입춘은 해마다 양력 2월 4일 무렵이라, 1월이나 2월 초에 태어났다면 달력 나이로 알던 띠와 사주의 해가 다를 수 있습니다.",
      "절기는 날짜뿐 아니라 시각까지 정해져 있어서, 절기가 바뀌는 날에 태어났다면 몇 시에 태어났는지가 결과를 가릅니다. 천기록은 절기를 분 단위로 맞춰 계산합니다.",
      "다른 곳에서 본 결과와 다르다면 절기 기준이 다른 경우가 많으니, 생년월일시를 한 번 더 넣어 비교해 보세요.",
    ],
    cta: { label: "무료 만세력에서 확인하기", href: "/manseryeok" },
  },
  {
    slug: "what-is-daeun",
    kind: "curious",
    title: "대운은 몇 살에 바뀔까",
    hook: "사람마다 달라요. 10년마다 바뀌는 큰 흐름",
    panels: [
      { who: "guest", say: "대운이 10년마다 바뀐다는데, 저는 몇 살에 바뀌어요?" },
      { who: "dosa", say: "사람마다 다르다네. 태어난 날부터 가까운 절기까지 며칠인지를 세어서 정한다네." },
      { who: "guest", say: "같은 해에 태어나도 다른가요?" },
      { who: "dosa", say: "그렇지. 태어난 날과 성별에 따라 달라진다네." },
    ],
    body: [
      "대운(大運)은 10년 단위로 바뀌는 큰 흐름입니다. 시작하는 나이를 \u2018대운수\u2019라고 하는데, 태어난 날에서 가까운 절기까지의 날짜를 3으로 나눈 값을 쓰는 것이 전통 계산법입니다.",
      "그래서 같은 나이대 사람이라도 대운이 바뀌는 시기가 다릅니다. 어떤 분은 서른 살에, 어떤 분은 서른세 살에 새 대운으로 넘어갑니다.",
      "내 대운이 몇 살에 어떤 글자로 바뀌는지는 무료 만세력에 생년월일시를 넣으면 대운표로 바로 볼 수 있습니다.",
    ],
    cta: { label: "내 대운표 보기", href: "/manseryeok" },
  },
  {
    slug: "move-day-guide",
    kind: "curious",
    title: "이사 날짜, 손 없는 날만 보면 될까",
    hook: "손 없는 날과 내 사주를 함께 보는 법",
    panels: [
      { who: "guest", say: "이사는 손 없는 날에 하면 되는 거죠?" },
      { who: "dosa", say: "음력으로 9·10·19·20·29·30일이 손 없는 날이라네. 기본 기준일세." },
      { who: "guest", say: "그날이면 누구에게나 좋은 건가요?" },
      { who: "dosa", say: "전통에서는 내 띠와 그날의 간지가 부딪히지 않는지도 함께 본다네." },
    ],
    body: [
      "손 없는 날은 음력으로 끝자리가 9나 0인 날입니다. 이사철에는 이날이 몰려 이삿짐 비용이 오르고 예약이 어려워지기도 합니다.",
      "전통 택일에서는 손 없는 날 가운데서도 이사하는 사람의 띠와 그날의 간지가 충(沖)으로 부딪히는 날은 피하고, 방향이나 입주 시각까지 함께 살폈습니다.",
      "2027년 손 없는 날은 양력 날짜와 요일로 정리해 두었습니다. 내 사주에 맞춘 날짜가 필요하면 택일록을 이용해 보세요.",
    ],
    cta: { label: "2027 손 없는 날 달력 보기", href: "/son-eopneun-nal" },
  },
];

export const getStory = (slug: string): Story | undefined => STORIES.find((s) => s.slug === slug);
