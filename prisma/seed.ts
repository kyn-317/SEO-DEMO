import { prisma } from "../lib/prisma";
import { saveEmbedding } from "../services/embedding";

// Multilingual mapping for destinations, attractions, and events
const multilingualData: {
  destinations: Record<string, { ko: string; ja: string; en: string }>;
  attractions: Record<string, { ko: string; ja: string; en: string }>;
  events: Record<string, { ko: string; ja: string; en: string }>;
} = {
  destinations: {
    Seoul: {
      ko: "서울, 대한민국: 서울은 대한민국의 수도이자 최대 도시입니다. 전통 문화와 현대 기술이 조화를 이루는 활기찬 도시로, 역사적인 궁궐, 번화한 시장, 첨단 건축물이 특징입니다.",
      ja: "ソウル, 大韓民国: ソウルは大韓民国の首都であり最大の都市です。伝統文化と現代技術が調和した活気ある都市で、歴史的な宮殿、にぎやかな市場、最先端の建築が特徴です。",
      en: "Seoul, South Korea: Seoul is the capital and largest metropolis of South Korea. A vibrant city blending traditional culture with modern technology, featuring historic palaces, bustling markets, and cutting-edge architecture.",
    },
    Busan: {
      ko: "부산, 대한민국: 부산은 대한민국 제2의 도시이자 주요 항구 도시입니다. 아름다운 해변, 신선한 해산물, 부산국제영화제를 포함한 활기찬 문화 현장으로 유명합니다.",
      ja: "釜山, 大韓民国: 釜山は大韓民国第2の都市であり主要な港町です。美しいビーチ、新鮮な魚介類、釜山国際映画祭を含む活気ある文化シーンで有名です。",
      en: "Busan, South Korea: Busan is South Korea's second-largest city and a major port city. Known for its beautiful beaches, fresh seafood, and vibrant cultural scene including the Busan International Film Festival.",
    },
    Jeju: {
      ko: "제주, 대한민국: 제주도는 대한민국 남쪽 해안의 화산섬입니다. 한라산, 아름다운 해변, 독특한 화산 지형을 포함한 자연의 아름다움으로 유명합니다.",
      ja: "済州, 大韓民国: 済州島は大韓民国南海岸の火山島です。漢拏山、美しいビーチ、独特な火山地形を含む自然の美しさで有名です。",
      en: "Jeju, South Korea: Jeju Island is a volcanic island off the southern coast of South Korea. Known for its natural beauty, including Hallasan Mountain, beautiful beaches, and unique volcanic landscapes.",
    },
    Tokyo: {
      ko: "도쿄, 일본: 도쿄는 일본의 수도이자 세계에서 가장 인구가 많은 대도시권입니다. 네온으로 빛나는 고층 건물부터 역사적인 사원까지 초현대적과 전통이 공존하는 매력적인 도시입니다.",
      ja: "東京, 日本: 東京は日本の首都であり、世界で最も人口の多い大都市圏です。ネオンで輝く高層ビルから歴史的な寺院まで、超現代的と伝統が共存する魅力的な都市です。",
      en: "Tokyo, Japan: Tokyo is Japan's capital and the world's most populous metropolitan area. A fascinating mix of ultra-modern and traditional, from neon-lit skyscrapers to historic temples.",
    },
    Osaka: {
      ko: "오사카, 일본: 오사카는 일본 제3의 도시로, 현대 건축, 활기찬 밤문화, 맛있는 길거리 음식으로 유명합니다. 오사카성, 도톤보리, 유니버설 스튜디오 재팬으로 유명합니다.",
      ja: "大阪, 日本: 大阪は日本第3の都市で、現代建築、活気あるナイトライフ、美味しい屋台料理で有名です。大阪城、道頓堀、ユニバーサル・スタジオ・ジャパンで有名です。",
      en: "Osaka, Japan: Osaka is Japan's third-largest city, known for its modern architecture, vibrant nightlife, and delicious street food. Famous for Osaka Castle, Dotonbori district, and Universal Studios Japan.",
    },
    Fukuoka: {
      ko: "후쿠오카, 일본: 후쿠오카는 일본 규슈 섬 북쪽 해안의 활기찬 항구 도시입니다. 고대 사원, 아름다운 해변, 맛있는 라멘으로 유명합니다. 규슈의 관문으로 풍부한 역사와 문화를 가지고 있습니다.",
      ja: "福岡, 日本: 福岡は日本九州島の北岸にある活気ある港町です。古代寺院、美しいビーチ、美味しいラーメンで有名です。九州の玄関口として豊かな歴史と文化を持っています。",
      en: "Fukuoka, Japan: Fukuoka is a vibrant port city on the northern shore of Japan's Kyushu Island. Known for ancient temples, beautiful beaches, and delicious ramen. A gateway to Kyushu with rich history and culture.",
    },
    Hokkaido: {
      ko: "홋카이도, 일본: 홋카이도는 일본 최북단 섬으로, 아름다운 자연, 스키 리조트, 온천, 신선한 해산물로 유명합니다. 삿포로가 수도로, 눈축제와 맛있는 음식으로 유명합니다.",
      ja: "北海道, 日本: 北海道は日本最北端の島で、美しい自然、スキーリゾート、温泉、新鮮な魚介類で有名です。札幌が都道府県庁所在地で、雪まつりと美味しい食べ物で有名です。",
      en: "Hokkaido, Japan: Hokkaido is Japan's northernmost island, famous for its beautiful nature, ski resorts, hot springs, and fresh seafood. Sapporo is the capital, known for the Snow Festival and delicious food.",
    },
  },
  attractions: {
    "Gyeongbokgung Palace": {
      ko: "경복궁, 랜드마크: 조선 왕조 때 지어진 다섯 궁궐 중 가장 크고 아름다운 궁궐입니다. 전통 한국 건축과 국립고궁박물관이 특징입니다.",
      ja: "景福宮, ランドマーク: 朝鮮王朝時代に建てられた五大宮殿の中で最も大きく美しい宮殿です。伝統的な韓国建築と国立古宮博物館が特徴です。",
      en: "Gyeongbokgung Palace, landmark: The largest and most beautiful of the Five Grand Palaces built during the Joseon Dynasty. Features traditional Korean architecture and the National Palace Museum.",
    },
    "N Seoul Tower": {
      ko: "N서울타워, 랜드마크: 남산에 위치한 상징적인 통신 및 전망 타워입니다. 서울의 파노라마 전경을 제공하며 레스토랑과 전망대가 있습니다.",
      ja: "Nソウルタワー, ランドマーク: 南山に位置する象徴的な通信・展望タワーです。ソウルのパノラマ景色を提供し、レストランと展望台があります。",
      en: "N Seoul Tower, landmark: Iconic communication and observation tower located on Namsan Mountain. Offers panoramic views of Seoul and features restaurants and observatory decks.",
    },
    "Myeongdong": {
      ko: "명동, 쇼핑: 서울의 주요 쇼핑 지구로, 한국 화장품, 패션, 길거리 음식으로 유명합니다. 백화점, 부티크, 레스토랑이 있는 번화한 지역입니다.",
      ja: "明洞, ショッピング: ソウルの主要ショッピング地区で、韓国コスメ、ファッション、屋台料理で有名です。デパート、ブティック、レストランがあるにぎやかな地域です。",
      en: "Myeongdong, shopping: Seoul's premier shopping district, famous for Korean cosmetics, fashion, and street food. A bustling area with department stores, boutiques, and restaurants.",
    },
    "Bukchon Hanok Village": {
      ko: "북촌한옥마을, 랜드마크: 수백 채의 보존된 한옥(전통 한국 주택)이 있는 전통 한국 마을입니다. 한국의 건축 유산과 문화를 엿볼 수 있습니다.",
      ja: "北村韓屋村, ランドマーク: 数百軒の保存された韓屋（伝統的な韓国の家）がある伝統的な韓国の村です。韓国の建築遺産と文化を垣間見ることができます。",
      en: "Bukchon Hanok Village, landmark: Traditional Korean village with hundreds of preserved hanok (traditional Korean houses). Offers a glimpse into Korea's architectural heritage and culture.",
    },
    "Haeundae Beach": {
      ko: "해운대 해수욕장, 해변: 한국에서 가장 유명한 해변으로 아름다운 백사장과 맑은 물로 유명합니다. 다양한 수상 활동과 주변 레스토랑이 있는 인기 여름 휴양지입니다.",
      ja: "海雲台海水浴場, ビーチ: 韓国で最も有名なビーチで、美しい白砂と澄んだ水で有名です。様々なウォーターアクティビティと周辺レストランがある人気の夏のリゾート地です。",
      en: "Haeundae Beach, beach: Korea's most famous beach, known for its beautiful white sand and clear water. Popular summer destination with various water activities and nearby restaurants.",
    },
    "Gwangandaegyo Bridge": {
      ko: "광안대교, 랜드마크: 해운대와 수영을 연결하는 상징적인 다리입니다. 아름다운 야간 조명과 불꽃 축제로 유명합니다. 저녁 산책 인기 장소입니다.",
      ja: "広安大橋, ランドマーク: 海雲台と水営を結ぶ象徴的な橋です。美しい夜間照明と花火祭りで有名です。夕方の散歩の人気スポットです。",
      en: "Gwangandaegyo Bridge, landmark: Iconic bridge connecting Haeundae and Suyeong districts. Famous for its beautiful night illumination and fireworks festival. Popular spot for evening walks.",
    },
    "Jagalchi Market": {
      ko: "자갈치시장, 시장: 한국 최대의 수산물 시장으로 신선한 생선과 해산물을 제공합니다. 방문객은 해산물을 구매하고 근처 레스토랑에서 조리할 수 있습니다.",
      ja: "札嘎其市場, 市場: 韓国最大の水産物市場で、新鮮な魚と魚介類を提供しています。訪問者は魚介類を購入し、近くのレストランで調理してもらえます。",
      en: "Jagalchi Market, market: Korea's largest seafood market, offering fresh fish and seafood. Visitors can purchase seafood and have it prepared at nearby restaurants.",
    },
    "Gamcheon Culture Village": {
      ko: "감천문화마을, 랜드마크: '한국의 산토리니'로 알려진 다채로운 언덕 마을입니다. 생동감 넘치는 벽화, 예술 작품, 독특한 건축물이 특징입니다. 인기 인스타그램 명소입니다.",
      ja: "甘川文化村, ランドマーク: 「韓国のサントリーニ」として知られるカラフルな丘の村です。活気ある壁画、アート作品、独特な建築が特徴です。人気のインスタグラムスポットです。",
      en: "Gamcheon Culture Village, landmark: Colorful hillside village known as 'Korea's Santorini'. Features vibrant murals, art installations, and unique architecture. A popular Instagram spot.",
    },
    "Hallasan National Park": {
      ko: "한라산 국립공원, 랜드마크: 높이 1,950미터로 대한민국에서 가장 높은 산입니다. 아름다운 등산로, 화구 호수, 다양한 동식물이 있는 휴화산입니다.",
      ja: "漢拏山国立公園, ランドマーク: 標高1,950メートルで大韓民国で最も高い山です。美しいハイキングコース、火口湖、多様な動植物がある休火山です。",
      en: "Hallasan National Park, landmark: South Korea's highest mountain at 1,950 meters. A dormant volcano with beautiful hiking trails, crater lakes, and diverse flora and fauna.",
    },
    "Seongsan Ilchulbong": {
      ko: "성산일출봉, 랜드마크: 유네스코 세계문화유산으로, 장엄한 일출 전망으로 유명한 화산 응회암 원뿔입니다. '일출봉'으로도 알려져 있으며 제주도의 가장 상징적인 랜드마크 중 하나입니다.",
      ja: "城山日出峰, ランドマーク: ユネスコ世界文化遺産で、壮大な日の出の景色で有名な火山性凝灰岩の円錐です。「日出峰」としても知られ、済州島の最も象徴的なランドマークの一つです。",
      en: "Seongsan Ilchulbong, landmark: UNESCO World Heritage site, a volcanic tuff cone famous for spectacular sunrise views. Also known as 'Sunrise Peak', it's one of Jeju's most iconic landmarks.",
    },
    "Manjanggul Cave": {
      ko: "만장굴, 랜드마크: 길이 7.4km로 세계에서 가장 긴 용암 동굴 중 하나입니다. 인상적인 용암 형성물, 종유석, 독특한 지질 특징이 있습니다.",
      ja: "万丈窟, ランドマーク: 全長7.4キロメートルで、世界で最も長い溶岩洞窟の一つです。印象的な溶岩形成物、鍾乳石、独特な地質的特徴があります。",
      en: "Manjanggul Cave, landmark: One of the longest lava tubes in the world, stretching 7.4 km. Features impressive lava formations, stalactites, and unique geological features.",
    },
    "Jeju Loveland": {
      ko: "제주러브랜드, 공원: 140개 이상의 에로틱 조각품이 있는 독특한 야외 조각 공원입니다. 커플과 성인 방문객을 위한 인기 명소입니다.",
      ja: "済州ラブランド, 公園: 140以上のエロティックな彫刻がある独特な屋外彫刻公園です。カップルと大人の訪問者に人気の名所です。",
      en: "Jeju Loveland, park: Unique outdoor sculpture park featuring over 140 erotic sculptures. A popular attraction for couples and adult visitors seeking something different.",
    },
    "Tokyo Tower": {
      ko: "도쿄타워, 랜드マーク: 시바 공원 지구의 통신 및 전망 타워입니다. 에펠탑에서 영감을 받았으며 도쿄의 가장 잘 알려진 랜드마크 중 하나입니다.",
      ja: "東京タワー, ランドマーク: 芝公園地区の通信・展望タワーです。エッフェル塔からインスピレーションを受け、東京の最もよく知られたランドマークの一つです。",
      en: "Tokyo Tower, landmark: A communications and observation tower in the Shiba-koen district. Inspired by the Eiffel Tower, it's one of Tokyo's most recognizable landmarks.",
    },
    "Sensoji Temple": {
      ko: "센소지, 사원: 628년에 설립된 도쿄에서 가장 오래된 사원입니다. 아사쿠사에 있는 인기 불교 사원으로 사원으로 이어지는 활기찬 쇼핑 거리가 있습니다.",
      ja: "浅草寺, 寺院: 628年に創建された東京で最も古い寺院です。浅草にある人気の仏教寺院で、寺院へと続く活気ある商店街があります。",
      en: "Sensoji Temple, temple: Tokyo's oldest temple, founded in 628 AD. A popular Buddhist temple in Asakusa with a vibrant shopping street leading to the temple.",
    },
    "Shibuya Scramble Crossing": {
      ko: "시부야 스크램블 교차로, 랜드마크: 수천 명이 동시에 건너는 세계에서 가장 붐비는 보행자 교차로입니다. 도쿄의 에너지와 도시 생활의 상징적인 상징입니다.",
      ja: "渋谷スクランブル交差点, ランドマーク: 数千人が同時に渡る世界で最も混雑する歩行者交差点です。東京のエネルギーと都市生活の象徴的なシンボルです。",
      en: "Shibuya Scramble Crossing, landmark: The world's busiest pedestrian crossing, where thousands of people cross simultaneously. An iconic symbol of Tokyo's energy and urban life.",
    },
    "Tokyo Skytree": {
      ko: "도쿄스카이트리, 랜드마크: 높이 634미터로 일본에서 가장 높은 구조물입니다. 방송 타워이자 전망대로 도쿄와 그 너머의 파노라마 전경을 제공합니다.",
      ja: "東京スカイツリー, ランドマーク: 高さ634メートルで日本で最も高い構造物です。放送塔であり展望台で、東京とその先のパノラマ景色を提供します。",
      en: "Tokyo Skytree, landmark: Japan's tallest structure at 634 meters. A broadcasting tower and observation deck offering panoramic views of Tokyo and beyond.",
    },
    "Osaka Castle": {
      ko: "오사카성, 랜드마크: 1583년에 원래 건축된 일본의 가장 유명한 성 중 하나입니다. 박물관, 아름다운 정원, 역사 전시가 있는 재건된 본탑이 특징입니다.",
      ja: "大阪城, ランドマーク: 1583年に元々建てられた日本で最も有名な城の一つです。博物館、美しい庭園、歴史展示がある再建された本丸が特徴です。",
      en: "Osaka Castle, landmark: One of Japan's most famous castles, originally built in 1583. Features a museum, beautiful gardens, and reconstructed main tower with historical exhibits.",
    },
    "Dotonbori": {
      ko: "도톤보리, 랜드마크: 오사카의 가장 유명한 엔터테인먼트 지구로, 네온 사인, 거대한 기계식 표지판, 놀라운 길거리 음식으로 유명합니다. 오사카 밤문화의 중심입니다.",
      ja: "道頓堀, ランドマーク: 大阪で最も有名なエンターテインメント地区で、ネオンサイン、巨大な機械式看板、素晴らしい屋台料理で有名です。大阪のナイトライフの中心です。",
      en: "Dotonbori, landmark: Osaka's most famous entertainment district, known for its neon lights, giant mechanical signs, and incredible street food. The heart of Osaka's nightlife.",
    },
    "Universal Studios Japan": {
      ko: "유니버설 스튜디오 재팬, 테마파크: 영화와 TV 프로그램을 기반으로 한 어트랙션을 제공하는 인기 테마파크입니다. 해리 포터의 마법의 세계, 슈퍼 닌텐도 월드 등이 있습니다.",
      ja: "ユニバーサル・スタジオ・ジャパン, テーマパーク: 映画とテレビ番組を基にしたアトラクションを提供する人気のテーマパークです。ハリー・ポッターの魔法の世界、スーパー・ニンテンドー・ワールドなどがあります。",
      en: "Universal Studios Japan, theme_park: Popular theme park featuring attractions based on movies and TV shows, including The Wizarding World of Harry Potter, Super Nintendo World, and more.",
    },
    "Shinsekai": {
      ko: "신세카이, 랜드마크: 향수를 불러일으키는 분위기의 레트로 지역으로, 츠텐카쿠 타워, 전통 레스토랑, 올드 스쿨 엔터테인먼트 장소가 특징입니다.",
      ja: "新世界, ランドマーク: ノスタルジックな雰囲気のレトロな地区で、通天閣、伝統的なレストラン、オールドスクールのエンターテインメント場所が特徴です。",
      en: "Shinsekai, landmark: Retro neighborhood with a nostalgic atmosphere, featuring Tsutenkaku Tower, traditional restaurants, and old-school entertainment venues.",
    },
    "Fukuoka Tower": {
      ko: "후쿠오카타워, 랜드마크: 높이 234미터의 타워로 후쿠오카와 하카타 만의 파노라마 전경을 제공합니다. 아름다운 도시와 바다 전경을 자랑하는 전망대와 레스토랑이 특징입니다.",
      ja: "福岡タワー, ランドマーク: 高さ234メートルのタワーで、福岡と博多湾のパノラマ景色を提供します。美しい都市と海の景色を誇る展望台とレストランが特徴です。",
      en: "Fukuoka Tower, landmark: 234-meter tall tower offering panoramic views of Fukuoka and Hakata Bay. Features observation decks and restaurants with beautiful city and sea views.",
    },
    "Dazaifu Tenmangu": {
      ko: "다자이후 텐만구, 사원: 학문의 신에게 바치는 유명한 신토 신사입니다. 학업 성공을 기원하는 학생들의 인기 목적지로, 아름다운 매화나무로 둘러싸여 있습니다.",
      ja: "太宰府天満宮, 寺院: 学問の神に捧げられた有名な神社です。学業成功を祈願する学生の人気の目的地で、美しい梅の木に囲まれています。",
      en: "Dazaifu Tenmangu, temple: Famous Shinto shrine dedicated to the god of learning. A popular destination for students praying for academic success, surrounded by beautiful plum trees.",
    },
    "Momochi Seaside Park": {
      ko: "모모치 해변공원, 해변: 후쿠오카타워 근처의 아름다운 해변 공원으로 모래 해변, 산책로, 레크리에이션 시설이 있습니다. 피크닉과 수상 활동에 인기입니다.",
      ja: "百道浜海浜公園, ビーチ: 福岡タワー近くの美しいビーチ公園で、砂浜、散歩道、レクリエーション施設があります。ピクニックとウォーターアクティビティに人気です。",
      en: "Momochi Seaside Park, beach: Beautiful beach park near Fukuoka Tower with sandy beaches, walking paths, and recreational facilities. Popular for picnics and water activities.",
    },
    "Nakasu Yatai": {
      ko: "나카스 야타이, 랜드마크: 나카 강을 따라 있는 유명한 야타이(음식 노점) 지구입니다. 라멘, 야키토리, 현지 특산품을 포함한 정통 후쿠오카 길거리 음식을 경험할 수 있습니다.",
      ja: "中洲屋台, ランドマーク: 那珂川沿いにある有名な屋台（食べ物の屋台）地区です。ラーメン、焼き鳥、地元の特産品を含む正統な福岡の屋台料理を体験できます。",
      en: "Nakasu Yatai, landmark: Famous yatai (food stall) district along the Naka River. Experience authentic Fukuoka street food including ramen, yakitori, and local specialties.",
    },
    "Sapporo Clock Tower": {
      ko: "삿포로 시계탑, 랜드마크: 1878년에 건축된 역사적인 목조 건물이자 삿포로의 상징입니다. 홋카이도 초기 개발 시기의 서양식 건물 중 몇 안 남은 것 중 하나입니다.",
      ja: "札幌時計台, ランドマーク: 1878年に建てられた歴史的な木造建築物であり札幌の象徴です。北海道初期開発時代の西洋式建築物のうち数少ない残存物の一つです。",
      en: "Sapporo Clock Tower, landmark: Historic wooden building and symbol of Sapporo. Built in 1878, it's one of the few remaining Western-style buildings from Hokkaido's early development period.",
    },
    "Otaru Canal": {
      ko: "오타루 운하, 랜드마크: 상점, 카페, 레스토랑으로 변환된 보존된 석조 창고가 있는 그림 같은 운하 지역입니다. 특히 눈 등불이 있는 겨울에 아름답습니다.",
      ja: "小樽運河, ランドマーク: 店、カフェ、レストランに変換された保存された石造倉庫がある絵のような運河地区です。特に雪灯籠がある冬に美しいです。",
      en: "Otaru Canal, landmark: Picturesque canal area with preserved stone warehouses converted into shops, cafes, and restaurants. Beautiful especially during winter with snow lanterns.",
    },
    "Furano Lavender Fields": {
      ko: "후라노 라벤더 밭, 랜드마크: 여름(6월 말부터 8월 초)에 피는 유명한 라벤더 밭입니다. 주변 꽃밭과 농장이 있는 아름다운 보라색 풍경입니다.",
      ja: "富良野ラベンダー畑, ランドマーク: 夏（6月下旬から8月上旬）に咲く有名なラベンダー畑です。周囲の花畑と農場がある美しい紫色の風景です。",
      en: "Furano Lavender Fields, landmark: Famous lavender fields that bloom in summer (late June to early August). Beautiful purple landscapes with surrounding flower fields and farms.",
    },
    "Shiroi Koibito Park": {
      ko: "시로이 코이비토 파크, 테마파크: 시로이 코이비토 쿠키의 테마파크이자 공장입니다. 초콜릿 공장 투어, 아름다운 정원, 쿠키 만들기 체험이 특징입니다.",
      ja: "白い恋人パーク, テーマパーク: 白い恋人クッキーのテーマパークと工場です。チョコレート工場ツアー、美しい庭園、クッキー作り体験が特徴です。",
      en: "Shiroi Koibito Park, theme_park: Theme park and factory for Shiroi Koibito cookies. Features chocolate factory tours, beautiful gardens, and hands-on cookie-making experiences.",
    },
  },
  events: {
    "Seoul International Film Festival": {
      ko: "서울국제영화제, 축제: 전 세계의 영화를 상영하는 국제 영화제입니다. 상영, 레드 카펫 이벤트, 업계 네트워킹 기회가 특징입니다.",
      ja: "ソウル国際映画祭, フェスティバル: 世界中の映画を上映する国際映画祭です。上映、レッドカーペットイベント、業界ネットワーキング機会が特徴です。",
      en: "Seoul International Film Festival, festival: International film festival showcasing films from around the world. Features screenings, red carpet events, and industry networking opportunities.",
    },
    "Seoul Fashion Week": {
      ko: "서울패션위크, 축제: 한국 및 국제 디자이너를 선보이는 주요 패션 이벤트입니다. 런웨이 쇼, 전시회, 패션 업계 이벤트가 특징입니다.",
      ja: "ソウルファッションウィーク, フェスティバル: 韓国および国際デザイナーを紹介する主要なファッションイベントです。ランウェイショー、展示会、ファッション業界イベントが特徴です。",
      en: "Seoul Fashion Week, festival: Major fashion event showcasing Korean and international designers. Features runway shows, exhibitions, and fashion industry events.",
    },
    "Seoul Lantern Festival": {
      ko: "서울등축제, 축제: 청계천을 따라 펼쳐지는 아름다운 등축제로 전통 및 현대 등 디스플레이, 문화 공연, 음식 노점이 특징입니다.",
      ja: "ソウルランタンフェスティバル, フェスティバル: 清渓川に沿って展開される美しいランタンフェスティバルで、伝統的および現代的なランタンディスプレイ、文化公演、屋台が特徴です。",
      en: "Seoul Lantern Festival, festival: Beautiful lantern festival along Cheonggyecheon Stream featuring traditional and modern lantern displays, cultural performances, and food stalls.",
    },
    "Busan International Film Festival": {
      ko: "부산국제영화제, 축제: 아시아 최대의 영화제로 아시아 영화와 국제 영화를 선보입니다. 프리미어, 상영, 업계 이벤트가 특징입니다.",
      ja: "釜山国際映画祭, フェスティバル: アジア最大の映画祭で、アジア映画と国際映画を紹介します。プレミア、上映、業界イベントが特徴です。",
      en: "Busan International Film Festival, festival: Asia's largest film festival, showcasing Asian cinema and international films. Features premieres, screenings, and industry events.",
    },
    "Busan Fireworks Festival": {
      ko: "부산불꽃축제, 축제: 광안대교와 해운대 해변 위에서 펼쳐지는 화려한 불꽃놀이입니다. 음악, 공연, 음식 판매업체가 특징입니다.",
      ja: "釜山花火祭り, フェスティバル: 広安大橋と海雲台ビーチの上で展開される華麗な花火です。音楽、公演、屋台が特徴です。",
      en: "Busan Fireworks Festival, festival: Spectacular fireworks display over Gwangandaegyo Bridge and Haeundae Beach. Features music, performances, and food vendors.",
    },
    "Jeju Fire Festival": {
      ko: "제주들불축제, 축제: 제주의 농업 유산을 기리는 전통 축제입니다. 큰 모닥불, 문화 공연, 현지 음식이 특징입니다.",
      ja: "済州野火祭り, フェスティバル: 済州の農業遺産を称える伝統的な祭りです。大きな焚き火、文化公演、地元の食べ物が特徴です。",
      en: "Jeju Fire Festival, festival: Traditional festival celebrating Jeju's agricultural heritage. Features large bonfires, cultural performances, and local food.",
    },
    "Jeju International Tourism Marathon": {
      ko: "제주국제관광마라톤, 스포츠: 제주의 아름다운 풍경을 달리는 국제 마라톤 대회입니다. 풀 마라톤, 하프 마라톤, 10K 코스가 특징입니다.",
      ja: "済州国際観光マラソン, スポーツ: 済州の美しい風景を走る国際マラソン大会です。フルマラソン、ハーフマラソン、10キロコースが特徴です。",
      en: "Jeju International Tourism Marathon, sports: International marathon race through Jeju's beautiful landscapes. Features full marathon, half marathon, and 10K courses.",
    },
    "Tokyo Marathon": {
      ko: "도쿄마라톤, 스포츠: 세계 마라톤 메이저 중 하나로 전 세계의 러너를 끌어들입니다. 코스는 도쿄의 주요 랜드마크와 지역을 통과합니다.",
      ja: "東京マラソン, スポーツ: 世界マラソンメジャーの一つで、世界中のランナーを引き寄せます。コースは東京の主要なランドマークと地区を通ります。",
      en: "Tokyo Marathon, sports: One of the World Marathon Majors, attracting runners from around the world. Course passes through Tokyo's major landmarks and districts.",
    },
    "Pokemon Park Kanto Opening": {
      ko: "포켓몬파크 칸토 개장, 축제: 요미우리랜드에서 포켓몬 테마파크의 대대적인 개장입니다. 포켓몬 어트랙션, 쇼, 상품, 인터랙티브 체험이 특징입니다.",
      ja: "ポケモンパーク関東オープニング, フェスティバル: よみうりランドでのポケモンテーマパークの大々的なオープニングです。ポケモンアトラクション、ショー、グッズ、インタラクティブ体験が特徴です。",
      en: "Pokemon Park Kanto Opening, festival: Grand opening of Pokemon-themed park at Yomiuriland. Features Pokemon attractions, shows, merchandise, and interactive experiences.",
    },
    "Cherry Blossom Festival": {
      ko: "벚꽃축제, 축제: 사쿠라(벚꽃)를 축하하는 연례 봄 축제로 하나미 파티, 음식 노점, 전통 공연, 조명 야간 관람이 특징입니다.",
      ja: "桜祭り, フェスティバル: 桜（さくら）を祝う年次春祭りで、花見パーティー、屋台、伝統公演、ライトアップ夜間観賞が特徴です。",
      en: "Cherry Blossom Festival, festival: Annual spring festival celebrating sakura (cherry blossoms) with hanami parties, food stalls, traditional performances, and illuminated night viewing.",
    },
    "Osaka Cherry Blossom Festival": {
      ko: "오사카 벚꽃축제, 축제: 오사카성 공원 및 기타 장소에서 열리는 벚꽃을 축하하는 봄 축제입니다. 하나미 파티, 음식 판매업체, 문화 이벤트가 특징입니다.",
      ja: "大阪桜祭り, フェスティバル: 大阪城公園およびその他の場所で開催される桜を祝う春祭りです。花見パーティー、屋台、文化イベントが特徴です。",
      en: "Osaka Cherry Blossom Festival, festival: Spring festival celebrating cherry blossoms at Osaka Castle Park and other locations. Features hanami parties, food vendors, and cultural events.",
    },
    "Osaka Summer Festival": {
      ko: "오사카 여름축제, 축제: 불꽃놀이, 전통 춤, 음식 노점, 문화 공연이 있는 전통 여름 축제입니다. 오사카의 가장 큰 여름 이벤트 중 하나입니다.",
      ja: "大阪夏祭り, フェスティバル: 花火、伝統舞踊、屋台、文化公演がある伝統的な夏祭りです。大阪の最大の夏のイベントの一つです。",
      en: "Osaka Summer Festival, festival: Traditional summer festival featuring fireworks, traditional dances, food stalls, and cultural performances. One of Osaka's biggest summer events.",
    },
    "Hakata Gion Yamakasa": {
      ko: "하카타 기온 야마카사, 축제: 거리를 통해 운반되는 정교한 플로트(야마카사)가 특징인 700년 전통의 전통 여름 축제입니다. 후쿠오카의 가장 중요한 문화 이벤트 중 하나입니다.",
      ja: "博多祇園山笠, フェスティバル: 通りを通って運ばれる精巧な山車（山笠）が特徴の700年伝統の伝統的な夏祭りです。福岡の最も重要な文化イベントの一つです。",
      en: "Hakata Gion Yamakasa, festival: 700-year-old traditional summer festival featuring elaborate floats (yamakasa) carried through the streets. One of Fukuoka's most important cultural events.",
    },
    "Fukuoka Asia Culture Awards": {
      ko: "후쿠오카 아시아 컬처 어워드, 축제: 시상식, 공연, 전시회, 문화 교류 프로그램이 있는 아시아 문화를 축하하는 연례 이벤트입니다.",
      ja: "福岡アジア文化賞, フェスティバル: 授賞式、公演、展示会、文化交流プログラムがあるアジア文化を祝う年次イベントです。",
      en: "Fukuoka Asia Culture Awards, festival: Annual event celebrating Asian culture with awards, performances, exhibitions, and cultural exchange programs.",
    },
    "Sapporo Snow Festival": {
      ko: "삿포로 눈축제, 축제: 대규모 눈 및 얼음 조각 전시, 얼음 슬라이드, 음식 노점, 겨울 활동이 있는 세계적으로 유명한 겨울 축제입니다. 일본의 가장 큰 겨울 이벤트 중 하나입니다.",
      ja: "さっぽろ雪まつり, フェスティバル: 大規模な雪と氷の彫刻展示、氷の滑り台、屋台、冬のアクティビティがある世界的に有名な冬祭りです。日本最大の冬のイベントの一つです。",
      en: "Sapporo Snow Festival, festival: World-famous winter festival featuring massive snow and ice sculptures, ice slides, food stalls, and winter activities. One of Japan's largest winter events.",
    },
    "Furano Lavender Festival": {
      ko: "후라노 라벤더 축제, 축제: 라벤더 개화 시기를 축하하는 여름 축제입니다. 만개한 라벤더 밭, 현지 제품, 음식 노점, 문화 공연이 특징입니다.",
      ja: "富良野ラベンダー祭り, フェスティバル: ラベンダー開花シーズンを祝う夏祭りです。満開のラベンダー畑、地元製品、屋台、文化公演が特徴です。",
      en: "Furano Lavender Festival, festival: Summer festival celebrating lavender bloom season. Features lavender fields in full bloom, local products, food stalls, and cultural performances.",
    },
  },
};

