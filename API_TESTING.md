# API 테스트 가이드

## 1. 개발 서버 실행

```bash
npm run dev
```

서버는 기본적으로 `http://localhost:3000`에서 실행됩니다.

## 2. Postman으로 테스트하기

### POST 요청 (권장)

**엔드포인트**: `http://localhost:3000/api/workflow`

**Method**: `POST`

**Headers**:
```
Content-Type: application/json
```

#### 방법 1: 자연어 쿼리 (새로운 기능)

**Body** (raw JSON):
```json
{
  "query": "4월에 벚꽃 축제가 있는 곳을 조사해줘"
}
```

**다른 자연어 예제들**:
```json
{
  "query": "5월에 불꽃놀이가 있는 도시 추천해줘"
}
```

```json
{
  "query": "Tokyo에서 열리는 festival 정보 알려줘"
}
```

```json
{
  "query": "Seoul에서 출발해서 cherry blossom 볼 수 있는 곳"
}
```

#### 방법 2: 구조화된 쿼리 (기존 방식)

**Body** (raw JSON):
```json
{
  "date": "2024-04-15",
  "place": "Tokyo",
  "preferredEventType": "festival",
  "departureCity": "Seoul"
}
```

**예제 요청들**:

1. **모든 필드 포함**:
```json
{
  "date": "2024-04-15",
  "place": "Tokyo",
  "preferredEventType": "festival",
  "departureCity": "Seoul"
}
```

2. **장소만 지정**:
```json
{
  "place": "Seoul"
}
```

3. **날짜와 이벤트 타입만**:
```json
{
  "date": "2024-05-01",
  "preferredEventType": "cherry_blossom"
}
```

4. **빈 요청 (모든 목적지 반환)**:
```json
{}
```

### GET 요청

#### 방법 1: 자연어 쿼리

**엔드포인트**: `http://localhost:3000/api/workflow?query=4월에 벚꽃 축제가 있는 곳을 조사해줘`

**Method**: `GET`

**Query Parameters**:
- `query`: 자연어 쿼리 (한국어 또는 영어)

**예제 URL들**:
- `http://localhost:3000/api/workflow?query=5월에 불꽃놀이가 있는 도시`
- `http://localhost:3000/api/workflow?query=Tokyo에서 열리는 festival`
- `http://localhost:3000/api/workflow?query=Seoul에서 출발해서 cherry blossom 볼 수 있는 곳`

#### 방법 2: 구조화된 쿼리 파라미터

**엔드포인트**: `http://localhost:3000/api/workflow?date=2024-04-15&place=Tokyo&preferredEventType=festival&departureCity=Seoul`

**Method**: `GET`

**Query Parameters**:
- `date`: 날짜 (ISO 형식, 예: 2024-04-15)
- `place`: 장소 (예: Tokyo, Seoul, Busan)
- `preferredEventType`: 선호 이벤트 타입 (예: festival, concert, exhibition, fireworks, cherry_blossom)
- `departureCity`: 출발 도시 (예: Seoul)

**예제 URL들**:
- `http://localhost:3000/api/workflow?place=Tokyo`
- `http://localhost:3000/api/workflow?date=2024-04-15&preferredEventType=festival`
- `http://localhost:3000/api/workflow?place=Seoul&departureCity=Busan`

## 3. cURL로 테스트하기

### POST 요청 - 자연어 쿼리
```bash
curl -X POST http://localhost:3000/api/workflow \
  -H "Content-Type: application/json" \
  -d '{"query": "4월에 벚꽃 축제가 있는 곳을 조사해줘"}'
```

### POST 요청 - 구조화된 쿼리
```bash
curl -X POST http://localhost:3000/api/workflow \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2024-04-15",
    "place": "Tokyo",
    "preferredEventType": "festival",
    "departureCity": "Seoul"
  }'
```

### GET 요청 - 자연어 쿼리
```bash
curl "http://localhost:3000/api/workflow?query=5월에%20불꽃놀이가%20있는%20도시"
```

### GET 요청 - 구조화된 쿼리
```bash
curl "http://localhost:3000/api/workflow?place=Tokyo&preferredEventType=festival"
```

## 4. 예상 응답 형식

