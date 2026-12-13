import { Archetype, Ep2Song, Ep3Song, Ep4Concept, Ep5Song, PositionCategory, RegionCode, Trainee } from '../types/game';
import { getLang, Lang, tr } from './index';

type Quadruplet = [string, string, string, string]; // [id, en, ko, ja]

export const REGION_NAME_MAP: Record<RegionCode, Quadruplet> = {
  K: ['K-Group (Korea)', 'K-Group (Korea)', 'K-그룹 (한국)', 'K-Group (韓国)'],
  J: ['J-Group (Jepang)', 'J-Group (Japan)', 'J-그룹 (일본)', 'J-Group (日本)'],
  G: ['G-Group (Global)', 'G-Group (Global)', 'G-그룹 (글로벌)', 'G-Group (グローバル)'],
};

export function localizeRegionLabel(cat: RegionCode, lang = getLang()): string {
  const row = REGION_NAME_MAP[cat];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : `${cat}-Group`;
}

export const COUNTRY_MAP: Record<string, Quadruplet> = {
  Korea: ['Korea', 'South Korea', '한국', '韓国'],
  Jepang: ['Jepang', 'Japan', '일본', '日本'],
  Indonesia: ['Indonesia', 'Indonesia', '인도네시아', 'インドネシア'],
  Thailand: ['Thailand', 'Thailand', '태국', 'タイ'],
  Filipina: ['Filipina', 'Philippines', '필리핀', 'フィリピン'],
  Tiongkok: ['Tiongkok', 'China', '중국', '中国'],
  USA: ['USA', 'USA', '미국', 'アメリカ'],
  Brasil: ['Brasil', 'Brazil', '브라질', 'ブラジル'],
  Malaysia: ['Malaysia', 'Malaysia', '말레이시아', 'マレーシア'],
  Vietnam: ['Vietnam', 'Vietnam', '베트남', 'ベトナム'],
  Singapura: ['Singapura', 'Singapore', '싱가포르', 'シンガポール'],
  Taiwan: ['Taiwan', 'Taiwan', '대만', '台湾'],
  Prancis: ['Prancis', 'France', '프랑스', 'フランス'],
  'Hong Kong': ['Hong Kong', 'Hong Kong', '홍콩', '香港'],
  'USA/Meksiko': ['USA/Meksiko', 'USA/Mexico', '미국/멕시코', 'アメリカ/メキシコ'],
  Kanada: ['Kanada', 'Canada', '캐나다', 'カナダ'],
  UK: ['UK', 'UK', '영국', 'イギリス'],
  Australia: ['Australia', 'Australia', '호주', 'オーストラリア'],
  Kazakhstan: ['Kazakhstan', 'Kazakhstan', '카자흐스탄', 'カザフスタン'],
  Rusia: ['Rusia', 'Russia', '러시아', 'ロシア'],
};

export function localizeCountry(country: string, lang = getLang()): string {
  const row = COUNTRY_MAP[country];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : country;
}

export const POS_MAP: Record<string, Quadruplet> = {
  'All-Rounder': ['All-Rounder', 'All-Rounder', '올라운더', 'オールラウンダー'],
  'Visual/All-Rounder': ['Visual/All-Rounder', 'Visual / All-Rounder', '비주얼/올라운더', 'ビジュアル/オールラウンダー'],
  Dance: ['Dance', 'Dance', '댄스', 'ダンス'],
  'Dance/All-Rounder': ['Dance/All-Rounder', 'Dance / All-Rounder', '댄스/올라운더', 'ダンス/オールラウンダー'],
  Vocal: ['Vocal', 'Vocal', '보컬', 'ボーカル'],
  'Vocal/All-Rounder': ['Vocal/All-Rounder', 'Vocal / All-Rounder', '보컬/올라운더', 'ボーカル/オールラウンダー'],
  Rap: ['Rap', 'Rap', '랩', 'ラップ'],
  Visual: ['Visual', 'Visual', '비주얼', 'ビジュアル'],
  'Visual/Dance': ['Visual/Dance', 'Visual / Dance', '비주얼/댄스', 'ビジュアル/ダンス'],
  'Visual/Vocal': ['Visual/Vocal', 'Visual / Vocal', '비주얼/보컬', 'ビジュアル/ボーカル'],
};

export function localizePos(pos: string, lang = getLang()): string {
  const row = POS_MAP[pos];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : pos;
}

export const ARCH_MAP: Record<Archetype, Quadruplet> = {
  Ace: ['Ace', 'Ace', '에이스', 'エース'],
  Leader: ['Leader', 'Leader', '리더', 'リーダー'],
  Perfectionist: ['Perfectionist', 'Perfectionist', '완벽주의자', '完璧主義者'],
  'Shy Genius': ['Shy Genius', 'Shy Genius', '수줍은 천재', 'シャイな天才'],
  'Ice Princess': ['Ice Princess', 'Ice Princess', '얼음 공주', '氷のプリンセス'],
  Veteran: ['Veteran', 'Veteran', '베테랑', 'ベテラン'],
  Sunshine: ['Sunshine', 'Sunshine', '햇살 매력', 'サンシャイン'],
  Quirky: ['Quirky', 'Quirky', '4차원 매력', '四次元の魅力'],
  Underdog: ['Underdog', 'Underdog', '언더독', 'アンダードッグ'],
};

export function localizeArch(arch: Archetype, lang = getLang()): string {
  const row = ARCH_MAP[arch];
  return row ? tr(row[0], row[1], row[2], row[3], lang) : arch;
}

