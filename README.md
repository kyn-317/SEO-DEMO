# Travel Search System (SEO Travel Demo RAG App)

A multilingual travel search system powered by AI-based RAG (Retrieval-Augmented Generation) technology. Search for destinations, attractions, events, and transportation options across multiple cities in South Korea and Japan.

## 🌍 Languages / 言語 / 언어

- [English](#english)
- [日本語](#日本語)
- [한국어](#한국어)

---

## English

### Overview

This is a demo RAG (Retrieval-Augmented Generation) application for travel search. The system supports natural language queries in English, Korean, and Japanese, allowing users to search for travel destinations, attractions, events, and transportation options.

### Features

- **Multilingual Support**: Full support for English, Korean, and Japanese
- **AI-Powered Search**: Semantic search using OpenAI embeddings
- **Natural Language Queries**: Ask questions in natural language (e.g., "Recommend places with cherry blossom festivals in April")
- **Comprehensive Data**: Search across destinations, attractions, events, and transportation
- **Database Viewer**: View and manage database contents
- **Workflow Search**: Intelligent travel planning with date, place, and event type matching

### Supported Cities

**South Korea:**
- Seoul (서울)
- Busan (부산)
- Jeju (제주)

**Japan:**
- Tokyo (東京)
- Osaka (大阪)
- Fukuoka (福岡)
- Hokkaido (北海道)

### Tech Stack

- **Framework**: Next.js 14
- **Database**: SQLite with Prisma ORM
- **AI/ML**: OpenAI (text-embedding-3-small, gpt-4o-mini)
- **Language Processing**: LangChain, LangGraph
- **Styling**: Tailwind CSS
- **Type Safety**: TypeScript

### Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd seopp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="file:./prisma/dev.db"
   OPENAI_API_KEY="your-openai-api-key-here"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Seed the database with initial data
   npm run db:seed
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Usage Guide

#### 1. Search Mode

**Normal Search:**
- Enter keywords like "Seoul Palace", "Tokyo Tower", etc.
- Use filters to narrow down by country, city, or category
- Results show similarity scores and related information

**Workflow Search (Natural Language):**
- Ask questions in natural language:
  - "Recommend places with cherry blossom festivals in April"
  - "How to get from Seoul to Tokyo"
  - "Show me festivals in Busan during November"
- The system will parse your query and provide recommendations

#### 2. Language Switching

- Click the language buttons (EN/KR/JP) in the top-right corner
- The entire interface and content will switch to your selected language
- Your preference is saved in localStorage

#### 3. Database Viewer

- Click "View Database" button on the main page
- View data from different tables:
  - Destinations
  - Attractions
  - Events
  - Transportations
  - Embeddings
- Clear embeddings table if needed (for re-seeding)

### Project Structure

```
seopp/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── db/           # Database viewer API
│   │   ├── search/       # Search API
│   │   └── workflow/     # Workflow search API
│   ├── db/               # Database viewer page
│   └── page.tsx          # Main search page
├── components/           # React components
├── contexts/            # React contexts (Language)
├── lib/                 # Utility libraries
│   ├── i18n.ts         # Internationalization helpers
│   └── prisma.ts       # Prisma client
├── prisma/             # Database schema and seed
│   ├── schema.prisma   # Database schema
│   └── seed.ts         # Seed data
├── services/           # Business logic
│   ├── embedding.ts    # Embedding generation
│   ├── nlp.ts          # Natural language processing
│   ├── search.ts       # Search functionality
│   └── workflow.ts     # Workflow search logic
├── translations/       # Translation files
└── types/             # TypeScript type definitions
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema to database
- `npm run db:seed` - Seed database with initial data

### Database Reset

To reset and reseed the database:

```bash
# Reset database (this will delete all data)
npx prisma db push --force-reset

# Reseed the database
npm run db:seed
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | SQLite database path | Yes |
| `OPENAI_API_KEY` | OpenAI API key for embeddings | Yes |

### Troubleshooting

**Database errors:**
- Make sure you've run `npm run db:generate` and `npm run db:push`
- Check that `prisma/dev.db` exists

**API errors:**
- Verify your OpenAI API key is correct
- Check your API quota/limits

**Language not switching:**
- Clear browser localStorage
- Check browser console for errors

### License

This project is for demonstration purposes.

---

## 日本語

### 概要

これは旅行検索用のデモRAG（Retrieval-Augmented Generation）アプリケーションです。英語、韓国語、日本語での自然言語クエリをサポートし、ユーザーが旅行先、観光地、イベント、交通手段を検索できます。

### 機能

- **多言語サポート**: 英語、韓国語、日本語の完全サポート
- **AI検索**: OpenAI埋め込みを使用したセマンティック検索
- **自然言語クエリ**: 自然言語で質問（例：「4月に桜祭りが開催される場所を推薦して」）
- **包括的なデータ**: 旅行先、観光地、イベント、交通手段を横断検索
- **データベースビューア**: データベースの内容を表示・管理
- **ワークフロー検索**: 日付、場所、イベントタイプに基づくインテリジェントな旅行計画

### 対応都市

**韓国:**
- ソウル（서울）
- 釜山（부산）
- 済州（제주）

**日本:**
- 東京
- 大阪
- 福岡
- 北海道

### 技術スタック

- **フレームワーク**: Next.js 14
- **データベース**: Prisma ORMを使用したSQLite
- **AI/ML**: OpenAI（text-embedding-3-small、gpt-4o-mini）
- **言語処理**: LangChain、LangGraph
- **スタイリング**: Tailwind CSS
- **型安全性**: TypeScript

### 前提条件

- Node.js 18以上
- npmまたはyarn
- OpenAI APIキー

### インストール

1. **リポジトリをクローン**
   ```bash
   git clone <repository-url>
   cd seopp
   ```

2. **依存関係をインストール**
   ```bash
   npm install
   ```

3. **環境変数を設定**
   ルートディレクトリに`.env`ファイルを作成:
   ```env
   DATABASE_URL="file:./prisma/dev.db"
   OPENAI_API_KEY="your-openai-api-key-here"
   ```

4. **データベースをセットアップ**
   ```bash
   # Prisma Clientを生成
   npm run db:generate
   
   # スキーマをデータベースにプッシュ
   npm run db:push
   
   # 初期データでデータベースをシード
   npm run db:seed
   ```

5. **開発サーバーを起動**
   ```bash
   npm run dev
   ```

6. **ブラウザを開く**
   [http://localhost:3000](http://localhost:3000)にアクセス

### 使用方法

#### 1. 検索モード

**通常検索:**
- 「Seoul Palace」「Tokyo Tower」などのキーワードを入力
- フィルターで国、都市、カテゴリを絞り込み
- 結果に類似度スコアと関連情報が表示されます

**ワークフロー検索（自然言語）:**
- 自然言語で質問:
  - 「4月に桜祭りが開催される場所を推薦して」
  - 「ソウルから東京への行き方」
  - 「11月に釜山で開催される祭りを見せて」
- システムがクエリを解析し、推奨を提供します

#### 2. 言語切り替え

- 右上の言語ボタン（EN/KR/JP）をクリック
- インターフェース全体とコンテンツが選択した言語に切り替わります
- 設定はlocalStorageに保存されます

#### 3. データベースビューア

- メインページの「DB確認」ボタンをクリック
- 異なるテーブルのデータを表示:
  - 旅行先
  - 観光地
  - イベント
  - 交通手段
  - 埋め込み
- 必要に応じて埋め込みテーブルをクリア（再シード用）

### プロジェクト構造

```
seopp/
├── app/                    # Next.jsアプリディレクトリ
│   ├── api/               # APIルート
│   │   ├── db/           # データベースビューアAPI
│   │   ├── search/       # 検索API
│   │   └── workflow/     # ワークフロー検索API
│   ├── db/               # データベースビューアページ
│   └── page.tsx          # メイン検索ページ
├── components/           # Reactコンポーネント
├── contexts/            # Reactコンテキスト（言語）
├── lib/                 # ユーティリティライブラリ
│   ├── i18n.ts         # 国際化ヘルパー
│   └── prisma.ts       # Prismaクライアント
├── prisma/             # データベーススキーマとシード
│   ├── schema.prisma   # データベーススキーマ
│   └── seed.ts         # シードデータ
├── services/           # ビジネスロジック
│   ├── embedding.ts    # 埋め込み生成
│   ├── nlp.ts          # 自然言語処理
│   ├── search.ts       # 検索機能
│   └── workflow.ts     # ワークフロー検索ロジック
├── translations/       # 翻訳ファイル
└── types/             # TypeScript型定義
```

### 利用可能なスクリプト

- `npm run dev` - 開発サーバーを起動
- `npm run build` - 本番用にビルド
- `npm run start` - 本番サーバーを起動
- `npm run lint` - ESLintを実行
- `npm run db:generate` - Prisma Clientを生成
- `npm run db:push` - スキーマをデータベースにプッシュ
- `npm run db:seed` - 初期データでデータベースをシード

### データベースリセット

データベースをリセットして再シードする場合:

```bash
# データベースをリセット（すべてのデータが削除されます）
npx prisma db push --force-reset

# データベースを再シード
npm run db:seed
```

### 環境変数

| 変数 | 説明 | 必須 |
|------|------|------|
| `DATABASE_URL` | SQLiteデータベースパス | はい |
| `OPENAI_API_KEY` | 埋め込み用のOpenAI APIキー | はい |

### トラブルシューティング

**データベースエラー:**
- `npm run db:generate`と`npm run db:push`を実行したことを確認
- `prisma/dev.db`が存在することを確認

**APIエラー:**
- OpenAI APIキーが正しいことを確認
- APIクォータ/制限を確認

**言語が切り替わらない:**
- ブラウザのlocalStorageをクリア
- ブラウザコンソールでエラーを確認

### ライセンス

このプロジェクトはデモンストレーション目的です。

---

## 한국어

### 개요

이것은 여행 검색을 위한 데모 RAG (Retrieval-Augmented Generation) 애플리케이션입니다. 영어, 한국어, 일본어로 자연어 쿼리를 지원하며, 사용자가 여행지, 관광지, 이벤트, 교통편을 검색할 수 있습니다.

### 주요 기능

- **다국어 지원**: 영어, 한국어, 일본어 완전 지원
- **AI 기반 검색**: OpenAI 임베딩을 사용한 의미 기반 검색
- **자연어 쿼리**: 자연어로 질문하기 (예: "4월에 벚꽃 축제가 열리는 곳 추천해줘")
- **포괄적인 데이터**: 여행지, 관광지, 이벤트, 교통편을 아우르는 검색
- **데이터베이스 뷰어**: 데이터베이스 내용을 확인하고 관리
- **워크플로우 검색**: 날짜, 장소, 이벤트 타입에 따른 지능형 여행 계획

### 지원 도시

**한국:**
- 서울
- 부산
- 제주

**일본:**
- 도쿄 (東京)
- 오사카 (大阪)
- 후쿠오카 (福岡)
- 홋카이도 (北海道)

### 기술 스택

- **프레임워크**: Next.js 14
- **데이터베이스**: Prisma ORM을 사용한 SQLite
- **AI/ML**: OpenAI (text-embedding-3-small, gpt-4o-mini)
- **언어 처리**: LangChain, LangGraph
- **스타일링**: Tailwind CSS
- **타입 안정성**: TypeScript

### 사전 요구사항

- Node.js 18 이상
- npm 또는 yarn
- OpenAI API 키

### 설치 방법

1. **저장소 클론**
   ```bash
   git clone <repository-url>
   cd seopp
   ```

2. **의존성 설치**
   ```bash
   npm install
   ```

3. **환경 변수 설정**
   루트 디렉토리에 `.env` 파일 생성:
   ```env
   DATABASE_URL="file:./prisma/dev.db"
   OPENAI_API_KEY="your-openai-api-key-here"
   ```

4. **데이터베이스 설정**
   ```bash
   # Prisma Client 생성
   npm run db:generate
   
   # 스키마를 데이터베이스에 푸시
   npm run db:push
   
   # 초기 데이터로 데이터베이스 시드
   npm run db:seed
   ```

5. **개발 서버 실행**
   ```bash
   npm run dev
   ```

6. **브라우저 열기**
   [http://localhost:3000](http://localhost:3000)로 이동

### 사용 가이드

#### 1. 검색 모드

**일반 검색:**
- "Seoul Palace", "Tokyo Tower" 등의 키워드 입력
- 필터로 국가, 도시, 카테고리 필터링
- 결과에 유사도 점수와 관련 정보 표시

**워크플로우 검색 (자연어):**
- 자연어로 질문하기:
  - "4월에 벚꽃 축제가 열리는 곳 추천해줘"
  - "서울에서 도쿄로 가는 방법"
  - "11월에 부산에서 열리는 축제 보여줘"
- 시스템이 쿼리를 파싱하여 추천 제공

#### 2. 언어 전환

- 우측 상단의 언어 버튼 (EN/KR/JP) 클릭
- 전체 인터페이스와 콘텐츠가 선택한 언어로 전환됩니다
- 설정은 localStorage에 저장됩니다

#### 3. 데이터베이스 뷰어

- 메인 페이지의 "DB 확인" 버튼 클릭
- 다양한 테이블의 데이터 확인:
  - 여행지
  - 관광지
  - 이벤트
  - 교통편
  - 임베딩
- 필요시 임베딩 테이블 초기화 (재시드용)

### 프로젝트 구조

```
seopp/
├── app/                    # Next.js 앱 디렉토리
│   ├── api/               # API 라우트
│   │   ├── db/           # 데이터베이스 뷰어 API
│   │   ├── search/       # 검색 API
│   │   └── workflow/     # 워크플로우 검색 API
│   ├── db/               # 데이터베이스 뷰어 페이지
│   └── page.tsx          # 메인 검색 페이지
├── components/           # React 컴포넌트
├── contexts/            # React 컨텍스트 (언어)
├── lib/                 # 유틸리티 라이브러리
│   ├── i18n.ts         # 국제화 헬퍼
│   └── prisma.ts       # Prisma 클라이언트
├── prisma/             # 데이터베이스 스키마와 시드
│   ├── schema.prisma   # 데이터베이스 스키마
│   └── seed.ts         # 시드 데이터
├── services/           # 비즈니스 로직
│   ├── embedding.ts    # 임베딩 생성
│   ├── nlp.ts          # 자연어 처리
│   ├── search.ts      # 검색 기능
│   └── workflow.ts     # 워크플로우 검색 로직
├── translations/       # 번역 파일
└── types/             # TypeScript 타입 정의
```

### 사용 가능한 스크립트

- `npm run dev` - 개발 서버 시작
- `npm run build` - 프로덕션 빌드
- `npm run start` - 프로덕션 서버 시작
- `npm run lint` - ESLint 실행
- `npm run db:generate` - Prisma Client 생성
- `npm run db:push` - 스키마를 데이터베이스에 푸시
- `npm run db:seed` - 초기 데이터로 데이터베이스 시드

### 데이터베이스 리셋

데이터베이스를 리셋하고 재시드하려면:

```bash
# 데이터베이스 리셋 (모든 데이터가 삭제됩니다)
npx prisma db push --force-reset

# 데이터베이스 재시드
npm run db:seed
```

### 환경 변수

| 변수 | 설명 | 필수 |
|------|------|------|
| `DATABASE_URL` | SQLite 데이터베이스 경로 | 예 |
| `OPENAI_API_KEY` | 임베딩용 OpenAI API 키 | 예 |

### 문제 해결

**데이터베이스 오류:**
- `npm run db:generate`와 `npm run db:push`를 실행했는지 확인
- `prisma/dev.db` 파일이 존재하는지 확인

**API 오류:**
- OpenAI API 키가 올바른지 확인
- API 할당량/제한 확인

**언어가 전환되지 않음:**
- 브라우저 localStorage 클리어
- 브라우저 콘솔에서 오류 확인

### 라이선스

이 프로젝트는 데모 목적입니다.

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Contact

For questions or issues, please open an issue on the repository.