// Helper function to get multilingual descriptions
function getMultilingualDescriptions(
  type: "destination" | "attraction" | "event",
  name: string,
  defaultDescription: string
): { en: string; kr: string; jp: string } {
  let data: { ko: string; ja: string; en: string } | undefined;
  
  if (type === "destination") {
    data = multilingualData.destinations[name];
  } else if (type === "attraction") {
    data = multilingualData.attractions[name];
  } else if (type === "event") {
    data = multilingualData.events[name];
  }
  
  if (data) {
    // Extract description from multilingual data (remove name and category prefix)
    const extractDescription = (text: string) => {
      // Remove name and category prefix if present
      const parts = text.split(":");
      return parts.length > 1 ? parts.slice(1).join(":").trim() : text.trim();
    };
    
    return {
      en: extractDescription(data.en),
      kr: extractDescription(data.ko),
      jp: extractDescription(data.ja),
    };
  }
  
  // Fallback to default description for all languages
  return {
    en: defaultDescription,
    kr: defaultDescription,
    jp: defaultDescription,
  };
}

// Helper function to create multilingual embedding text
function createMultilingualText(
  type: "destination" | "attraction" | "event",
  name: string,
  description: string,
  category?: string
): string {
  let multilingual = "";
  
  if (type === "destination") {
    const data = multilingualData.destinations[name];
    if (data) {
      multilingual = `${data.ko} ${data.ja} ${data.en}`;
    } else {
      multilingual = `${name}: ${description}`;
    }
  } else if (type === "attraction") {
    const data = multilingualData.attractions[name];
    if (data) {
      multilingual = `${data.ko} ${data.ja} ${data.en}`;
      if (category) {
        multilingual += ` Category: ${category}`;
      }
    } else {
      multilingual = `${name}: ${description}${category ? ` Category: ${category}` : ""}`;
    }
  } else if (type === "event") {
    const data = multilingualData.events[name];
    if (data) {
      multilingual = `${data.ko} ${data.ja} ${data.en}`;
      if (category) {
        multilingual += ` Category: ${category}`;
      }
    } else {
      multilingual = `${name}: ${description}${category ? ` Category: ${category}` : ""}`;
    }
  }
  
  return multilingual;
}

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.embedding.deleteMany();
  await prisma.transportation.deleteMany();
  await prisma.event.deleteMany();
  await prisma.attraction.deleteMany();
  await prisma.destination.deleteMany();

  // Create destinations
  const seoulDesc = getMultilingualDescriptions(
    "destination",
    "Seoul",
    "Seoul is the capital and largest metropolis of South Korea. A vibrant city blending traditional culture with modern technology, featuring historic palaces, bustling markets, and cutting-edge architecture."
  );
  const seoul = await prisma.destination.create({
    data: {
      name: "Seoul",
      country: "South Korea",
      city: "Seoul",
      descriptionEn: seoulDesc.en,
      descriptionKr: seoulDesc.kr,
      descriptionJp: seoulDesc.jp,
      imageUrl: "https://example.com/seoul.jpg",
    },
  });

  const busanDesc = getMultilingualDescriptions(
    "destination",
    "Busan",
    "Busan is South Korea's second-largest city and a major port city. Known for its beautiful beaches, fresh seafood, and vibrant cultural scene including the Busan International Film Festival."
  );
  const busan = await prisma.destination.create({
    data: {
      name: "Busan",
      country: "South Korea",
      city: "Busan",
      descriptionEn: busanDesc.en,
      descriptionKr: busanDesc.kr,
      descriptionJp: busanDesc.jp,
      imageUrl: "https://example.com/busan.jpg",
    },
  });

  const jejuDesc = getMultilingualDescriptions(
    "destination",
    "Jeju",
    "Jeju Island is a volcanic island off the southern coast of South Korea. Known for its natural beauty, including Hallasan Mountain, beautiful beaches, and unique volcanic landscapes."
  );
  const jeju = await prisma.destination.create({
    data: {
      name: "Jeju",
      country: "South Korea",
      city: "Jeju",
      descriptionEn: jejuDesc.en,
      descriptionKr: jejuDesc.kr,
      descriptionJp: jejuDesc.jp,
      imageUrl: "https://example.com/jeju.jpg",
    },
  });

  const tokyoDesc = getMultilingualDescriptions(
    "destination",
    "Tokyo",
    "Tokyo is Japan's capital and the world's most populous metropolitan area. A fascinating mix of ultra-modern and traditional, from neon-lit skyscrapers to historic temples."
  );
  const tokyo = await prisma.destination.create({
    data: {
      name: "Tokyo",
      country: "Japan",
      city: "Tokyo",
      descriptionEn: tokyoDesc.en,
      descriptionKr: tokyoDesc.kr,
      descriptionJp: tokyoDesc.jp,
      imageUrl: "https://example.com/tokyo.jpg",
    },
  });

  const osakaDesc = getMultilingualDescriptions(
    "destination",
    "Osaka",
    "Osaka is Japan's third-largest city, known for its modern architecture, vibrant nightlife, and delicious street food. Famous for Osaka Castle, Dotonbori district, and Universal Studios Japan."
  );
  const osaka = await prisma.destination.create({
    data: {
      name: "Osaka",
      country: "Japan",
      city: "Osaka",
      descriptionEn: osakaDesc.en,
      descriptionKr: osakaDesc.kr,
      descriptionJp: osakaDesc.jp,
      imageUrl: "https://example.com/osaka.jpg",
    },
  });

  const fukuokaDesc = getMultilingualDescriptions(
    "destination",
    "Fukuoka",
    "Fukuoka is a vibrant port city on the northern shore of Japan's Kyushu Island. Known for ancient temples, beautiful beaches, and delicious ramen. A gateway to Kyushu with rich history and culture."
  );
  const fukuoka = await prisma.destination.create({
    data: {
      name: "Fukuoka",
      country: "Japan",
      city: "Fukuoka",
      descriptionEn: fukuokaDesc.en,
      descriptionKr: fukuokaDesc.kr,
      descriptionJp: fukuokaDesc.jp,
      imageUrl: "https://example.com/fukuoka.jpg",
    },
  });

  const hokkaidoDesc = getMultilingualDescriptions(
    "destination",
    "Hokkaido",
    "Hokkaido is Japan's northernmost island, famous for its beautiful nature, ski resorts, hot springs, and fresh seafood. Sapporo is the capital, known for the Snow Festival and delicious food."
  );
  const hokkaido = await prisma.destination.create({
    data: {
      name: "Hokkaido",
      country: "Japan",
      city: "Sapporo",
      descriptionEn: hokkaidoDesc.en,
      descriptionKr: hokkaidoDesc.kr,
      descriptionJp: hokkaidoDesc.jp,
      imageUrl: "https://example.com/hokkaido.jpg",
    },
  });

  // Create attractions for Seoul
  const gyeongbokgungDesc = getMultilingualDescriptions(
    "attraction",
    "Gyeongbokgung Palace",
    "The largest and most beautiful of the Five Grand Palaces built during the Joseon Dynasty. Features traditional Korean architecture and the National Palace Museum."
  );
  const gyeongbokgung = await prisma.attraction.create({
    data: {
      destinationId: seoul.id,
      name: "Gyeongbokgung Palace",
      descriptionEn: gyeongbokgungDesc.en,
      descriptionKr: gyeongbokgungDesc.kr,
      descriptionJp: gyeongbokgungDesc.jp,
      category: "landmark",
      address: "161 Sajik-ro, Jongno-gu, Seoul",
      openingHours: "09:00-18:00",
      price: 3000,
      rating: 4.5,
    },
  });

  const nSeoulTowerDesc = getMultilingualDescriptions(
    "attraction",
    "N Seoul Tower",
    "Iconic communication and observation tower located on Namsan Mountain. Offers panoramic views of Seoul and features restaurants and observatory decks."
  );
  const nSeoulTower = await prisma.attraction.create({
    data: {
      destinationId: seoul.id,
      name: "N Seoul Tower",
      descriptionEn: nSeoulTowerDesc.en,
      descriptionKr: nSeoulTowerDesc.kr,
      descriptionJp: nSeoulTowerDesc.jp,
      category: "landmark",
      address: "105 Namsangongwon-gil, Yongsan-gu, Seoul",
      openingHours: "10:00-23:00",
      price: 11000,
      rating: 4.3,
    },
  });

  const myeongdongDesc = getMultilingualDescriptions(
    "attraction",
    "Myeongdong",
    "Seoul's premier shopping district, famous for Korean cosmetics, fashion, and street food. A bustling area with department stores, boutiques, and restaurants."
  );
  const myeongdong = await prisma.attraction.create({
    data: {
      destinationId: seoul.id,
      name: "Myeongdong",
      descriptionEn: myeongdongDesc.en,
      descriptionKr: myeongdongDesc.kr,
      descriptionJp: myeongdongDesc.jp,
      category: "shopping",
      address: "Myeongdong, Jung-gu, Seoul",
      openingHours: "10:00-22:00",
      price: 0,
      rating: 4.2,
    },
  });

  const bukchonDesc = getMultilingualDescriptions(
    "attraction",
    "Bukchon Hanok Village",
    "Traditional Korean village with hundreds of preserved hanok (traditional Korean houses). Offers a glimpse into Korea's architectural heritage and culture."
  );
  const bukchon = await prisma.attraction.create({
    data: {
      destinationId: seoul.id,
      name: "Bukchon Hanok Village",
      descriptionEn: bukchonDesc.en,
      descriptionKr: bukchonDesc.kr,
      descriptionJp: bukchonDesc.jp,
      category: "landmark",
      address: "Bukchon-ro, Jongno-gu, Seoul",
      openingHours: "09:00-18:00",
      price: 0,
      rating: 4.4,
    },
  });

  // Create attractions for Busan
  const haeundaeDesc = getMultilingualDescriptions(
    "attraction",
    "Haeundae Beach",
    "Korea's most famous beach, known for its beautiful white sand and clear water. Popular summer destination with various water activities and nearby restaurants."
  );
  const haeundae = await prisma.attraction.create({
    data: {
      destinationId: busan.id,
      name: "Haeundae Beach",
      descriptionEn: haeundaeDesc.en,
      descriptionKr: haeundaeDesc.kr,
      descriptionJp: haeundaeDesc.jp,
      category: "beach",
      address: "Haeundae-gu, Busan",
      openingHours: "24 hours",
      price: 0,
      rating: 4.5,
    },
  });

  const gwangandaegyoDesc = getMultilingualDescriptions(
    "attraction",
    "Gwangandaegyo Bridge",
    "Iconic bridge connecting Haeundae and Suyeong districts. Famous for its beautiful night illumination and fireworks festival. Popular spot for evening walks."
  );
  const gwangandaegyo = await prisma.attraction.create({
    data: {
      destinationId: busan.id,
      name: "Gwangandaegyo Bridge",
      descriptionEn: gwangandaegyoDesc.en,
      descriptionKr: gwangandaegyoDesc.kr,
      descriptionJp: gwangandaegyoDesc.jp,
      category: "landmark",
      address: "Gwangandaegyo Bridge, Busan",
      openingHours: "24 hours",
      price: 0,
      rating: 4.4,
    },
  });

  const jagalchiDesc = getMultilingualDescriptions(
    "attraction",
    "Jagalchi Market",
    "Korea's largest seafood market, offering fresh fish and seafood. Visitors can purchase seafood and have it prepared at nearby restaurants."
  );
  const jagalchi = await prisma.attraction.create({
    data: {
      destinationId: busan.id,
      name: "Jagalchi Market",
      descriptionEn: jagalchiDesc.en,
      descriptionKr: jagalchiDesc.kr,
      descriptionJp: jagalchiDesc.jp,
      category: "market",
      address: "Jagalchi 1(il)-dong, Jung-gu, Busan",
      openingHours: "05:00-22:00",
      price: 0,
      rating: 4.3,
    },
  });

  const gamcheonDesc = getMultilingualDescriptions(
    "attraction",
    "Gamcheon Culture Village",
    "Colorful hillside village known as 'Korea's Santorini'. Features vibrant murals, art installations, and unique architecture. A popular Instagram spot."
  );
  const gamcheon = await prisma.attraction.create({
    data: {
      destinationId: busan.id,
      name: "Gamcheon Culture Village",
      descriptionEn: gamcheonDesc.en,
      descriptionKr: gamcheonDesc.kr,
      descriptionJp: gamcheonDesc.jp,
      category: "landmark",
      address: "Gamcheon 2(i)-dong, Saha-gu, Busan",
      openingHours: "09:00-18:00",
      price: 0,
      rating: 4.4,
    },
  });

  // Create attractions for Jeju
  const hallasanDesc = getMultilingualDescriptions(
    "attraction",
    "Hallasan National Park",
    "South Korea's highest mountain at 1,950 meters. A dormant volcano with beautiful hiking trails, crater lakes, and diverse flora and fauna."
  );
  const hallasan = await prisma.attraction.create({
    data: {
      destinationId: jeju.id,
      name: "Hallasan National Park",
      descriptionEn: hallasanDesc.en,
      descriptionKr: hallasanDesc.kr,
      descriptionJp: hallasanDesc.jp,
      category: "landmark",
      address: "Hallasan National Park, Jeju",
      openingHours: "05:00-14:00",
      price: 0,
      rating: 4.6,
    },
  });

  const seongsanDesc = getMultilingualDescriptions(
    "attraction",
    "Seongsan Ilchulbong",
    "UNESCO World Heritage site, a volcanic tuff cone famous for spectacular sunrise views. Also known as 'Sunrise Peak', it's one of Jeju's most iconic landmarks."
  );
  const seongsan = await prisma.attraction.create({
    data: {
      destinationId: jeju.id,
      name: "Seongsan Ilchulbong",
      descriptionEn: seongsanDesc.en,
      descriptionKr: seongsanDesc.kr,
      descriptionJp: seongsanDesc.jp,
      category: "landmark",
      address: "Seongsan-ri, Seongsan-eup, Seogwipo-si, Jeju",
      openingHours: "07:00-20:00",
      price: 5000,
      rating: 4.5,
    },
  });

  const manjanggulDesc = getMultilingualDescriptions(
    "attraction",
    "Manjanggul Cave",
    "One of the longest lava tubes in the world, stretching 7.4 km. Features impressive lava formations, stalactites, and unique geological features."
  );
  const manjanggul = await prisma.attraction.create({
    data: {
      destinationId: jeju.id,
      name: "Manjanggul Cave",
      descriptionEn: manjanggulDesc.en,
      descriptionKr: manjanggulDesc.kr,
      descriptionJp: manjanggulDesc.jp,
      category: "landmark",
      address: "Manjanggul-gil, Gujwa-eup, Jeju-si, Jeju",
      openingHours: "09:00-18:00",
      price: 2000,
      rating: 4.4,
    },
  });

  const jejuLovelandDesc = getMultilingualDescriptions(
    "attraction",
    "Jeju Loveland",
    "Unique outdoor sculpture park featuring over 140 erotic sculptures. A popular attraction for couples and adult visitors seeking something different."
  );
  const jejuLoveland = await prisma.attraction.create({
    data: {
      destinationId: jeju.id,
      name: "Jeju Loveland",
      descriptionEn: jejuLovelandDesc.en,
      descriptionKr: jejuLovelandDesc.kr,
      descriptionJp: jejuLovelandDesc.jp,
      category: "park",
      address: "2894-72, 1100-ro, Jeju-si, Jeju",
      openingHours: "09:00-24:00",
      price: 12000,
      rating: 4.1,
    },
  });

  // Create attractions for Tokyo
  const tokyoTowerDesc = getMultilingualDescriptions(
    "attraction",
    "Tokyo Tower",
    "A communications and observation tower in the Shiba-koen district. Inspired by the Eiffel Tower, it's one of Tokyo's most recognizable landmarks."
  );
  const tokyoTower = await prisma.attraction.create({
    data: {
      destinationId: tokyo.id,
      name: "Tokyo Tower",
      descriptionEn: tokyoTowerDesc.en,
      descriptionKr: tokyoTowerDesc.kr,
      descriptionJp: tokyoTowerDesc.jp,
      category: "landmark",
      address: "4 Chome-2-8 Shibakoen, Minato City, Tokyo",
      openingHours: "09:00-22:30",
      price: 1200,
      rating: 4.2,
    },
  });

  const sensojiDesc = getMultilingualDescriptions(
    "attraction",
    "Sensoji Temple",
    "Tokyo's oldest temple, founded in 628 AD. A popular Buddhist temple in Asakusa with a vibrant shopping street leading to the temple."
  );
  const sensoji = await prisma.attraction.create({
    data: {
      destinationId: tokyo.id,
      name: "Sensoji Temple",
      descriptionEn: sensojiDesc.en,
      descriptionKr: sensojiDesc.kr,
      descriptionJp: sensojiDesc.jp,
      category: "temple",
      address: "2 Chome-3-1 Asakusa, Taito City, Tokyo",
      openingHours: "06:00-17:00",
      price: 0,
      rating: 4.4,
    },
  });

  const shibuyaDesc = getMultilingualDescriptions(
    "attraction",
    "Shibuya Scramble Crossing",
    "The world's busiest pedestrian crossing, where thousands of people cross simultaneously. An iconic symbol of Tokyo's energy and urban life."
  );
  const shibuya = await prisma.attraction.create({
    data: {
      destinationId: tokyo.id,
      name: "Shibuya Scramble Crossing",
      descriptionEn: shibuyaDesc.en,
      descriptionKr: shibuyaDesc.kr,
      descriptionJp: shibuyaDesc.jp,
      category: "landmark",
      address: "Shibuya City, Tokyo",
      openingHours: "24 hours",
      price: 0,
      rating: 4.5,
    },
  });

  const skytreeDesc = getMultilingualDescriptions(
    "attraction",
    "Tokyo Skytree",
    "Japan's tallest structure at 634 meters. A broadcasting tower and observation deck offering panoramic views of Tokyo and beyond."
  );
  const skytree = await prisma.attraction.create({
    data: {
      destinationId: tokyo.id,
      name: "Tokyo Skytree",
      descriptionEn: skytreeDesc.en,
      descriptionKr: skytreeDesc.kr,
      descriptionJp: skytreeDesc.jp,
      category: "landmark",
      address: "1 Chome-1-2 Oshiage, Sumida City, Tokyo",
      openingHours: "08:00-22:00",
      price: 2100,
      rating: 4.3,
    },
  });

  // Create attractions for Osaka
  const osakaCastleDesc = getMultilingualDescriptions(
    "attraction",
    "Osaka Castle",
    "One of Japan's most famous castles, originally built in 1583. Features a museum, beautiful gardens, and reconstructed main tower with historical exhibits."
  );
  const osakaCastle = await prisma.attraction.create({
    data: {
      destinationId: osaka.id,
      name: "Osaka Castle",
      descriptionEn: osakaCastleDesc.en,
      descriptionKr: osakaCastleDesc.kr,
      descriptionJp: osakaCastleDesc.jp,
      category: "landmark",
      address: "1-1 Osakajo, Chuo Ward, Osaka",
      openingHours: "09:00-17:00",
      price: 600,
      rating: 4.3,
    },
  });

  const dotonboriDesc = getMultilingualDescriptions(
    "attraction",
    "Dotonbori",
    "Osaka's most famous entertainment district, known for its neon lights, giant mechanical signs, and incredible street food. The heart of Osaka's nightlife."
  );
  const dotonbori = await prisma.attraction.create({
    data: {
      destinationId: osaka.id,
      name: "Dotonbori",
      descriptionEn: dotonboriDesc.en,
      descriptionKr: dotonboriDesc.kr,
      descriptionJp: dotonboriDesc.jp,
      category: "landmark",
      address: "Dotonbori, Chuo Ward, Osaka",
      openingHours: "24 hours",
      price: 0,
      rating: 4.5,
    },
  });

  const usjDesc = getMultilingualDescriptions(
    "attraction",
    "Universal Studios Japan",
    "Popular theme park featuring attractions based on movies and TV shows, including The Wizarding World of Harry Potter, Super Nintendo World, and more."
  );
  const usj = await prisma.attraction.create({
    data: {
      destinationId: osaka.id,
      name: "Universal Studios Japan",
      descriptionEn: usjDesc.en,
      descriptionKr: usjDesc.kr,
      descriptionJp: usjDesc.jp,
      category: "theme_park",
      address: "2 Chome-1-33 Sakurajima, Konohana Ward, Osaka",
      openingHours: "09:00-20:00",
      price: 8400,
      rating: 4.6,
    },
  });

  const shinsekaiDesc = getMultilingualDescriptions(
    "attraction",
    "Shinsekai",
    "Retro neighborhood with a nostalgic atmosphere, featuring Tsutenkaku Tower, traditional restaurants, and old-school entertainment venues."
  );
  const shinsekai = await prisma.attraction.create({
    data: {
      destinationId: osaka.id,
      name: "Shinsekai",
      descriptionEn: shinsekaiDesc.en,
      descriptionKr: shinsekaiDesc.kr,
      descriptionJp: shinsekaiDesc.jp,
      category: "landmark",
      address: "Shinsekai, Naniwa Ward, Osaka",
      openingHours: "24 hours",
      price: 0,
      rating: 4.2,
    },
  });

  // Create attractions for Fukuoka
  const fukuokaTowerDesc = getMultilingualDescriptions(
    "attraction",
    "Fukuoka Tower",
    "234-meter tall tower offering panoramic views of Fukuoka and Hakata Bay. Features observation decks and restaurants with beautiful city and sea views."
  );
  const fukuokaTower = await prisma.attraction.create({
    data: {
      destinationId: fukuoka.id,
      name: "Fukuoka Tower",
      descriptionEn: fukuokaTowerDesc.en,
      descriptionKr: fukuokaTowerDesc.kr,
      descriptionJp: fukuokaTowerDesc.jp,
      category: "landmark",
      address: "2 Chome-3-26 Momochihama, Sawara Ward, Fukuoka",
      openingHours: "09:30-22:00",
      price: 800,
      rating: 4.2,
    },
  });

  const dazaifuDesc = getMultilingualDescriptions(
    "attraction",
    "Dazaifu Tenmangu",
    "Famous Shinto shrine dedicated to the god of learning. A popular destination for students praying for academic success, surrounded by beautiful plum trees."
  );
  const dazaifu = await prisma.attraction.create({
    data: {
      destinationId: fukuoka.id,
      name: "Dazaifu Tenmangu",
      descriptionEn: dazaifuDesc.en,
      descriptionKr: dazaifuDesc.kr,
      descriptionJp: dazaifuDesc.jp,
      category: "temple",
      address: "4-7-1 Saifu, Dazaifu, Fukuoka",
      openingHours: "06:30-19:00",
      price: 0,
      rating: 4.4,
    },
  });

  const momochiDesc = getMultilingualDescriptions(
    "attraction",
    "Momochi Seaside Park",
    "Beautiful beach park near Fukuoka Tower with sandy beaches, walking paths, and recreational facilities. Popular for picnics and water activities."
  );
  const momochi = await prisma.attraction.create({
    data: {
      destinationId: fukuoka.id,
      name: "Momochi Seaside Park",
      descriptionEn: momochiDesc.en,
      descriptionKr: momochiDesc.kr,
      descriptionJp: momochiDesc.jp,
      category: "beach",
      address: "Momochihama, Sawara Ward, Fukuoka",
      openingHours: "24 hours",
      price: 0,
      rating: 4.3,
    },
  });

  const nakasuDesc = getMultilingualDescriptions(
    "attraction",
    "Nakasu Yatai",
    "Famous yatai (food stall) district along the Naka River. Experience authentic Fukuoka street food including ramen, yakitori, and local specialties."
  );
  const nakasu = await prisma.attraction.create({
    data: {
      destinationId: fukuoka.id,
      name: "Nakasu Yatai",
      descriptionEn: nakasuDesc.en,
      descriptionKr: nakasuDesc.kr,
      descriptionJp: nakasuDesc.jp,
      category: "landmark",
      address: "Nakasu, Hakata Ward, Fukuoka",
      openingHours: "18:00-02:00",
      price: 0,
      rating: 4.4,
    },
  });

  // Create attractions for Hokkaido
  const clockTowerDesc = getMultilingualDescriptions(
    "attraction",
    "Sapporo Clock Tower",
    "Historic wooden building and symbol of Sapporo. Built in 1878, it's one of the few remaining Western-style buildings from Hokkaido's early development period."
  );
  const clockTower = await prisma.attraction.create({
    data: {
      destinationId: hokkaido.id,
      name: "Sapporo Clock Tower",
      descriptionEn: clockTowerDesc.en,
      descriptionKr: clockTowerDesc.kr,
      descriptionJp: clockTowerDesc.jp,
      category: "landmark",
      address: "2 Chome Kita 1 Jonishi, Chuo Ward, Sapporo, Hokkaido",
      openingHours: "08:45-17:10",
      price: 200,
      rating: 4.1,
    },
  });

  const otaruDesc = getMultilingualDescriptions(
    "attraction",
    "Otaru Canal",
    "Picturesque canal area with preserved stone warehouses converted into shops, cafes, and restaurants. Beautiful especially during winter with snow lanterns."
  );
  const otaru = await prisma.attraction.create({
    data: {
      destinationId: hokkaido.id,
      name: "Otaru Canal",
      descriptionEn: otaruDesc.en,
      descriptionKr: otaruDesc.kr,
      descriptionJp: otaruDesc.jp,
      category: "landmark",
      address: "Otaru, Hokkaido",
      openingHours: "24 hours",
      price: 0,
      rating: 4.5,
    },
  });

  const furanoDesc = getMultilingualDescriptions(
    "attraction",
    "Furano Lavender Fields",
    "Famous lavender fields that bloom in summer (late June to early August). Beautiful purple landscapes with surrounding flower fields and farms."
  );
  const furano = await prisma.attraction.create({
    data: {
      destinationId: hokkaido.id,
      name: "Furano Lavender Fields",
      descriptionEn: furanoDesc.en,
      descriptionKr: furanoDesc.kr,
      descriptionJp: furanoDesc.jp,
      category: "landmark",
      address: "Furano, Hokkaido",
      openingHours: "09:00-17:00",
      price: 0,
      rating: 4.6,
    },
  });

  const shiroiDesc = getMultilingualDescriptions(
    "attraction",
    "Shiroi Koibito Park",
    "Theme park and factory for Shiroi Koibito cookies. Features chocolate factory tours, beautiful gardens, and hands-on cookie-making experiences."
  );
  const shiroi = await prisma.attraction.create({
    data: {
      destinationId: hokkaido.id,
      name: "Shiroi Koibito Park",
      descriptionEn: shiroiDesc.en,
      descriptionKr: shiroiDesc.kr,
      descriptionJp: shiroiDesc.jp,
      category: "theme_park",
      address: "2 Chome-11-36 Miyanosawa, Nishi Ward, Sapporo, Hokkaido",
      openingHours: "09:00-18:00",
      price: 600,
      rating: 4.3,
    },
  });

  // Create events for 2026
  // Seoul events
  const seoulFilmFestivalDesc = getMultilingualDescriptions(
    "event",
    "Seoul International Film Festival",
    "International film festival showcasing films from around the world. Features screenings, red carpet events, and industry networking opportunities."
  );
  const seoulFilmFestival = await prisma.event.create({
    data: {
      destinationId: seoul.id,
      name: "Seoul International Film Festival",
      descriptionEn: seoulFilmFestivalDesc.en,
      descriptionKr: seoulFilmFestivalDesc.kr,
      descriptionJp: seoulFilmFestivalDesc.jp,
      startDate: new Date("2026-10-01"),
      endDate: new Date("2026-10-10"),
      category: "festival",
      location: "Various theaters in Seoul",
      price: 0,
    },
  });

  const seoulFashionWeekDesc = getMultilingualDescriptions(
    "event",
    "Seoul Fashion Week",
    "Major fashion event showcasing Korean and international designers. Features runway shows, exhibitions, and fashion industry events."
  );
  const seoulFashionWeek = await prisma.event.create({
    data: {
      destinationId: seoul.id,
      name: "Seoul Fashion Week",
      descriptionEn: seoulFashionWeekDesc.en,
      descriptionKr: seoulFashionWeekDesc.kr,
      descriptionJp: seoulFashionWeekDesc.jp,
      startDate: new Date("2026-03-15"),
      endDate: new Date("2026-03-20"),
      category: "festival",
      location: "Dongdaemun Design Plaza, Seoul",
      price: 0,
    },
  });

  const seoulLanternDesc = getMultilingualDescriptions(
    "event",
    "Seoul Lantern Festival",
    "Beautiful lantern festival along Cheonggyecheon Stream featuring traditional and modern lantern displays, cultural performances, and food stalls."
  );
  const seoulLantern = await prisma.event.create({
    data: {
      destinationId: seoul.id,
      name: "Seoul Lantern Festival",
      descriptionEn: seoulLanternDesc.en,
      descriptionKr: seoulLanternDesc.kr,
      descriptionJp: seoulLanternDesc.jp,
      startDate: new Date("2026-11-01"),
      endDate: new Date("2026-11-17"),
      category: "festival",
      location: "Cheonggyecheon Stream",
      price: 0,
    },
  });

  // Busan events
  const busanFilmFestivalDesc = getMultilingualDescriptions(
    "event",
    "Busan International Film Festival",
    "Asia's largest film festival, showcasing Asian cinema and international films. Features premieres, screenings, and industry events."
  );
  const busanFilmFestival = await prisma.event.create({
    data: {
      destinationId: busan.id,
      name: "Busan International Film Festival",
      descriptionEn: busanFilmFestivalDesc.en,
      descriptionKr: busanFilmFestivalDesc.kr,
      descriptionJp: busanFilmFestivalDesc.jp,
      startDate: new Date("2026-10-05"),
      endDate: new Date("2026-10-14"),
      category: "festival",
      location: "Busan Cinema Center",
      price: 0,
    },
  });

  const busanFireworksDesc = getMultilingualDescriptions(
    "event",
    "Busan Fireworks Festival",
    "Spectacular fireworks display over Gwangandaegyo Bridge and Haeundae Beach. Features music, performances, and food vendors."
  );
  const busanFireworks = await prisma.event.create({
    data: {
      destinationId: busan.id,
      name: "Busan Fireworks Festival",
      descriptionEn: busanFireworksDesc.en,
      descriptionKr: busanFireworksDesc.kr,
      descriptionJp: busanFireworksDesc.jp,
      startDate: new Date("2026-11-01"),
      endDate: new Date("2026-11-01"),
      category: "festival",
      location: "Gwangandaegyo Bridge and Haeundae Beach",
      price: 0,
    },
  });

  // Jeju events
  const jejuFireFestivalDesc = getMultilingualDescriptions(
    "event",
    "Jeju Fire Festival",
    "Traditional festival celebrating Jeju's agricultural heritage. Features large bonfires, cultural performances, and local food."
  );
  const jejuFireFestival = await prisma.event.create({
    data: {
      destinationId: jeju.id,
      name: "Jeju Fire Festival",
      descriptionEn: jejuFireFestivalDesc.en,
      descriptionKr: jejuFireFestivalDesc.kr,
      descriptionJp: jejuFireFestivalDesc.jp,
      startDate: new Date("2026-03-04"),
      endDate: new Date("2026-03-06"),
      category: "festival",
      location: "Saebyeol Oreum, Jeju",
      price: 0,
    },
  });

  const jejuMarathonDesc = getMultilingualDescriptions(
    "event",
    "Jeju International Tourism Marathon",
    "International marathon race through Jeju's beautiful landscapes. Features full marathon, half marathon, and 10K courses."
  );
  const jejuMarathon = await prisma.event.create({
    data: {
      destinationId: jeju.id,
      name: "Jeju International Tourism Marathon",
      descriptionEn: jejuMarathonDesc.en,
      descriptionKr: jejuMarathonDesc.kr,
      descriptionJp: jejuMarathonDesc.jp,
      startDate: new Date("2026-05-15"),
      endDate: new Date("2026-05-15"),
      category: "sports",
      location: "Jeju City",
      price: 50000,
    },
  });

  // Tokyo events
  const tokyoMarathonDesc = getMultilingualDescriptions(
    "event",
    "Tokyo Marathon",
    "One of the World Marathon Majors, attracting runners from around the world. Course passes through Tokyo's major landmarks and districts."
  );
  const tokyoMarathon = await prisma.event.create({
    data: {
      destinationId: tokyo.id,
      name: "Tokyo Marathon",
      descriptionEn: tokyoMarathonDesc.en,
      descriptionKr: tokyoMarathonDesc.kr,
      descriptionJp: tokyoMarathonDesc.jp,
      startDate: new Date("2026-03-01"),
      endDate: new Date("2026-03-01"),
      category: "sports",
      location: "Tokyo Metropolitan Government Building to Tokyo Station",
      price: 16200,
    },
  });

  const pokemonParkDesc = getMultilingualDescriptions(
    "event",
    "Pokemon Park Kanto Opening",
    "Grand opening of Pokemon-themed park at Yomiuriland. Features Pokemon attractions, shows, merchandise, and interactive experiences."
  );
  const pokemonPark = await prisma.event.create({
    data: {
      destinationId: tokyo.id,
      name: "Pokemon Park Kanto Opening",
      descriptionEn: pokemonParkDesc.en,
      descriptionKr: pokemonParkDesc.kr,
      descriptionJp: pokemonParkDesc.jp,
      startDate: new Date("2026-04-01"),
      endDate: new Date("2026-04-30"),
      category: "festival",
      location: "Yomiuriland, Tokyo",
      price: 5800,
    },
  });

  const cherryBlossomDesc = getMultilingualDescriptions(
    "event",
    "Cherry Blossom Festival",
    "Annual spring festival celebrating sakura (cherry blossoms) with hanami parties, food stalls, traditional performances, and illuminated night viewing."
  );
  const cherryBlossom = await prisma.event.create({
    data: {
      destinationId: tokyo.id,
      name: "Cherry Blossom Festival",
      descriptionEn: cherryBlossomDesc.en,
      descriptionKr: cherryBlossomDesc.kr,
      descriptionJp: cherryBlossomDesc.jp,
      startDate: new Date("2026-03-25"),
      endDate: new Date("2026-04-10"),
      category: "festival",
      location: "Various parks in Tokyo",
      price: 0,
    },
  });

  // Osaka events
  const osakaCherryBlossomDesc = getMultilingualDescriptions(
    "event",
    "Osaka Cherry Blossom Festival",
    "Spring festival celebrating cherry blossoms at Osaka Castle Park and other locations. Features hanami parties, food vendors, and cultural events."
  );
  const osakaCherryBlossom = await prisma.event.create({
    data: {
      destinationId: osaka.id,
      name: "Osaka Cherry Blossom Festival",
      descriptionEn: osakaCherryBlossomDesc.en,
      descriptionKr: osakaCherryBlossomDesc.kr,
      descriptionJp: osakaCherryBlossomDesc.jp,
      startDate: new Date("2026-04-01"),
      endDate: new Date("2026-04-10"),
      category: "festival",
      location: "Osaka Castle Park and various locations",
      price: 0,
    },
  });

  const osakaSummerDesc = getMultilingualDescriptions(
    "event",
    "Osaka Summer Festival",
    "Traditional summer festival featuring fireworks, traditional dances, food stalls, and cultural performances. One of Osaka's biggest summer events."
  );
  const osakaSummer = await prisma.event.create({
    data: {
      destinationId: osaka.id,
      name: "Osaka Summer Festival",
      descriptionEn: osakaSummerDesc.en,
      descriptionKr: osakaSummerDesc.kr,
      descriptionJp: osakaSummerDesc.jp,
      startDate: new Date("2026-07-20"),
      endDate: new Date("2026-07-25"),
      category: "festival",
      location: "Various locations in Osaka",
      price: 0,
    },
  });

  // Fukuoka events
  const hakataGionDesc = getMultilingualDescriptions(
    "event",
    "Hakata Gion Yamakasa",
    "700-year-old traditional summer festival featuring elaborate floats (yamakasa) carried through the streets. One of Fukuoka's most important cultural events."
  );
  const hakataGion = await prisma.event.create({
    data: {
      destinationId: fukuoka.id,
      name: "Hakata Gion Yamakasa",
      descriptionEn: hakataGionDesc.en,
      descriptionKr: hakataGionDesc.kr,
      descriptionJp: hakataGionDesc.jp,
      startDate: new Date("2026-07-01"),
      endDate: new Date("2026-07-15"),
      category: "festival",
      location: "Various locations in Fukuoka",
      price: 0,
    },
  });

  const fukuokaAsiaDesc = getMultilingualDescriptions(
    "event",
    "Fukuoka Asia Culture Awards",
    "Annual event celebrating Asian culture with awards, performances, exhibitions, and cultural exchange programs."
  );
  const fukuokaAsia = await prisma.event.create({
    data: {
      destinationId: fukuoka.id,
      name: "Fukuoka Asia Culture Awards",
      descriptionEn: fukuokaAsiaDesc.en,
      descriptionKr: fukuokaAsiaDesc.kr,
      descriptionJp: fukuokaAsiaDesc.jp,
      startDate: new Date("2026-09-15"),
      endDate: new Date("2026-09-20"),
      category: "festival",
      location: "Fukuoka Convention Center",
      price: 0,
    },
  });

  // Hokkaido events
  const sapporoSnowDesc = getMultilingualDescriptions(
    "event",
    "Sapporo Snow Festival",
    "World-famous winter festival featuring massive snow and ice sculptures, ice slides, food stalls, and winter activities. One of Japan's largest winter events."
  );
  const sapporoSnow = await prisma.event.create({
    data: {
      destinationId: hokkaido.id,
      name: "Sapporo Snow Festival",
      descriptionEn: sapporoSnowDesc.en,
      descriptionKr: sapporoSnowDesc.kr,
      descriptionJp: sapporoSnowDesc.jp,
      startDate: new Date("2026-02-05"),
      endDate: new Date("2026-02-11"),
      category: "festival",
      location: "Odori Park, Susukino, and Tsudome, Sapporo",
      price: 0,
    },
  });

  const furanoLavenderDesc = getMultilingualDescriptions(
    "event",
    "Furano Lavender Festival",
    "Summer festival celebrating lavender bloom season. Features lavender fields in full bloom, local products, food stalls, and cultural performances."
  );
  const furanoLavender = await prisma.event.create({
    data: {
      destinationId: hokkaido.id,
      name: "Furano Lavender Festival",
      descriptionEn: furanoLavenderDesc.en,
      descriptionKr: furanoLavenderDesc.kr,
      descriptionJp: furanoLavenderDesc.jp,
      startDate: new Date("2026-07-10"),
      endDate: new Date("2026-07-31"),
      category: "festival",
      location: "Furano, Hokkaido",
      price: 0,
    },
  });

  // Create transportations
  // Seoul to Busan (land routes)
  await prisma.transportation.create({
    data: {
      destinationId: busan.id,
      departureId: seoul.id,
      type: "train",
      from: "Seoul Station",
      to: "Busan Station",
      price: 59800,
      duration: 150, // 2 hours 30 minutes
      provider: "KTX",
      description: "High-speed train from Seoul to Busan",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: busan.id,
      departureId: seoul.id,
      type: "bus",
      from: "Seoul Express Bus Terminal",
      to: "Busan Express Bus Terminal",
      price: 30000,
      duration: 240, // 4 hours
      provider: "Express Bus",
      description: "Express bus service from Seoul to Busan",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: busan.id,
      departureId: seoul.id,
      type: "car_rental",
      from: "Seoul",
      to: "Busan",
      price: 70000,
      duration: 300, // 5 hours
      provider: "Lotte Rent-a-Car",
      description: "Rental car from Seoul to Busan (per day)",
    },
  });

  // Busan to Seoul (return routes)
  await prisma.transportation.create({
    data: {
      destinationId: seoul.id,
      departureId: busan.id,
      type: "train",
      from: "Busan Station",
      to: "Seoul Station",
      price: 59800,
      duration: 150,
      provider: "KTX",
      description: "High-speed train from Busan to Seoul",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: seoul.id,
      departureId: busan.id,
      type: "bus",
      from: "Busan Express Bus Terminal",
      to: "Seoul Express Bus Terminal",
      price: 30000,
      duration: 240,
      provider: "Express Bus",
      description: "Express bus service from Busan to Seoul",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: seoul.id,
      departureId: busan.id,
      type: "car_rental",
      from: "Busan",
      to: "Seoul",
      price: 70000,
      duration: 300,
      provider: "Lotte Rent-a-Car",
      description: "Rental car from Busan to Seoul (per day)",
    },
  });

  // Seoul to Jeju (air and ferry)
  await prisma.transportation.create({
    data: {
      destinationId: jeju.id,
      departureId: seoul.id,
      type: "flight",
      from: "Gimpo International Airport",
      to: "Jeju International Airport",
      price: 80000,
      duration: 60, // 1 hour
      provider: "Korean Air",
      description: "Direct flight from Seoul to Jeju",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: jeju.id,
      departureId: seoul.id,
      type: "flight",
      from: "Gimpo International Airport",
      to: "Jeju International Airport",
      price: 65000,
      duration: 60,
      provider: "Jeju Air",
      description: "Budget airline flight from Seoul to Jeju",
    },
  });

  // Busan to Jeju (air and ferry)
  await prisma.transportation.create({
    data: {
      destinationId: jeju.id,
      departureId: busan.id,
      type: "flight",
      from: "Gimhae International Airport",
      to: "Jeju International Airport",
      price: 75000,
      duration: 60,
      provider: "Korean Air",
      description: "Direct flight from Busan to Jeju",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: jeju.id,
      departureId: busan.id,
      type: "ferry",
      from: "Busan Port",
      to: "Jeju Port",
      price: 50000,
      duration: 720, // 12 hours
      provider: "Panstar Cruise",
      description: "Ferry service from Busan to Jeju",
    },
  });

  // Seoul to Tokyo (air)
  await prisma.transportation.create({
    data: {
      destinationId: tokyo.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "Narita International Airport",
      price: 350000,
      duration: 120, // 2 hours
      provider: "Korean Air",
      description: "Direct flight from Seoul to Tokyo",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: tokyo.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "Haneda International Airport",
      price: 320000,
      duration: 120,
      provider: "Asiana Airlines",
      description: "Direct flight from Seoul to Tokyo (Haneda)",
    },
  });

  // Busan to Tokyo (air)
  await prisma.transportation.create({
    data: {
      destinationId: tokyo.id,
      departureId: busan.id,
      type: "flight",
      from: "Gimhae International Airport",
      to: "Narita International Airport",
      price: 330000,
      duration: 120,
      provider: "Air Busan",
      description: "Direct flight from Busan to Tokyo",
    },
  });

  // Seoul to Osaka (air)
  await prisma.transportation.create({
    data: {
      destinationId: osaka.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "Kansai International Airport",
      price: 340000,
      duration: 120,
      provider: "Korean Air",
      description: "Direct flight from Seoul to Osaka",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: osaka.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "Kansai International Airport",
      price: 310000,
      duration: 120,
      provider: "Jeju Air",
      description: "Budget airline flight from Seoul to Osaka",
    },
  });

  // Busan to Osaka (air)
  await prisma.transportation.create({
    data: {
      destinationId: osaka.id,
      departureId: busan.id,
      type: "flight",
      from: "Gimhae International Airport",
      to: "Kansai International Airport",
      price: 320000,
      duration: 90, // 1 hour 30 minutes
      provider: "Air Busan",
      description: "Direct flight from Busan to Osaka",
    },
  });

  // Seoul to Fukuoka (air)
  await prisma.transportation.create({
    data: {
      destinationId: fukuoka.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "Fukuoka Airport",
      price: 280000,
      duration: 90, // 1 hour 30 minutes
      provider: "Korean Air",
      description: "Direct flight from Seoul to Fukuoka",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: fukuoka.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "Fukuoka Airport",
      price: 250000,
      duration: 90,
      provider: "Jeju Air",
      description: "Budget airline flight from Seoul to Fukuoka",
    },
  });

  // Busan to Fukuoka (air and ferry)
  await prisma.transportation.create({
    data: {
      destinationId: fukuoka.id,
      departureId: busan.id,
      type: "flight",
      from: "Gimhae International Airport",
      to: "Fukuoka Airport",
      price: 270000,
      duration: 60, // 1 hour
      provider: "Air Busan",
      description: "Direct flight from Busan to Fukuoka",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: fukuoka.id,
      departureId: busan.id,
      type: "ferry",
      from: "Busan Port",
      to: "Hakata Port",
      price: 120000,
      duration: 180, // 3 hours
      provider: "JR Kyushu Jet Ferry",
      description: "High-speed ferry from Busan to Fukuoka",
    },
  });

  // Seoul to Hokkaido (air)
  await prisma.transportation.create({
    data: {
      destinationId: hokkaido.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "New Chitose Airport",
      price: 400000,
      duration: 150, // 2 hours 30 minutes
      provider: "Korean Air",
      description: "Direct flight from Seoul to Sapporo",
    },
  });

  await prisma.transportation.create({
    data: {
      destinationId: hokkaido.id,
      departureId: seoul.id,
      type: "flight",
      from: "Incheon International Airport",
      to: "New Chitose Airport",
      price: 380000,
      duration: 150,
      provider: "Asiana Airlines",
      description: "Direct flight from Seoul to Sapporo",
    },
  });

  // Busan to Hokkaido (air)
  await prisma.transportation.create({
    data: {
      destinationId: hokkaido.id,
      departureId: busan.id,
      type: "flight",
      from: "Gimhae International Airport",
      to: "New Chitose Airport",
      price: 390000,
      duration: 150,
      provider: "Korean Air",
      description: "Direct flight from Busan to Sapporo",
    },
  });

  // Generate embeddings for all content
  console.log("Generating embeddings...");

  // Destinations
  const destinations = [seoul, busan, jeju, tokyo, osaka, fukuoka, hokkaido];
  for (const dest of destinations) {
    const multilingualText = createMultilingualText(
      "destination",
      dest.name,
      dest.descriptionEn // Use English as base for embedding
    );
    await saveEmbedding(
      dest.id,
      "destination",
      multilingualText
    );
  }

  // Attractions
  const attractions = [
    gyeongbokgung,
    nSeoulTower,
    myeongdong,
    bukchon,
    haeundae,
    gwangandaegyo,
    jagalchi,
    gamcheon,
    hallasan,
    seongsan,
    manjanggul,
    jejuLoveland,
    tokyoTower,
    sensoji,
    shibuya,
    skytree,
    osakaCastle,
    dotonbori,
    usj,
    shinsekai,
    fukuokaTower,
    dazaifu,
    momochi,
    nakasu,
    clockTower,
    otaru,
    furano,
    shiroi,
  ];
  for (const attr of attractions) {
    const multilingualText = createMultilingualText(
      "attraction",
      attr.name,
      attr.descriptionEn, // Use English as base for embedding
      attr.category
    );
    await saveEmbedding(
      attr.id,
      "attraction",
      multilingualText
    );
  }

  // Events
  const events = [
    seoulFilmFestival,
    seoulFashionWeek,
    seoulLantern,
    busanFilmFestival,
    busanFireworks,
    jejuFireFestival,
    jejuMarathon,
    tokyoMarathon,
    pokemonPark,
    cherryBlossom,
    osakaCherryBlossom,
    osakaSummer,
    hakataGion,
    fukuokaAsia,
    sapporoSnow,
    furanoLavender,
  ];
  for (const event of events) {
    const multilingualText = createMultilingualText(
      "event",
      event.name,
      event.descriptionEn, // Use English as base for embedding
      event.category
    );
    await saveEmbedding(
      event.id,
      "event",
      multilingualText
    );
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