// [English bio, Korean bio] keyed by trainee ID
const ROSTER_BIO_EN_KO: Record<string, [string, string]> = {
  K01: ['Stunning visuals, razor-sharp in both dance and vocals.', '눈부신 비주얼과 날카로운 댄스·보컬 실력을 겸비.'],
  K02: ['Classic aura, calm demeanor, and a natural role model for her team.', '클래식한 아우라와 차분함으로 팀의 든든한 롤모델.'],
  K03: ['Champion of national street dance competitions.', '스트리트 댄스 대회 우승자 출신.'],
  K04: ['Golden voice, though quietly nervous behind the stage.', '황금 같은 보컬의 소유자, 무대 뒤에선 긴장하는 편.'],
  K05: ['Sharp rapper with a cool gaze yet deeply caring.', '냉철한 눈빛의 날카로운 래퍼, 속은 누구보다 따뜻함.'],
  K06: ['Frequent youth commercial model with polished lines.', '청소년 광고 모델 단골 출신의 깔끔한 춤선.'],
  K07: ['Elegant aura, excels in emotional ballad songs.', '우아한 분위기로 감성 발라드에 강한 보컬.'],
  K08: ['Former member of a disbanded girl group fighting for a second chance.', '해체된 걸그룹 출신으로 다시 무대에 서기 위해 도전.'],
  K09: ['Cute youngest trainee with boundless stage energy.', '끝없는 에너지를 지닌 사랑스러운 막내 연습생.'],
  K10: ['Skilled at creating original choreography for her squad.', '직접 안무를 창작하는 능력이 뛰어난 실력파.'],
  K11: ['Shy vocalist who just stepped out of the practice studio.', '수줍음이 많지만 연습실에서 묵묵히 실력을 갈고닦음.'],
  K12: ['Survived intense grit after failing two past survival shows.', '두 번의 서바이벌 탈락을 딛고 다시 도전하는 근성.'],
  K13: ['The eldest sister who warmly takes care of everyone.', '동생들을 세심하게 챙기는 따뜻한 맏언니.'],
  K14: ['Classic beauty favored by Korean national viewers.', '한국 시청자들의 사랑을 받는 정석 미모의 소유자.'],
  K15: ['Her bright smile always lifts the whole team’s spirit.', '밝은 미소로 언제나 팀 분위기를 끌어올리는 분위기 메이커.'],
  K16: ['Specialist in bright, cute, and energetic concepts.', '큐트하고 에너제틱한 콘셉트 장인.'],
  K17: ['Hilarious antics that constantly go viral as memes.', '유쾌한 행동으로 밈이 되어 화제를 모으는 4차원 매력.'],
  K18: ['Talented rap lyricist from a small agency.', '작은 소속사 출신의 실력 있는 랩 작사가.'],
  K19: ['Former musical theater actress with commanding vocals.', '뮤지컬 배우 출신다운 탄탄한 성량과 표현력.'],
  K20: ['Unique husky tone that cuts straight through the mix.', '독특하고 매력적인 허스키 보이스의 소유자.'],
  K21: ['Pushes herself relentlessly to hit every detail.', '스스로에게 엄격하며 완벽을 추구하는 노력파.'],
  K22: ['Master at organizing team rehearsal schedules.', '팀 연습 스케줄을 체계적으로 조율하는 리더십.'],
  K23: ['Cat lover famous for her expressive reactions.', '고양이를 사랑하며 풍부한 리액션으로 사랑받음.'],
  K24: ['Plays guitar fluently and writes original melodies.', '기타 연주와 작곡에 능한 감성 싱어송라이터.'],
  K25: ['Practices 14 hours a day to catch up with the aces.', '부족한 실력을 채우기 위해 하루 14시간씩 연습하는 노력파.'],
  K26: ['Always cheerful even when nerves make her forget lyrics.', '긴장해 가사를 까먹어도 밝은 웃음을 잃지 않는 긍정 에너지.'],
  K27: ['Soft, gentle voice that needs a boost of confidence.', '부드러운 음색을 지녔지만 자신감이 조금 더 필요한 원석.'],
  K28: ['Tomboy style, still awkward with cameras and tempo.', '보이시한 매력, 아직 카메라와 박자에 서툰 편.'],
  K29: ['Former cheerleader still building vocal fundamentals.', '치어리더 출신으로 기초 보컬을 열심히 다지는 중.'],
  K30: ['Independent trainee competing without an agency.', '소속사 없이 홀로 도전장을 내민 개인 연습생.'],
  K31: ['Only 3 months of training, driven by fierce determination.', '연습생 기간 3개월이지만 누구보다 뜨거운 열정을 지님.'],
  K32: ['Striking visuals, though her dancing is still stiff.', '화려한 비주얼을 갖췄지만 춤은 아직 어색한 병아리 연습생.'],

  J01: ['Veteran idol with iron mentality and a massive fanbase.', '강철 멘탈과 거대한 팬덤을 보유한 베테랑 아이돌.'],
  J02: ['Explosive stage energy, fiercely competitive and charismatic.', '폭발적인 무대 장악력과 승부욕, 강렬한 카리스마의 소유자.'],
  J03: ['Classic idol with rock-solid vocals and high standards.', '안정적인 보컬과 높은 기준을 가진 정통파 아이돌.'],
  J04: ['Popular center known for clean dancing and an iconic smile.', '깔끔한 춤선과 아이코닉한 미소로 사랑받는 인기 센터.'],
  J05: ['Japanese-Indonesian trainee, quick to charm and bond with anyone.', '일본·인도네시아 혼혈로 친화력과 예능감이 뛰어남.'],
  J06: ['Crystal-clear tone and a devoted K-Pop superfan.', '맑은 음색을 지닌 열혈 K-POP 팬 출신.'],
  J07: ['Spits rapid-fire rap seamlessly in both Japanese and Korean.', '일본어와 한국어로 빠른 랩을 소화하는 이중언어 래퍼.'],
  J08: ['Former fashion magazine model with poised posture.', '패션 매거진 모델 출신다운 우아한 피지컬과 포즈.'],
  J09: ['Former idol team captain known for strict discipline.', '아이돌 팀 캡틴 출신답게 철저한 자기관리와 규율을 자랑.'],
  J10: ['Trained in classical vocal technique since childhood.', '어린 시절부터 클래식 성악 발성을 훈련해 온 실력파.'],
  J11: ['Excels in acrobatics and commanding stage presence.', '아크로바틱 퍼포먼스와 강렬한 무대 존재감이 돋보임.'],
  J12: ['Unbeatable ending fairy queen from Japan.', '일본에서 온 자타공인 엔딩 요정 장인.'],
  J13: ['Queen of fan service adored by studio audiences.', '팬서비스의 여왕으로 현장 관객의 사랑을 독차지함.'],
  J14: ['Expressive facial acting that is both hilarious and endearing.', '웃기면서도 사랑스러운 표정 연기의 달인.'],
  J15: ['Theater idol challenging herself on the global stage.', '극장형 아이돌에서 글로벌 무대로 도약하려는 도전자.'],
  J16: ['Always carries a Korean-Japanese pocket dictionary.', '늘 한일 포켓 사전을 들고 다니며 소통하려 노력함.'],
  J17: ['Quiet off-stage, yet hits soaring high notes effortlessly.', '평소엔 조용하지만 무대 위 고음만큼은 폭발적.'],
  J18: ['Nicknamed the Snow Princess from Hokkaido.', '홋카이도에서 온 "눈의 공주"라는 별명의 비주얼.'],
  J19: ['Working hard to shift her vocal style from J-Pop to K-Pop.', 'J-POP 창법에서 K-POP 스타일로 바꾸기 위해 맹연습 중.'],
  J20: ['Fastest choreography learner in the entire J-Group.', 'J-그룹에서 안무 습득 속도가 가장 빠른 댄스 머신.'],
  J21: ['The peacemaker whenever K-Group and J-Group misunderstand.', 'K·J 그룹 사이에 오해가 생기면 다리를 놓아주는 중재자.'],
  J22: ['Always greets every staff member with warm politeness.', '모든 스태프에게 먼저 밝게 인사하는 예의 바른 연습생.'],
  J23: ['Bold Harajuku fashion sense that stands out immediately.', '개성 넘치는 하라주쿠 패션 스타일이 돋보이는 멤버.'],
  J24: ['Still learning Korean, so she communicates through body language.', '아직 한국어가 서툴러 열정적인 바디랭귀지로 소통함.'],
  J25: ['Cherished little sister adored by every contestant.', '모든 참가자들의 귀여움을 독차지하는 막내 여동생.'],
  J26: ['Struggles with fast K-Pop choreo, but never gives up.', '빠른 K-POP 안무에 버거워하지만 절대 포기하지 않음.'],
  J27: ['Often mishears trainers’ instructions with funny results.', '코치의 지시를 종종 엉뚱하게 알아들어 웃음을 자아냄.'],
  J28: ['Entered this show as her very last chance to debut.', '마지막 데뷔 기회라는 각오로 무대에 오른 베테랑.'],
  J29: ['Suffered heavy stage fright during her solo audition.', '솔로 오디션 당시 심한 무대 공포증을 겪었던 수줍은 원석.'],
  J30: ['Sweet and innocent, only just starting to learn K-Pop dance.', '순수한 매력의 새싹, 이제 막 K-POP 댄스를 배우기 시작함.'],
  J31: ['Showing the fastest dance improvement in the dorms.', '합숙 기간 동안 춤 실력이 가장 빠르게 성장 중인 유망주.'],
  J32: ['Zero prior dance background, building everything from scratch.', '댄스 경험 전무, 말 그대로 백지에서 시작하는 노력파.'],

  G01: ['From Bali—gifted in singing, rap, and multiple instruments.', '발리 출신, 노래·랩·악기 연주까지 모두 능숙한 만능 재주꾼.'],
  G02: ['Charismatic captain from Bangkok—agile, sharp, and decisive.', '방콕 출신의 카리스마 넘치는 캡틴, 민첩하고 결단력이 강함.'],
  G03: ['Powerhouse vocalist with world-class leadership.', '세계적 수준의 가창력과 리더십을 갖춘 파워 보컬리스트.'],
  G04: ['Trained in both traditional and contemporary ballet.', '전통 무용과 현대 발레를 모두 수련한 우아한 댄서.'],
  G05: ['Her soaring high notes give the judges chills.', '소름 돋는 초고음으로 심사위원들을 감탄시키는 보컬 에이스.'],
  G06: ['Diva-level R&B runs and thrilling vocal ad-libs.', '디바급 R&B 그루브와 화려한 애드리브가 강점.'],
  G07: ['Underground rapper armed with a lethal flow.', '치명적인 플로우를 구사하는 언더그라운드 출신 래퍼.'],
  G08: ['Explosive stage energy fluent in both hip-hop and samba.', '힙합과 삼바를 넘나드는 폭발적 에너지를 지닌 퍼포머.'],
  G09: ['Warm captain from Jakarta who keeps team unity strong.', '자카르타 출신의 따뜻한 캡틴으로 팀의 결속을 이끔.'],
  G10: ['Anime-like visuals that captivate the entire arena.', '만화를 찢고 나온 듯한 비주얼로 무대를 압도함.'],
  G11: ['Gentle charisma, sweet smile, and a crowd darling.', '부드러운 카리스마와 달콤한 미소로 관객의 사랑을 받음.'],
  G12: ['Sweet Malaysian captain who preserves vocal and team harmony.', '팀의 조화와 화음을 꼼꼼히 챙기는 말레이시아 출신 캡틴.'],
  G13: ['Diligent worker with a unique vocal tone that hooks judges.', '성실한 연습량과 심사위원을 사로잡는 개성 있는 음색.'],
  G14: ['Sweet vocal color and an expert at crafting harmonies.', '감미로운 음색을 지녔으며 화음 쌓기에 탁월한 재능.'],
  G15: ['Always turns every rehearsal room into a lively party.', '연습실 분위기를 단번에 축제처럼 달구는 분위기 메이커.'],
  G16: ['Arrived with pure grit and self-taught skills.', '독학으로 갈고닦은 실력과 패기 하나로 도전장에 나선 노력파.'],
  G17: ['Elegant bilingual rapper fluent in English and Mandarin.', '영어와 중국어를 자유자재로 구사하는 우아한 바이링구얼 래퍼.'],
  G18: ['Previously debuted in C-Pop before joining this competition.', '이 프로그램 전 C-POP 그룹으로 데뷔했던 경력자.'],
  G19: ['Adorable charm paired with crisp, clean dance lines.', '깜찍한 매력과 군더더기 없는 깔끔한 춤선의 소유자.'],
  G20: ['Former Parisian model with impeccable fashion flair.', '파리 모델 출신답게 뛰어난 패션 감각을 자랑함.'],
  G21: ['Quick learner in Korean, acting as her team’s translator.', '한국어를 빠르게 습득해 팀의 통역사 역할을 톡톡히 해냄.'],
  G22: ['Charismatic performer with vivid stage expressions.', '풍부한 표정 연기와 넘치는 카리스마의 소유자.'],
  G23: ['Korean-Canadian trainee serving as a cultural bridge.', '한국계 캐나다인 연습생으로 멤버들 간 문화 가교 역할.'],
  G24: ['Soulful voice tinted with a distinctive British charm.', '독특한 브리티시 감성이 묻어나는 소울풀한 보컬.'],
  G25: ['High-spirited performer always full of surprises.', '높은 열정과 예측 불가한 매력으로 무대에 활기를 불어넣음.'],
  G26: ['Ultra-flexible contemporary dancer with fluid control.', '놀라운 유연성을 자랑하는 컨템포러리 댄스 전공자.'],
  G27: ['Model-tall physique, though her dance transitions remain stiff.', '큰 키와 우월한 비율, 아직 춤 동작이 조금 딱딱한 편.'],
  G28: ['Always brings bursts of laughter, though pitch still wavers.', '웃음을 끊이지 않게 하는 분위기 메이커지만 음정은 불안정.'],
  G29: ['Self-taught in her bedroom before recently joining an agency.', '방 안에서 독학으로 노래하다 최근에야 소속사에 들어온 원석.'],
  G30: ['Cheerful maknae working hard to build stamina while dancing.', '발랄한 막내지만 격한 안무 중 호흡 조절이 아직 숙제.'],
  G31: ['Entered auditions after going viral on TikTok.', '틱톡 바이럴을 계기로 글로벌 오디션에 도전하게 됨.'],
  G32: ['Choreo is still messy, yet she is endlessly entertaining.', '안무는 아직 어설프지만 독보적인 예능감으로 시선을 끎.'],
};