```json
{
  "recommendations": [
    {
      "destination": {
        "id": "dest-4",
        "name": "Tokyo",
        "country": "Japan",
        "city": "Tokyo",
        "description": "Beautiful destination in Japan, known for its rich culture and attractions.",
        "imageUrl": "https://example.com/images/tokyo.jpg",
        "createdAt": "2024-12-24T...",
        "updatedAt": "2024-12-24T..."
      },
      "events": [
        {
          "id": "event-dest-4-festival-0",
          "destinationId": "dest-4",
          "name": "Spring Festival in dest-4",
          "description": "Join us for the amazing Spring Festival event.",
          "startDate": "2024-12-24T...",
          "endDate": "2024-12-27T...",
          "category": "festival",
          "price": 45,
          "location": "Main Square",
          "imageUrl": "https://example.com/images/events/festival.jpg",
          "createdAt": "2024-12-24T...",
          "updatedAt": "2024-12-24T..."
        }
      ],
      "transportations": [
        {
          "id": "trans-Seoul-Tokyo-flight",
          "destinationId": "dest-4",
          "departureId": null,
          "type": "flight",
          "from": "Seoul",
          "to": "Tokyo",
          "price": 200,
          "duration": 120,
          "provider": "Korean Air",
          "description": "flight from Seoul to Tokyo",
          "createdAt": "2024-12-24T...",
          "updatedAt": "2024-12-24T..."
        }
      ],
      "attractions": [
        {
          "id": "attr-dest-4-landmark-0",
          "destinationId": "dest-4",
          "name": "Famous Tower in dest-4",
          "description": "Visit the amazing Famous Tower in this destination.",
          "category": "landmark",
          "address": "landmark Street 1",
          "openingHours": "09:00 - 18:00",
          "price": 15,
          "imageUrl": "https://example.com/images/attractions/landmark.jpg",
          "rating": 4.5,
          "createdAt": "2024-12-24T...",
          "updatedAt": "2024-12-24T..."
        }
      ],
      "score": 1.0
    }
  ],
  "total": 1,
  "query": {
    "date": "2024-04-15",
    "place": "Tokyo",
    "preferredEventType": "festival",
    "departureCity": "Seoul"
  }
}
```

## 5. 가능한 도시 목록

- **한국**: Seoul, Busan, Jeju
- **일본**: Tokyo, Osaka, Kyoto, Fukuoka, Hokkaido (Sapporo)

## 6. 가능한 이벤트 타입

- `festival`: 축제, 페스티벌
- `concert`: 콘서트
- `exhibition`: 전시회, 전시
- `fireworks`: 불꽃놀이, 불꽃축제
- `cherry_blossom`: 벚꽃, 벚꽃축제, 사쿠라, cherry blossom, sakura

## 7. 자연어 쿼리 예제

### 한국어 예제
- "4월에 벚꽃 축제가 있는 곳을 조사해줘"
- "5월에 불꽃놀이가 있는 도시 추천해줘"
- "Seoul에서 출발해서 cherry blossom 볼 수 있는 곳"
- "Tokyo에서 열리는 festival 정보 알려줘"
- "3월에 전시회가 있는 여행지"
- "Busan에서 콘서트가 열리는 날짜"

### 영어 예제
- "Find places with cherry blossom festivals in April"
- "Cities with fireworks in May"
- "Festivals in Tokyo starting from Seoul"
- "Exhibitions in March"

### 자연어 처리 기능
- 월 이름 자동 변환: "4월" → "2024-04-01" (현재 연도 기준)
- 이벤트 타입 자동 매핑: "벚꽃 축제" → "cherry_blossom"
- 도시 이름 인식: "도쿄", "Tokyo" 모두 인식
- 부분 정보 처리: 장소를 지정하지 않아도 이벤트 타입만으로 검색 가능

## 7. 트러블슈팅

### 서버가 실행되지 않는 경우
```bash
npm run dev
```

### 포트가 이미 사용 중인 경우
Next.js가 자동으로 다른 포트(3001, 3002 등)를 사용합니다. 콘솔에서 실제 포트를 확인하세요.

### CORS 오류가 발생하는 경우
Next.js API 라우트는 기본적으로 CORS를 지원합니다. 브라우저에서 직접 테스트할 수도 있습니다.

### 응답이 느린 경우
현재는 더미 데이터를 반환하므로 빠르게 응답해야 합니다. 만약 느리다면 서버 로그를 확인하세요.

