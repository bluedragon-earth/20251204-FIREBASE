# 마음이 피어나요 - 중고등학생용 사회정서학습 Web-app

## 📱 주요 기능

### 1. Google 로그인
- 안전한 사용자 인증

### 2. Chatbot과 대화하기
- ChatGPT 기반 AI 챗봇
- 학교생활에 대한 공감과 상담
- 최소 3턴, 최대 7턴 대화

### 3. 그림 그리기
- 하루의 감정을 그림으로 표현
- 펜 크기 및 색상 조절
- 실행 취소 기능 지원

### 4. 활동 제출
- 대화 기록과 그림을 한 번에 제출
- 교사 모니터링 가능

### 5. 교사 모니터링
- 학생 활동 현황 확인
- 학생별 대화 내용 및 그림 보기
- 피드백 작성

## 🛠️ 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Framework**: Vite
- **API**: OpenAI ChatGPT API
- **Database**: Firebase (예정)
- **Styling**: 따뜻한 색감의 커스텀 CSS

## 📂 프로젝트 구조

```
├── index.html              # 메인 랜딩 페이지
├── student.html            # 학생 활동 페이지
├── chat.html               # Chatbot & 그림 그리기 페이지
├── teacherMonitor.html     # 교사 모니터링 페이지
├── src/
│   ├── main.js             # Chatbot 및 그림 그리기 로직
│   ├── firebaseConfig.js   # Firebase 설정 (추후)
│   ├── admin.js            # 관리자 기능 (추후)
│   └── style.css           # 전체 스타일
├── public/                 # 정적 파일
└── vite.config.js          # Vite 설정
```

## 🚀 설치 및 실행

### 개발 환경 실행
```bash
npm install
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
npm run preview
```

## 🔐 환경 변수 설정

`.env.local` 파일을 생성하고 다음을 추가하세요:

```
VITE_CHATGPT_API_KEY=your-chatgpt-api-key-here
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

## 📝 사용 방법

1. **메인 페이지**에서 "학생으로 시작" 클릭
2. **학생 활동 페이지**에서 "대화 시작하기" 선택
3. **Chatbot과 대화** (최소 3턴)
4. **"대화 끝내기"** 버튼 클릭
5. **그림 그리기** (펜 선택, 색상 변경 등)
6. **"제출하기"** 클릭

## 🎨 디자인 특징

- 따뜻하고 친근한 색감 (주황색, 분홍색, 노랑색)
- 반응형 디자인 (모바일, 태블릿, PC)
- 부드러운 애니메이션 효과
- 접근성 고려

## 🔄 데이터 플로우

```
학생 입력
  ↓
Chatbot 응답 (GPT API)
  ↓
대화 종료
  ↓
그림 그리기
  ↓
제출 (Firebase)
  ↓
교사 모니터링
```

## 📊 향후 계획

- [ ] Firebase 연동 (데이터 저장)
- [ ] Google 로그인 구현
- [ ] 교사 피드백 시스템
- [ ] 학생별 활동 기록 조회
- [ ] 감정 분석 통계
- [ ] 푸시 알림 기능

## 📄 라이선스

MIT License

## 👨‍💻 개발자

- 프로젝트: 마음이 피어나요
- 목표: 중고등학생의 사회정서학습 지원