export function localizeBio(trainee: Trainee, lang = getLang()): string {
  if (lang === 'id') return trainee.bio;
  const pair = ROSTER_BIO_EN_KO[trainee.id];
  if (!pair) return trainee.bio;
  return lang === 'en' ? pair[0] : pair[1];
}

// Episode 2 Songs localized genre
const EP2_GENRE_EN_KO: Record<number, [string, string]> = {
  0: ['Girl Crush / EDM', '걸크러시 / EDM'],
  1: ['Pure / Cute Pop', '청순 / 큐트 팝'],
  2: ['Power Vocal / Ballad', '파워 보컬 / 발라드'],
  3: ['Futuristic Hyperpop', '퓨처리스틱 하이퍼팝'],
  4: ['Dreamy J-K Fusion', '몽환 J-K 퓨전'],
  5: ['Retro Disco', '레트로 디스코'],
  6: ['Hip-Hop / Swag', '힙합 / 스웨그'],
  7: ['Teen Crush / Energetic', '틴크러시 / 에너제틱'],
  8: ['Dark Rock Pop', '다크 록 팝'],
};

export function localizeEp2Song(song: Ep2Song, lang = getLang()): Ep2Song {
  if (lang === 'id') return song;
  const g = EP2_GENRE_EN_KO[song.id];
  return g ? { ...song, genre: lang === 'en' ? g[0] : g[1] } : song;
}

// Episode 3 Songs localized desc
const EP3_DESC_EN_KO: Record<number, [string, string]> = {
  0: ['Emotional ballad featuring a soaring 3-octave high note', '3옥타브 고음이 돋보이는 감성 발라드'],
  1: ['Harmonic acoustic pop arranged for 6 distinct voices', '6인의 하모니가 어우러지는 어쿠스틱 팝'],
  2: ['Soulful R&B track packed with dramatic vocal ad-libs', '드라마틱한 애드리브가 가득한 소울풀 R&B'],
  3: ['Orchestral anthem built for powerhouse vocal projection', '압도적인 성량을 보여주는 오케스트라 앤섬'],
  4: ['Intense hip-hop choreography requiring razor synchronization', '칼군무 싱크로가 핵심인 강렬한 힙합 댄스'],
  5: ['Urban dance showcase with a rapid-fire dance break', '빠른 댄스 브레이크가 빛나는 어반 댄스'],
  6: ['Full-throttle girl crush power choreography', '폭발적인 에너지의 걸크러시 파워 댄스'],
  7: ['Sensual contemporary routine with stage acrobatics', '아크로바틱이 가미된 관능적 컨템포러리 댄스'],
  8: ['Hard-hitting boom-bap with self-written proving lyrics', '자기 증명의 가사를 담은 묵직한 붐뱁 랩'],
  9: ['High-tempo trap track built for relay rap verses', '릴레이 랩이 몰아치는 하이템포 트랩'],
  10: ['Swag-filled hip-hop anthem with an addictive hook', '중독성 강한 훅이 돋보이는 스웨그 힙합'],
};

export function localizeEp3Song(song: Ep3Song, lang = getLang()): Ep3Song {
  if (lang === 'id') return song;
  const d = EP3_DESC_EN_KO[song.id];
  return d ? { ...song, desc: lang === 'en' ? d[0] : d[1] } : song;
}

// Episode 4 Concepts localized
const EP4_EN_KO: Record<number, { concept: [string, string]; desc: [string, string] }> = {
  0: {
    concept: ['Elegant / Dreamy', '엘레강스 / 몽환'],
    desc: ['Graceful orchestral pop paired with mesmerizing choreography.', '우아한 오케스트라 팝과 매혹적인 퍼포먼스.'],
  },
  1: {
    concept: ['Cyber Girl Crush', '사이버 걸크러시'],
    desc: ['Aggressive electronic beats with a lethal rap & dance break.', '공격적인 일렉트로닉 비트와 치명적 랩·댄스 브레이크.'],
  },
  2: {
    concept: ['Bright / Refreshing', '청량 / 상큼'],
    desc: ['Vibrant cheerful concept overflowing with sweet fan service.', '다채로운 컬러와 달콤한 팬서비스가 가득한 청량 콘셉트.'],
  },
  3: {
    concept: ['Royal / Majestic', '로열 / 웅장'],
    desc: ['Regal stage-queen aura crowned by epic high notes.', '웅장한 여왕 아우라와 압도적인 고음이 어우러진 무대.'],
  },
  4: {
    concept: ['Emotional / Sentimental', '감성 / 서정'],
    desc: ['Melancholic pop that tugs directly at the audience’s heartstrings.', '관객의 마음 깊은 곳을 울리는 서정적인 감성 팝.'],
  },
  5: {
    concept: ['Summer Funk / Groove', '서머 펑크 / 그루브'],
    desc: ['Energetic funk rhythm bursting with summer charisma.', '여름의 열기와 카리스마가 폭발하는 에너제틱 펑크.'],
  },
};

export function localizeEp4Concept(c: Ep4Concept, lang = getLang()): Ep4Concept {
  if (lang === 'id') return c;
  const entry = EP4_EN_KO[c.id];
  if (!entry) return c;
  return {
    ...c,
    concept: lang === 'en' ? entry.concept[0] : entry.concept[1],
    desc: lang === 'en' ? entry.desc[0] : entry.desc[1],
  };
}

// Episode 5 Songs localized
const EP5_EN_KO: Record<number, { concept: [string, string]; desc: [string, string] }> = {
  0: {
    concept: ['Anthem / Inspirational', '앤섬 / 감동'],
    desc: ['A farewell and new beginning filled with orchestral harmony and soaring notes.', '오케스트라 하모니와 웅장한 고음이 어우러진 새로운 시작의 앤섬.'],
  },
  1: {
    concept: ['Power Pop / Iconic', '파워 팝 / 아이코닉'],
    desc: ['Explosive finale beat packed with charisma, rapid dance breaks, and iconic rap.', '카리스마 넘치는 비트, 댄스 브레이크, 아이코닉한 랩의 파이널 무대.'],
  },
  2: {
    concept: ['Dreamy / Fairytale', '몽환 / 동화'],
    desc: ['Sparkling soft melody with graceful choreo and a spine-tingling ending.', '반짝이는 선율과 우아한 안무, 전율을 선사하는 동화 같은 엔딩.'],
  },
};

export function localizeEp5Song(s: Ep5Song, lang = getLang()): Ep5Song {
  if (lang === 'id') return s;
  const entry = EP5_EN_KO[s.id];
  if (!entry) return s;
  return {
    ...s,
    concept: lang === 'en' ? entry.concept[0] : entry.concept[1],
    desc: lang === 'en' ? entry.desc[0] : entry.desc[1],
  };
}

// Badges localized
const BADGE_EN_KO: Record<string, { title: [string, string, string]; desc: [string, string, string] }> = {
  debut_hard: {
    title: ['Hard Mode Debut', '어려움 모드 데뷔', 'ハードモードデビュー'],
    desc: ['Debut your bias on Hard or Nightmare difficulty.', '어려움 또는 지옥 난이도에서 최애를 데뷔시키세요.', 'ハードまたはナイトメア難易度で推しをデビューさせましょう。'],
  },
  debut_nightmare: {
    title: ['Nightmare Legend', '지옥의 전설', 'ナイトメアの伝説'],
    desc: ['Debut your bias on Nightmare difficulty.', '지옥 난이도에서 최애를 데뷔시키세요.', 'ナイトメア難易度で推しをデビューさせましょう。'],
  },
  center_debut: {
    title: ['National Center #1', '내셔널 센터 #1', 'ナショナルセンター #1'],
    desc: ['Debut your bias at the #1 peak of the pyramid.', '최애 연습생을 피라미드 최정상 1위로 데뷔시키세요.', '推し練習生をピラミッドの頂点（1位）でデビューさせましょう。'],
  },
  debut_xi: {
    title: ['The Final XI Lineup', '파이널 XI 데뷔', 'ファイナルXIデビュー'],
    desc: ['Bring your bias into the official Top 11 debut lineup.', '최애 연습생을 최종 11인 데뷔 라인업에 올리세요.', '推し練習生を最終11人のデビュー組に入れましょう。'],
  },
  miracle_f: {
    title: ['Grade F Miracle', 'F클래스의 기적', 'Fクラスの奇跡'],
    desc: ['Debut a trainee who started auditions in Grade F.', '오디션에서 F등급으로 시작한 연습생을 데뷔시키세요.', 'オーディションでFクラスからスタートした練習生をデビューさせましょう。'],
  },
  comeback_king: {
    title: ['Ep 6 Comeback Miracle', '6화 부활의 주역', '第6話 復活の主役'],
    desc: ['Finish a season after going through Episode 6 Special Comeback.', '6화 스페셜 컴백을 거쳐 시즌을 완주하세요.', '第6話のスペシャルカムバックを経てシーズンを完走しましょう。'],
  },
  pick_center: {
    title: ['PICK THE XI Center', 'PICK THE XI 센터', 'PICK THE XI センター'],
    desc: ['Claim the Center spot in the Episode 2 Theme Song.', '2화 테마송 평가에서 센터 자리를 차지하세요.', '第2話のテーマ曲評価でセンターを獲得しましょう。'],
  },
  perfect_stage: {
    title: ['Flawless Stage', '퍼펙트 스테이지', 'パーフェクトステージ'],
    desc: ['Achieve 95%+ accuracy on any Rhythm stage.', '리듬 게임 스테이지에서 정확도 95% 이상을 달성하세요.', 'リズムゲームステージで正解率95%以上を達成しましょう。'],
  },
  combo_master: {
    title: ['25x Combo Machine', '25x 콤보 마스터', '25x コンボマスター'],
    desc: ['Hit a 25x streak without missing on a Rhythm stage.', '리듬 게임에서 미스 없이 25연속 콤보를 달성하세요.', 'リズムゲームでミスなく25連続コンボを達成しましょう。'],
  },
  arcade_pro: {
    title: ['Free Stage Star', '프리 플레이 스타', 'フリープレイスター'],
    desc: ['Clear a Hard track in Free Play with ≥ 85% accuracy.', '프리 플레이 하드 모드에서 정확도 85% 이상으로 클리어하세요.', 'フリープレイのハードモードで正解率85%以上でクリアしましょう。'],
  },
  ch_no_ticket: {
    title: ['Challenge: No Tickets', '챌린지: 무티켓 데뷔', 'チャレンジ: ノーチケット'],
    desc: ['Debut your bias without spending a single vote ticket.', '투표 티켓을 단 한 장도 쓰지 않고 최애를 데뷔시키세요.', '投票チケットを1枚も使わずに推しをデビューさせましょう。'],
  },
  ch_double_center: {
    title: ['Challenge: Double Center', '챌린지: 더블 센터', 'チャレンジ: ダブルセンター'],
    desc: ['Win the PICK THE XI center duel and debut at #1.', '테마송 센터 대결에서 승리하고 최종 데뷔 1위(#1)를 차지하세요.', 'テーマ曲センター対決で勝利し、最終1位でデビューさせましょう。'],
  },
  ch_comeback_hero: {
    title: ['Challenge: Comeback Hero', '챌린지: 부활의 영웅', 'チャレンジ: 復活の英雄'],
    desc: ['Have your bias eliminated, return via Special Comeback, then debut.', '최애가 탈락한 뒤 스페셜 컴백으로 부활해 데뷔에 성공하세요.', '一度脱落した推しをスペシャルカムバックで復活させてデビューさせましょう。'],
  },
  ch_song_king: {
    title: ['Challenge: Song Monarch', '챌린지: 음원 제왕', 'チャレンジ: 音源の覇者'],
    desc: ['Your team song ranks #1 in live voting with your bias as top scorer.', '라이브 투표 팀 곡 1위와 해당 곡 개인 투표 1위를 동시에 달성하세요.', 'ライブ投票でチーム曲1位と個人最多得票を同時に達成しましょう。'],
  },
  ch_trio_bias: {
    title: ['Three Different Biases', '3인 3색 최애 데뷔', '3人3色の推しデビュー'],
    desc: ['Debut 3 different biases across multiple seasons.', '서로 다른 최애 연습생 3명을 데뷔시키세요.', 'それぞれ異なる推し練習生3人をデビューさせましょう。'],
  },
  ch_three_regions: {
    title: ['All Three Regions', 'K·J·G 그랜드 슬램', 'K·J·G グランドスラム'],
    desc: ['Debut biases from K-Group, J-Group, and G-Group.', 'K-그룹, J-그룹, G-그룹 출신 최애를 모두 데뷔시키세요.', 'K・J・G各グループ出身の推しを全員デビューさせましょう。'],
  },
};

export function localizeBadge<T extends { id: string; title: string; desc: string }>(b: T, lang = getLang()): T {
  if (lang === 'id') return b;
  const entry = BADGE_EN_KO[b.id];
  if (!entry) return b;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...b,
    title: entry.title[idx] || entry.title[0],
    desc: entry.desc[idx] || entry.desc[0],
  };
}

const CHALLENGE_EN_KO: Record<string, { title: [string, string, string]; desc: [string, string, string] }> = {
  no_ticket: {
    title: ['No Tickets', '무티켓 도전', 'ノーチケット'],
    desc: ['Debut your bias without using a single vote ticket.', '투표 티켓을 전혀 사용하지 않고 최애를 데뷔시키세요.', '投票チケットを1枚も使わずに推しをデビューさせましょう。'],
  },
  double_center: {
    title: ['Double Center', '더블 센터', 'ダブルセンター'],
    desc: ['Win the PICK THE XI center duel, then debut at #1.', 'PICK THE XI 센터 대결 우승 후 최종 데뷔 #1을 차지하세요.', 'PICK THE XI センター対決で勝利し、最終1位でデビューさせましょう。'],
  },
  comeback_hero: {
    title: ['Comeback Hero', '부활의 영웅', '復活の英雄'],
    desc: ['Your bias must be eliminated first, return in Special Comeback, then debut.', '최애가 먼저 탈락한 뒤 스페셜 컴백으로 돌아와 데뷔하세요.', '一度脱落した推しをスペシャルカムバックで復活させてデビューさせましょう。'],
  },
  song_king: {
    title: ['Song Monarch', '음원 제왕', '音源の覇者'],
    desc: ['Your team song wins #1 live voting and your bias tops its votes.', '팀 곡이 라이브 투표 1위를 차지하고 최애가 곡 내 최다 득표를 기록하세요.', 'チーム曲がライブ投票1位を獲得し、推しが個人最多得票を達成しましょう。'],
  },
  trio_bias: {
    title: ['Three Different Biases', '서로 다른 3명의 최애', '3人の異なる推し'],
    desc: ['Debut 3 different bias trainees.', '서로 다른 최애 연습생 3명을 데뷔시키세요.', '異なる推し練習生3人をデビューさせましょう。'],
  },
  three_regions: {
    title: ['All Three Regions', '3개 권역 정복', '3大地域制覇'],
    desc: ['Debut biases from K-Group, J-Group, and G-Group.', 'K-그룹, J-그룹, G-그룹에서 각각 최애를 데뷔시키세요.', 'K・J・G各グループからそれぞれ推しをデビューさせましょう。'],
  },
};

export function localizeChallenge<T extends { id: string; title: string; desc: string }>(c: T, lang = getLang()): T {
  if (lang === 'id') return c;
  const entry = CHALLENGE_EN_KO[c.id];
  if (!entry) return c;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...c,
    title: entry.title[idx] || entry.title[0],
    desc: entry.desc[idx] || entry.desc[0],
  };
}

// Photocards full-body cards localized
const FULLBODY_EN_KO: Record<string, { edition: [string, string, string]; uniformName: [string, string, string]; quote: [string, string, string] }> = {
  FB_GALA_02: {
    edition: ['Final Debut Gala XI · II', 'Final Debut Gala XI · II', 'Final Debut Gala XI · II'],
    uniformName: ['Pearl White & Plum Epaulettes Gala II', 'Pearl White & Plum Epaulettes Gala II', 'Pearl White & Plum Epaulettes Gala II'],
    quote: ['Gold-and-pearl coronation gown under the grand spotlights.', '황금빛 레이스와 진주빛 화이트 대관식 드레스, 눈부신 조명 아래에서.', '金のレースとパールホワイトの戴冠ドレス、華やかなスポットライトの下で。'],
  },
  FB_GALA_04: {
    edition: ['Final Debut Gala XI · IV', 'Final Debut Gala XI · IV', 'Final Debut Gala XI · IV'],
    uniformName: ['Pearl White & Plum Epaulettes Gala IV', 'Pearl White & Plum Epaulettes Gala IV', 'Pearl White & Plum Epaulettes Gala IV'],
    quote: ['The grand coronation night of The Final XI, captured in formal gala attire.', '더 파이널 XI의 대관식 밤, 격식 있는 갈라 의상으로 남긴 순간.', 'ザ・ファイナルXI戴冠の夜を、正装のガラ衣装で収めた一枚。'],
  },
  SP_PRACTICE_DUO_K03: {
    edition: ['Duo Practice · Mirror Harmony', 'Duo Practice · Mirror Harmony', 'Duo Practice · Mirror Harmony'],
    uniformName: ['Starlight Trainee Crop Hoodie · Practice Room', 'Starlight Trainee Crop Hoodie · Practice Room', 'Starlight Trainee Crop Hoodie · Practice Room'],
    quote: ['Duo choreography practice before the big mirror—matching every step until they move as one.', '큰 거울 앞에서 둘이 맞추는 안무 연습—모든 동작이 하나가 될 때까지.', '大きな鏡の前で二人で振り付け練習——一歩一歩が揃うまで。'],
  },
  SP_MIDNIGHT_PRACTICE_ALL: {
    edition: ['Late Night · Full Team Sweat', 'Late Night · Full Team Sweat', 'Late Night · Full Team Sweat'],
    uniformName: ['Midnight Practice Tracksuits · Spotlight Arena', 'Midnight Practice Tracksuits · Spotlight Arena', 'Midnight Practice Tracksuits · Spotlight Arena'],
    quote: ['Midnight in the practice room—nonstop hard work and the sweat of the road to debut.', '한밤중의 연습실—쉼 없는 노력과 데뷔를 향한 땀방울.', '真夜中の練習室——休みなく積み重ねる努力と、デビューへ向かう汗。'],
  },
  SP_EXECUTIVE_ACE_K01: {
    edition: ['Executive Ace Edition I', 'Executive Ace Edition I', 'Executive Ace Edition I'],
    uniformName: ['Deep Plum Velvet & Gold Embroidery Blazer', 'Deep Plum Velvet & Gold Embroidery Blazer', 'Deep Plum Velvet & Gold Embroidery Blazer'],
    quote: ['A special executive edition in plum velvet with lavish gold embroidery.', '플럼 벨벳과 화려한 금자수가 어우러진 특별 이그제큐티브 에디션.', 'プラムのベルベットと豪華な金の刺繍をまとった特別エグゼクティブエディション。'],
  },
  SP_DEBUT_STAGE_1: {
    edition: ['Debut Night · Crown Ignition', 'Debut Night · Crown Ignition', 'Debut Night · Crown Ignition'],
    uniformName: ['Crown Ignition Group Performance & Laser Lights', 'Crown Ignition Group Performance & Laser Lights', 'Crown Ignition Group Performance & Laser Lights'],
    quote: ['A spectacular Crown Ignition performance on debut night with grand staging and pyrotechnics.', '웅장한 무대와 불꽃 연출이 어우러진 데뷔의 밤 Crown Ignition 스페셜 무대.', '壮大なステージ演出と花火が彩るデビューの夜のCrown Ignition。'],
  },
  SP_DEBUT_STAGE_3: {
    edition: ['Debut Night · Moonlit Promise', 'Debut Night · Moonlit Promise', 'Debut Night · Moonlit Promise'],
    uniformName: ['Moonlit Promise Grand Arena & Fireworks', 'Moonlit Promise Grand Arena & Fireworks', 'Moonlit Promise Grand Arena & Fireworks'],
    quote: ['The grand peak of Moonlit Promise, with magnificent fireworks over the main concert arena.', '메인 콘서트 아레나에 장대한 불꽃이 터지는 Moonlit Promise의 절정.', 'メインアリーナに壮大な花火が上がるMoonlit Promiseのクライマックス。'],
  },
  FB_K01: {
    edition: ['Official K-Group Uniform', 'K-그룹 공식 교복', 'K-Group 公式制服'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group', '로열 네이비 & 실버 블레이저 · K-그룹', 'ロイヤルネイビー＆シルバーブレザー · K-Group'],
    quote: ['From K-Group practice halls to the global stage summit, every step proves hard work.', 'K-그룹 연습실에서 글로벌 무대 정상까지, 모든 걸음이 노력의 증거입니다.', 'K-Groupの練習室からグローバルステージの頂点まで、すべての歩みが努力の証です。'],
  },
  FB_J01: {
    edition: ['Official J-Group Uniform', 'J-그룹 공식 교복', 'J-Group 公式制服'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group', '버건디 & 로즈 파이핑 블레이저 · J-그룹', 'バーガンディ＆ローズパイピングブレザー · J-Group'],
    quote: ['Experience is never a reason to stop dreaming—let us shine together in National Producer : XI!', '경험은 꿈을 멈출 이유가 아닙니다—National Producer : XI에서 함께 빛나요!', '経験は夢を諦める理由にはならない—National Producer : XIで一緒に輝きましょう！'],
  },
  FB_G01: {
    edition: ['Official G-Group Uniform', 'G-그룹 공식 교복', 'G-Group 公式制服'],
    uniformName: ['Emerald Green & Gold Crest · G-Group', '에메랄드 그린 & 골드 크레스트 · G-그룹', 'エメラルドグリーン＆ゴールドクレスト · G-Group'],
    quote: ['Carrying the spirit of Nusantara and the world onto the XI debut stage!', '인도네시아와 전 세계의 열정을 XI 데뷔 무대 위로!', '世界とインドネシアの情熱を胸に、XIデビューのステージへ！'],
  },
  FB_PICKXI: {
    edition: ['Theme Song "PICK THE XI"', '테마송 "PICK THE XI"', 'テーマ曲「PICK THE XI」'],
    uniformName: ['Royal Violet & Champagne Gold Ribbon', '로열 바이올렛 & 샴페인 골드 리본', 'ロイヤルバイオレット＆シャンパンゴールドリボン'],
    quote: ['The theme song PICK THE XI unites 96 dreams into a single stage rhythm.', '테마송 PICK THE XI가 96개의 꿈을 하나의 무대 리듬으로 잇습니다.', 'テーマ曲PICK THE XIが96の夢をひとつのステージリズムで繋ぎます。'],
  },
  FB_DEBUT: {
    edition: ['Final Debut Gala XI', '파이널 데뷔 갈라 XI', 'ファイナルデビューガラ XI'],
    uniformName: ['Pearl White & Plum Epaulettes Gala', '펄 화이트 & 플럼 견장 갈라 수트', 'パールホワイト＆プラム肩章ガラスーツ'],
    quote: ['Eleven chosen stars, one new chapter at the coronation of The Final XI.', '선택받은 11명의 별, 파이널 XI 대관식의 새로운 역사.', '選ばれし11の星、ファイナルXI戴冠式が刻む新たな歴史。'],
  },
  FB_EXEC: {
    edition: ['Executive Ace Edition', '이그제큐티브 에이스 에디션', 'エグゼクティブ・エース・エディション'],
    uniformName: ['Deep Plum Velvet & Gold Filigree', '딥 플럼 벨벳 & 골드 필리그리', 'ディーププラムベルベット＆ゴールドフィリグリー'],
    quote: ['Exclusive collector’s edition of National Producer : XI with official gold embroidery.', '공식 골드 자수가 수놓아진 National Producer : XI 한정 컬렉터 에디션.', '公式ゴールド刺繍が施されたNational Producer : XI限定コレクターズエディション。'],
  },
  DN_CROWN_K03: {
    edition: ['Debut Night · Crown Ignition', '데뷔 나이트 · Crown Ignition', 'デビューナイト · Crown Ignition'],
    uniformName: ['Royal Purple Velvet & Gold Epaulettes · Main Dancer Stage', '로열 퍼플 벨벳 & 골드 견장 · 메인 댄서 무대', 'ロイヤルパープルベルベット＆ゴールド肩章 · メインダンサー舞台'],
    quote: ['Every beat on the Crown Ignition stage proves who truly deserves the crown.', 'Crown Ignition 무대 위의 모든 스텝이 왕관의 주인을 증명합니다.', 'Crown Ignitionのステージでの一歩一歩が、王冠にふさわしい存在を証明する。'],
  },
  DN_CROWN_J02: {
    edition: ['Debut Night · Crown Ignition', '데뷔 나이트 · Crown Ignition', 'デビューナイト · Crown Ignition'],
    uniformName: ['Plum & Black Leather Studded Stage · Ending Fairy', '플럼 & 블랙 레더 스터드 · 엔딩 요정 에디션', 'プラム＆ブラックレザー · エンディング妖精エディション'],
    quote: ['Golden spotlights and debut-night fireworks—an unforgettable ending fairy moment.', '황금빛 조명과 데뷔 밤의 불꽃놀이 속에서 완성된 잊지 못할 엔딩 요정.', '黄金のスポットライトとデビュー夜の花火が彩る、忘れられないエンディング妖精の瞬間。'],
  },
  DN_STAR_K04: {
    edition: ['Debut Night · Starlight Symphony', '데뷔 나이트 · Starlight Symphony', 'デビューナイト · Starlight Symphony'],
    uniformName: ['Pearl Chiffon & Silver Star Dress · High-Note Solo', '펄 쉬폰 & 실버 스타 드레스 · 고음 솔로 무대', 'パールシフォン＆シルバースタードレス · ハイノートソロ舞台'],
    quote: ['Stage nerves turned into my clearest voice beneath a sea of National Producer starlight.', '긴장마저 국민 프로듀서님들의 별빛 아래 가장 맑은 목소리로 피어났어요.', '緊張さえも国民プロデューサーの星の海の下で、一番澄んだ歌声へと変わりました。'],
  },
  DN_STAR_G02: {
    edition: ['Debut Night · Starlight Symphony', '데뷔 나이트 · Starlight Symphony', 'デビューナイト · Starlight Symphony'],
    uniformName: ['Celestial Ivory Satin & Pearl Chain · Spotlight Stage', '아이보리 새틴 & 진주 체인 · 스포트라이트 무대', 'アイボリーサテン＆パールチェーン · スポットライト舞台'],
    quote: ['From Bangkok to the Kenny TV finale—Starlight Symphony shines for all of us together.', '방콕에서 케니 TV 파이널까지—Starlight Symphony의 빛은 우리 모두의 것입니다.', 'バンコクからKenny TVファイナルへ—Starlight Symphonyの光は私たち全員のものです。'],
  },
  DN_MOON_J04: {
    edition: ['Debut Night · Moonlit Promise', '데뷔 나이트 · Moonlit Promise', 'デビューナイト · Moonlit Promise'],
    uniformName: ['Lilac & Champagne Gold Blazer · Crescent Center', '라일락 & 샴페인 골드 블레이저 · 초승달 센터', 'ライラック＆シャンパンゴールド · クレセントセンター'],
    quote: ['Under the Moonlit Promise crescent, I vow to repay every single 1-Pick vote.', '초승달이 뜬 Moonlit Promise 무대 위에서, 보내주신 1픽 응원에 꼭 보답하겠습니다.', 'Moonlit Promiseの三日月の下で、いただいた1pickの応援に必ず応えると誓います。'],
  },
  DN_MOON_G09: {
    edition: ['Debut Night · Moonlit Promise', '데뷔 나이트 · Moonlit Promise', 'デビューナイト · Moonlit Promise'],
    uniformName: ['Lavender & Gold Satin Gala · Final Debut Waltz', '라벤더 & 골드 새틴 갈라 · 파이널 데뷔 왈츠', 'ラベンダー＆ゴールドサテンガラ · ファイナルワルツ'],
    quote: ['Golden confetti falling on Debut Night—thank you for walking with us all the way here!', '데뷔 밤에 쏟아진 황금빛 꽃가루—여기까지 함께 걸어와 주셔서 감사합니다!', 'デビューの夜に舞う黄金の紙吹雪—ここまで一緒に歩んでくれてありがとう！'],
  },
  GRP_K: {
    edition: ['Official Group Photo · K-Group (Unit I)', '공식 단체 포토 · K-그룹 (유닛 I)', '公式グループフォト · K-Group (I)'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group Lineup I', '로열 네이비 & 실버 블레이저 · K-그룹 I', 'ロイヤルネイビー＆シルバー · K-Group I'],
    quote: ['Precision choreography, powerhouse vocals, and K-Group pride united in our opening group frame.', '완벽한 칼군무와 탄탄한 보컬, K-그룹의 시작을 담은 첫 번째 공식 단체 포토.', '精密なダンスと力強い歌声、K-Groupの幕開けを収めた第1公式集合フォト。'],
  },
  GRP_K2: {
    edition: ['Official Group Photo · K-Group (Unit II)', '공식 단체 포토 · K-그룹 (유닛 II)', '公式グループフォト · K-Group (II)'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group Lineup II', '로열 네이비 & 실버 블레이저 · K-그룹 II', 'ロイヤルネイビー＆シルバー · K-Group II'],
    quote: ['Ten vibrant K-Group Unit II trainees radiating sharp teamwork and idol charisma.', '상큼한 매력과 완벽한 호흡으로 빛나는 K-그룹 유닛 II 10인의 단체 포토.', '爽やかな魅力とチームワークが輝くK-Group ユニットII 公式集合フォト。'],
  },
  GRP_K3: {
    edition: ['Official Group Photo · K-Group (Unit III)', '공식 단체 포토 · K-그룹 (유닛 III)', '公式グループフォト · K-Group (III)'],
    uniformName: ['Royal Navy & Silver Blazer · K-Group Lineup III', '로열 네이비 & 실버 블레이저 · K-그룹 III', 'ロイヤルネイビー＆シルバー · K-Group III'],
    quote: ['Completing all 32 K-Group members—twelve determined rising stars ready to claim the stage!', '32명의 K-그룹을 완성하는 마지막 퍼즐—무대를 빛낼 12인의 뜨거운 열정!', '32名のK-Group全員を揃える第3弾—ステージを席巻する12名の決意！'],
  },
  GRP_J: {
    edition: ['Official Group Photo · J-Group (Unit I)', '공식 단체 포토 · J-그룹 (유닛 I)', '公式グループフォト · J-Group (I)'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group Lineup I', '버건디 & 로즈 파이핑 · J-그룹 I', 'バーガンディ＆ローズ · J-Group I'],
    quote: ['Radiant idol charm and vibrant team spirit from J-Group Unit I greeting National Producers.', '빛나는 아이돌 매력과 팀워크로 국민 프로듀서에게 인사하는 J-그룹 유닛 I.', '輝くアイドルらしさと団結力で挨拶するJ-Group ユニットI 公式集合フォト。'],
  },
  GRP_J2: {
    edition: ['Official Group Photo · J-Group (Unit II)', '공식 단체 포토 · J-그룹 (유닛 II)', '公式グループフォト · J-Group (II)'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group Lineup II', '버건디 & 로즈 파이핑 · J-그룹 II', 'バーガンディ＆ローズ · J-Group II'],
    quote: ['Ten bright J-Group Unit II trainees ready to capture every spotlight on the global stage.', '글로벌 무대의 스포트라이트를 향해 나아가는 J-그룹 유닛 II 10인의 단체 포토.', 'グローバルステージの輝きを目指すJ-Group ユニットII 10名の公式集合フォト。'],
  },
  GRP_J3: {
    edition: ['Official Group Photo · J-Group (Unit III)', '공식 단체 포토 · J-그룹 (유닛 III)', '公式グループフォト · J-Group (III)'],
    uniformName: ['Burgundy & Rose Piping Blazer · J-Group Lineup III', '버건디 & 로즈 파이핑 · J-그룹 III', 'バーガンディ＆ローズ · J-Group III'],
    quote: ['Completing all 32 J-Group members—warm solidarity and unshakable debut ambition!', '32명의 J-그룹을 완성하는 세 번째 단체 포토—데뷔를 향한 흔들리지 않는 열망!', '32名のJ-Group全員が揃う第3弾—揺るがないデビューへの情熱と絆！'],
  },
  GRP_G: {
    edition: ['Official Group Photo · G-Group (Unit I)', '공식 단체 포토 · G-그룹 (유닛 I)', '公式グループフォト · G-Group (I)'],
    uniformName: ['Emerald Green & Gold Crest · G-Group Lineup I', '에메랄드 그린 & 골드 · G-그룹 I', 'エメラルドグリーン＆ゴールド · G-Group I'],
    quote: ['Global talents from across nations shining together in our opening G-Group portrait.', '전 세계에서 모인 글로벌 인재들이 함께 빛나는 G-그룹 첫 번째 단체 포토.', '世界各国から集まったグローバルな才能が輝くG-Group 第1公式集合フォト。'],
  },
  GRP_G2: {
    edition: ['Official Group Photo · G-Group (Unit II)', '공식 단체 포토 · G-그룹 (유닛 II)', '公式グループフォト · G-Group (II)'],
    uniformName: ['Emerald Green & Gold Crest · G-Group Lineup II', '에메랄드 그린 & 골드 · G-그룹 II', 'エメラルドグリーン＆ゴールド · G-Group II'],
    quote: ['Talents across Southeast Asia, East Asia, and Europe united in G-Group All Members II.', '동남아·동아시아·유럽의 인재들이 어우러진 G-그룹 올 멤버 II 공식 포토.', '東南アジア・東アジア・欧州の才能がひとつに集うG-Group II 公式集合フォト。'],
  },
  GRP_G3: {
    edition: ['Official Group Photo · G-Group (Unit III)', '공식 단체 포토 · G-그룹 (유닛 III)', '公式グループフォト · G-Group (III)'],
    uniformName: ['Emerald Green & Gold Crest · G-Group Lineup III', '에메랄드 그린 & 골드 · G-그룹 III', 'エメラルドグリーン＆ゴールド · G-Group III'],
    quote: ['Completing all 32 G-Group members—five continents united under one debut dream!', '32명의 G-그룹 전원을 완성하는 세 번째 단체 포토—하나의 꿈으로 모인 글로벌 스타들!', '32名のG-Group全員が揃う第3弾—ひとつの夢で結ばれたグローバルの星たち！'],
  },
  GRP_K_ALL32: {
    edition: ['Official Group Photo · All 32 K-Group Trainees', '공식 단체 포토 · K-그룹 32인 전원', '公式グループフォト · K-Group 全32名'],
    uniformName: ['Royal Navy & White Piping · All 32 K-Group Trainees', '로열 네이비 & 화이트 파이핑 · K-그룹 32인', 'ロイヤルネイビー · K-Group 全32名'],
    quote: ['All 32 K-Group trainees united in the official National Producer : XI pyramid frame.', 'National Producer : XI 공식 피라미드 프레임 속에 함께 선 32명의 K-그룹 연습생 전원.', 'National Producer : XIの公式ピラミッドに集結したK-Group練習生32名全員。'],
  },
  GRP_J_ALL32: {
    edition: ['Official Group Photo · All 32 J-Group Trainees', '공식 단체 포토 · J-그룹 32인 전원', '公式グループフォト · J-Group 全32名'],
    uniformName: ['Burgundy & Gold Crest · All 32 J-Group Trainees', '버건디 & 골드 크레스트 · J-그룹 32인', 'バーガンディ＆ゴールド · J-Group 全32名'],
    quote: ['All 32 J-Group trainees shining together in signature maroon uniforms.', '아이코닉한 버건디 교복을 입고 하나로 뭉친 32명의 J-그룹 연습생 전원.', '象徴的なマルーン制服に身を包み、ひとつになったJ-Group練習生32名全員。'],
  },
  GRP_G_ALL32: {
    edition: ['Official Group Photo · All 32 G-Group Trainees', '공식 단체 포토 · G-그룹 32인 전원', '公式グループフォト · G-Group 全32名'],
    uniformName: ['Emerald Green & Gold Crest · All 32 G-Group Trainees', '에메랄드 그린 & 골드 · G-그룹 32인', 'エメラルドグリーン＆ゴールド · G-Group 全32名'],
    quote: ['All 32 G-Group trainees from around the world ready to shine on the global stage.', '전 세계 각국에서 모여 글로벌 무대를 빛낼 32명의 G-그룹 연습생 전원.', '世界各地から集い、グローバルステージで輝くG-Group練習生32名全員。'],
  },
  GRP_ALL_96: {
    edition: ['Grand Stage Photo · All 96 Trainees of XI', '그랜드 단체 포토 · 전체 96인 연습생', 'グランド集合フォト · 全96名の練習生'],
    uniformName: ['Grand Stage Pyramid · K, J & G-Group (96 Trainees)', '그랜드 스테이지 피라미드 · K·J·G 96인', 'グランドステージピラミッド · 96名全員'],
    quote: ['96 dreams from Korea, Japan, and across the globe standing together on one grand stage!', '한국·일본·글로벌 96명의 꿈이 하나의 거대한 무대 위에서 만났습니다!', '韓国・日本・世界から集まった96の夢が、ひとつの壮大なステージに立つ瞬間！'],
  },
  SP_BACKSTAGE_K05: {
    edition: ['Backstage · Waiting Room', '백스테이지 · 대기실', 'バックステージ · 控室'],
    uniformName: ['K-Group Navy Blazer · Backstage Cue Card', 'K-그룹 네이비 블레이저 · 큐카드 에디션', 'K-Group ネイビー · キューカード'],
    quote: ['Behind the stage curtain—one cue card and calm focus moments before showtime.', '무대 커튼 뒤, 본 무대 직전의 큐카드와 흔들림 없는 눈빛.', '舞台袖で迎える緊張の一瞬、キューカードを手に集中を高める時間。'],
  },
  SP_RECORDING_J03: {
    edition: ['Studio · Midnight Recording', '스튜디오 · 심야 녹음실', 'スタジオ · 深夜レコーディング'],
    uniformName: ['J-Group Burgundy Blazer · Vocal Booth', 'J-그룹 버건디 블레이저 · 보컬 부스', 'J-Group バーガンディ · ボーカルブース'],
    quote: ['Condenser mic and late-night vocal sessions polishing every harmony to perfection.', '완벽한 화음을 위해 콘덴서 마이크 앞에 선 깊은 밤의 녹음실.', '完璧なハーモニーを求め、深夜まで続いたレコーディングの一コマ。'],
  },
  SP_PRESS_G06: {
    edition: ['Kenny TV · Press Spotlight', '케니 TV · 프레스 스포트라이트', 'Kenny TV · プレススポットライト'],
    uniformName: ['G-Group Emerald Blazer · Gala Press', 'G-그룹 에메랄드 블레이저 · 기자회견', 'G-Group エメラルド · 記者会見'],
    quote: ['Greeting global press with a radiant smile on the purple carpet of Kenny TV!', '케니 TV 퍼플 카펫 위에서 환한 미소로 전 세계 취재진을 맞이하는 순간!', 'Kenny TVのパープルカーペットで世界中の報道陣に笑顔を届ける瞬間！'],
  },
  SP_PRACTICE_K09: {
    edition: ['Behind The Scenes · Practice Room', '비하인드 · 연습실 거울 셀카', 'ビハインド · 練習室ショット'],
    uniformName: ['Royal Violet Tracksuit · Studio Mirror', '로열 바이올렛 트레이닝복 · 연습실', 'ロイヤルバイオレット · 練習着'],
    quote: ['Hours of choreography rehearsal feel bright when powered by maknae sunshine energy!', '몇 시간씩 이어진 안무 연습도 막내의 해피 에너지와 함께라면 즐거워요!', '長時間のダンス練習も、マンネの明るい笑顔があればいつでも楽しい時間に！'],
  },
  SP_CONCEPT_G04: {
    edition: ['Unit Concept · Swan Velvet', '유닛 콘셉트 · 스완 벨벳', 'ユニットコンセプト · スワンベルベット'],
    uniformName: ['Pearl Silk & Crystal Costume · Concept Stage', '펄 실크 & 크리스탈 · 콘셉트 무대', 'パールシルク＆クリスタル · コンセプト'],
    quote: ['Classical ballet grace fused with K-Pop brilliance under silver stage spotlights.', '은빛 조명 아래 클래식 발레의 우아함과 K-POP 무대의 화려함이 만나는 순간.', '銀色のスポットライトの下、クラシックバレエの優雅さとK-POPの輝きが融合。'],
  },
  SP_ENCORE_J02: {
    edition: ['Final Encore · 1st Debut Trophy', '파이널 앙코르 · 첫 데뷔 트로피', 'ファイナルアンコール · 初デビュー杯'],
    uniformName: ['Ivory & Gold Epaulettes Gala · Winner Encore', '아이보리 & 골드 갈라 · 우승 앙코르', 'アイボリー＆ゴールド · 優勝アンコール'],
    quote: ['Holding the debut trophy beneath a shower of golden confetti—our greatest gift to fans!', '황금빛 꽃가루 속에서 들어 올린 첫 데뷔 트로피—팬 여러분께 바치는 최고의 선물!', '黄金の紙吹雪の中で掲げた初デビュートロフィー、ファンへの最高の贈り物！'],
  },
  SP_CAFE_G11: {
    edition: ['Fan Cafe · Latte Break', '팬카페 · 라떼 브레이크', 'ファンカフェ · ラテブレイク'],
    uniformName: ['Cream Knit & Emerald Collar · Seoul Cafe', '크림 니트 & 에메랄드 카라 · 서울 카페', 'クリームニット＆エメラルド · カフェ'],
    quote: ['Taking a warm latte break before heading back to greet all our supporters!', '팬 여러분을 다시 만나기 전, 달콤한 라떼 한 잔의 여유로운 휴식 시간!', 'ファンに会いに行く前の、甘いラテと過ごすほっと一息のカフェタイム！'],
  },
  SP_ACOUSTIC_K07: {
    edition: ['Acoustic Lounge · Ballad Night', '어쿠스틱 라운지 · 발라드 나이트', 'アコースティック · バラードナイト'],
    uniformName: ['K-Group Navy Velvet Blazer · Guitar Session', 'K-그룹 네이비 벨벳 · 기타 세션', 'K-Group ネイビー · ギターセッション'],
    quote: ['Gentle acoustic guitar chords in a warm lounge—preparing my heartfelt ballad stage.', '따스한 어쿠스틱 기타 선율과 함께 진심을 담아 준비하는 발라드 무대.', '温かなアコースティックギターの音色とともに、心を込めて準備するバラードステージ。'],
  },
  SP_VARIETY_J05: {
    edition: ['Variety Special · Studio Laughs', '예능 스페셜 · 스튜디오의 웃음', 'バラエティSP · スタジオ笑顔'],
    uniformName: ['J-Group Burgundy Blazer · TV Broadcast', 'J-그룹 버건디 블레이저 · 방송 녹화', 'J-Group バーガンディ · 番組収録'],
    quote: ['Non-stop laughter on the Kenny TV variety set—sending bright energy to National Producers!', '케니 TV 예능 촬영장의 유쾌한 웃음—국민 프로듀서님들께 해피 에너지 전송!', 'Kenny TVバラエティ収録の明るい笑顔、国民プロデューサーにハッピーをお届け！'],
  },
  SP_DANCE_G08: {
    edition: ['Dance Break · Arena Hype', '댄스 브레이크 · 아레나 열기', 'ダンスブレイク · アリーナの熱狂'],
    uniformName: ['Emerald & Gold Stage Jacket · Live Concert', '에메랄드 & 골드 스테이지 · 라이브', 'エメラルド＆ゴールド · ライブ舞台'],
    quote: ['Heavy bass and roaring arena cheers ignite pure passion right at center stage!', '가슴을 울리는 비트와 함성이 무대 위 열정을 최고조로 끌어올립니다!', '重低音のビートと会場の歓声が、ステージ中央の情熱を最高潮へと引き上げる！'],
  },
  SP_CAMPUS_K14: {
    edition: ['Academy Spring · Sakura Courtyard', '아카데미의 봄 · 벚꽃 정원', 'アカデミーの春 · 桜の中庭'],
    uniformName: ['K-Group Navy & Silver Uniform · Golden Hour', 'K-그룹 네이비 & 실버 교복 · 골든 아워', 'K-Group ネイビー＆シルバー · 春の光'],
    quote: ['Springtime blossoms at the academy courtyard where all our biggest dreams began.', '우리의 가장 큰 꿈이 처음 싹트기 시작한 아카데미 벚꽃 정원의 봄날.', '私たちの大きな夢が芽生えたアカデミーの桜並木、始まりの春の記憶。'],
  },
  SP_FANCON_G12: {
    edition: ['Global Fancon · Lightstick Ocean', '글로벌 팬콘 · 응원봉의 바다', 'グローバルファンコン · ペンライトの海'],
    uniformName: ['Emerald Velvet & Gold Crest · Encore Wave', '에메랄드 벨벳 & 골드 · 앙코르 인사', 'エメラルドベルベット · アンコール'],
    quote: ['Looking out at a sea of purple and gold lightsticks from stage is a true miracle.', '무대 위에서 바라본 보라빛과 금빛 응원봉의 바다는 평생 잊지 못할 기적입니다.', 'ステージから見渡す紫と金色のペンライトの海は、一生忘れられない奇跡。'],
  },
};

export function localizeFullBodyCard<T extends { id: string; edition: string; uniformName: string; quote: string }>(card: T, lang = getLang()): T {
  if (lang === 'id') return card;
  const entry = FULLBODY_EN_KO[card.id];
  if (!entry) return card;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...card,
    edition: entry.edition[idx] || entry.edition[0],
    uniformName: entry.uniformName[idx] || entry.uniformName[0],
    quote: entry.quote[idx] || entry.quote[0],
  };
}

const REGION_UNIFORM_EN_KO: Record<RegionCode, [string, string, string]> = {
  K: ['K-Group Uniform · Indigo Violet & Silver', 'K-그룹 교복 · 인디고 바이올렛 & 실버', 'K-Group 制服 · インディゴバイオレット＆シルバー'],
  J: ['J-Group Uniform · Deep Maroon & Gold', 'J-그룹 교복 · 딥 마룬 & 골드', 'J-Group 制服 · ディープマルーン＆ゴールド'],
  G: ['G-Group Uniform · Emerald Green & Gold', 'G-그룹 교복 · 에메랄드 그린 & 골드', 'G-Group 制服 · エメラルドグリーン＆ゴールド'],
};

export function localizeRegionUniformName(region: RegionCode, fallback: string, lang = getLang()): string {
  if (lang === 'id') return fallback;
  const trio = REGION_UNIFORM_EN_KO[region];
  if (!trio) return fallback;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return trio[idx] || trio[0];
}

// Free Play Tracks localized
const FREEPLAY_EN_KO: Record<string, { title: [string, string, string]; subtitle: [string, string, string] }> = {
  audisi: {
    title: ['Initial Audition · Debut Stage', '1차 오디션 · 데뷔 스테이지', '1次オーディション · デビューステージ'],
    subtitle: ['Episode 1 · Opening Rhythm', '1화 · 오프닝 리듬', '第1話 · オープニングリズム'],
  },
  themesong: {
    title: ['Theme Song: PICK THE XI', '테마송: PICK THE XI', 'テーマ曲: PICK THE XI'],
    subtitle: ['Episode 2 · 1-Minute Stage', '2화 · 1분 테마송 무대', '第2話 · 1分テーマ曲ステージ'],
  },
  battle: {
    title: ['Group Battle Stage', '그룹 배틀 스테이지', 'グループバトルステージ'],
    subtitle: ['Episode 3 · Team Duel', '3화 · 팀 대결', '第3話 · チーム対決'],
  },
  position: {
    title: ['Position Evaluation', '포지션 평가', 'ポジション評価'],
    subtitle: ['Episode 4 · Vocal, Dance & Rap Test', '4화 · 보컬·댄스·랩 대결', '第4話 · ボーカル・ダンス・ラップ対決'],
  },
  concept: {
    title: ['Concept Evaluation', '콘셉트 평가', 'コンセプト評価'],
    subtitle: ['Episode 5 · Original Concept Track', '5화 · 오리지널 콘셉트 곡', '第5話 · オリジナルコンセプト楽曲'],
  },
  final: {
    title: ['XI: Crown Ignition', 'XI: Crown Ignition', 'XI: Crown Ignition'],
    subtitle: ['Episode 7 · Final Debut Night', '7화 · 파이널 데뷔 나이트', '第7話 · ファイナルデビューナイト'],
  },
  bonus: {
    title: ['Crown Ignition (Bonus Stage)', 'Crown Ignition (보너스 무대)', 'Crown Ignition (ボーナスステージ)'],
    subtitle: ['Special Mission & Encore', '스페셜 미션 & 앙코르', 'スペシャルミッション＆アンコール'],
  },
  rhythm: {
    title: ['Special Stage XI', '스페셜 스테이지 XI', 'スペシャルステージ XI'],
    subtitle: ['Bonus Track · Fast 142 BPM Beat', '보너스 트랙 · 142 BPM 고속 비트', 'ボーナストラック · 142 BPM 高速ビート'],
  },
};

export function localizeFreePlayTrack<T extends { id: string; title: string; subtitle: string }>(t: T, lang = getLang()): T {
  if (lang === 'id') return t;
  const entry = FREEPLAY_EN_KO[t.id];
  if (!entry) return t;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...t,
    title: entry.title[idx] || entry.title[0],
    subtitle: entry.subtitle[idx] || entry.subtitle[0],
  };
}

// Campus Buildings localized
const BUILDING_EN_KO: Record<string, { label: [string, string, string]; tag: [string, string, string] }> = {
  AGENCY: { label: ['Bias Agency', '소속사 (최애 선택)', '所属事務所 (推し選択)'], tag: ['1-Pick', '1-Pick', 'ワンピック'] },
  PRACTICE: { label: ['Practice Studio', '연습실', '練習スタジオ'], tag: ['Team & Song', '팀 & 선곡', 'チーム＆選曲'] },
  DORM: { label: ['Dorm 96', '96 합숙소', '96宿舎'], tag: ['Gallery', '갤러리', 'ギャラリー'] },
  STAGE: { label: ['Live Stage', '라이브 무대', 'ライブステージ'], tag: ['Evaluation', '평가 무대', '評価ステージ'] },
  PODIUM: { label: ['XI Ranking', 'XI 순위 발표', 'XI 順位発表'], tag: ['Top XI', 'Top XI', 'Top XI'] },
};

export function localizeCampusBuilding<T extends { id: string; label: string; tag?: string }>(b: T, lang = getLang()): T {
  if (lang === 'id') return b;
  const entry = BUILDING_EN_KO[b.id];
  if (!entry) return b;
  const idx = lang === 'en' ? 0 : lang === 'ko' ? 1 : 2;
  return {
    ...b,
    label: entry.label[idx] || entry.label[0],
    tag: b.tag ? (entry.tag[idx] || entry.tag[0]) : undefined,
  };
}

// Common trainee lastEvent badges localized
export function localizeLastEvent(ev: string, lang: Lang = getLang()): string {
  if (!ev || lang === 'id') return ev;
  const rules: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
    [/^CENTER PICK THE XI \(\+1\.000\)$/, () => (lang === 'en' ? 'PICK THE XI CENTER (+1,000)' : lang === 'ko' ? 'PICK THE XI 센터 (+1,000)' : 'PICK THE XI センター (+1,000)')],
    [/^FINALIS CENTER \(\+500\)$/, () => (lang === 'en' ? 'CENTER FINALIST (+500)' : lang === 'ko' ? '센터 후보 (+500)' : 'センター候補 (+500)')],
    [/^MINIM SCREEN TIME$/, () => (lang === 'en' ? 'LOW SCREEN TIME' : lang === 'ko' ? '분량 실종' : '分量不足')],
    [/^SALAH PART LIVE$/, () => (lang === 'en' ? 'LIVE PART MISTAKE' : lang === 'ko' ? '라이브 파트 실수' : 'ライブパートミス')],
    [/^FANCAM VIRAL$/, () => (lang === 'en' ? 'VIRAL FANCAM' : lang === 'ko' ? '직캠 바이럴' : 'バズったチッケム')],
    [/^ENDING FAIRY VIRAL$/, () => (lang === 'en' ? 'VIRAL ENDING FAIRY' : lang === 'ko' ? '엔딩 요정 바이럴' : 'エンディング妖精バズ')],
    [/^VOICE CRACK$/, () => (lang === 'en' ? 'VOICE CRACK' : lang === 'ko' ? '음 이탈' : '音離脱')],
    [/^PROFESIONAL LIVE$/, () => (lang === 'en' ? 'PRO LIVE SAVE' : lang === 'ko' ? '프로페셔널 라이브' : '完璧なライブ')],
    [/^ANGEL EDIT$/, () => (lang === 'en' ? 'ANGEL EDIT' : lang === 'ko' ? '천사 편집' : 'エンジェル編集')],
    [/^KONFLIK PART$/, () => (lang === 'en' ? 'PART CONFLICT' : lang === 'ko' ? '파트 갈등' : 'パート衝突')],
    [/^SALAH BLOCKING$/, () => (lang === 'en' ? 'BLOCKING SLIP' : lang === 'ko' ? '동선 실수' : '動線ミス')],
    [/^KEJUTAN PANGGUNG$/, () => (lang === 'en' ? 'STAGE SURPRISE' : lang === 'ko' ? '무대 깜짝 애드리브' : 'ステージサプライズ')],
    [/^TEGURAN MENTOR$/, () => (lang === 'en' ? 'MENTOR WARNING' : lang === 'ko' ? '멘토 경고' : 'メンター警告')],
    [/^PLANET PASS SAVE$/, () => (lang === 'en' ? 'PLANET PASS SAVE' : lang === 'ko' ? '플래닛 패스 구제' : 'プラネットパス救済')],
    [/^ANGEL EDIT \(\+550\)$/, () => (lang === 'en' ? 'ANGEL EDIT (+550)' : lang === 'ko' ? '천사 편집 (+550)' : 'エンジェル編集 (+550)')],
    [/^EVIL EDIT VIRAL$/, () => (lang === 'en' ? 'VIRAL EVIL EDIT' : lang === 'ko' ? '악마의 편집 바이럴' : '悪魔の編集バズ')],
    [/^CONCEPT #1 \(\+50\.000\)$/, () => (lang === 'en' ? 'CONCEPT #1 (+50,000)' : lang === 'ko' ? '콘셉트 1위 (+50,000)' : 'コンセプト 1位 (+50,000)')],
    [/^TIM #1 \(\+20\.000\)$/, () => (lang === 'en' ? 'TEAM #1 (+20,000)' : lang === 'ko' ? '팀 1위 (+20,000)' : 'チーム 1位 (+20,000)')],
    [/^#1 GRUP (VOCAL|DANCE|RAP) \(\+5\.000\)$/, (m) => (lang === 'en' ? `#1 ${m[1]} GROUP (+5,000)` : lang === 'ko' ? `${m[1]} 그룹 1위 (+5,000)` : `${m[1]} グループ1位 (+5,000)`)],
    [/^JUARA #1 (VOCAL|DANCE|RAP) \(\+100\.000\)$/, (m) => (lang === 'en' ? `#1 OVERALL ${m[1]} (+100,000)` : lang === 'ko' ? `${m[1]} 전체 1위 (+100,000)` : `${m[1]} 総合1位 (+100,000)`)],
    [/LAGU PERINGKAT 1 \(\+20\.000\)/g, () => (lang === 'en' ? '#1 SONG (+20,000)' : lang === 'ko' ? '1위 곡 보너스 (+20,000)' : '1位楽曲ボーナス (+20,000)')],
    [/VOTE TERTINGGI LAGU \(\+5\.000\)/g, () => (lang === 'en' ? 'SONG TOP VOTE (+5,000)' : lang === 'ko' ? '곡 최다 득표 (+5,000)' : '楽曲最多得票 (+5,000)')],
  ];
  let out = ev;
  for (const [rx, rep] of rules) {
    if (rx.test(out)) {
      out = out.replace(rx, (...args) => rep(args as unknown as RegExpMatchArray));
    }
  }
  return out;
}

export function localizeRpsMove(move: 'gunting' | 'batu' | 'kertas', lang = getLang()): string {
  if (move === 'gunting') return tr('Gunting', 'Scissors', '가위', 'チョキ', lang);
  if (move === 'batu') return tr('Batu', 'Rock', '바위', 'グー', lang);
  return tr('Kertas', 'Paper', '보', 'パー', lang);
}


const DIFFICULTY_NAMES: Record<string, Quadruplet> = {
  NORMAL: ['Normal', 'Normal', '보통', 'ノーマル'],
  HARD: ['Sulit', 'Hard', '어려움', 'ハード'],
  NIGHTMARE: ['Neraka', 'Nightmare', '지옥', 'ナイトメア'],
};

/** Satu nama resmi per tingkat kesulitan di seluruh game (ID: Normal/Sulit/Neraka). */
export function localizeDifficulty(id: string | null | undefined, lang = getLang()): string {
  const key = (id ?? 'NORMAL').toUpperCase();
  const q = DIFFICULTY_NAMES[key];
  if (!q) return id ?? '';
  const idx = lang === 'id' ? 0 : lang === 'en' ? 1 : lang === 'ko' ? 2 : 3;
  return q[idx];
}
