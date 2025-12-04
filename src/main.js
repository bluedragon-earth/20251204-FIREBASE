// Chatbot 및 그림 그리기 기능

const API_KEY = import.meta.env.VITE_CHATGPT_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// 상태 관리
let chatState = {
  conversationHistory: [],
  turnCount: 0,
  maxTurns: 7,
  minTurns: 3,
  isWaitingForResponse: false,
  isDrawingPhase: false,
};

// 그림 그리기 상태
let drawingState = {
  canvas: null,
  ctx: null,
  isDrawing: false,
  lastX: 0,
  lastY: 0,
  drawHistory: [],
};

// 초기 시스템 프롬프트
const SYSTEM_PROMPT = `너는 친절한 학생 상담 챗봇이야. 중고등학생들의 하루 학교생활을 들어주고 공감하는 역할을 해.
- 학생의 감정과 경험에 공감하며 따뜻하게 대응해
- 학생이 충분히 자신의 마음을 표현하도록 격려해
- 한두 문장으로 간단하면서도 따뜻하게 응답해
- 질문을 통해 학생이 더 깊이 생각하도록 도와줘
- 너무 길게 응답하지 말고 간결하게 대화해`;

/**
 * Chatbot 초기화
 */
export function initChat() {
  resetChatState();
  const chatMessages = document.getElementById('chatMessages');
  chatMessages.innerHTML = '';

  // 첫 인사말
  const welcomeMessage = {
    role: 'assistant',
    content: '안녕! 👋 오늘 하루 학교생활은 어땠어? 편하게 이야기해줄래?',
  };

  displayMessage(welcomeMessage);
  chatState.conversationHistory.push(welcomeMessage);
}

/**
 * 채팅 상태 초기화
 */
function resetChatState() {
  chatState = {
    conversationHistory: [],
    turnCount: 0,
    maxTurns: 7,
    minTurns: 3,
    isWaitingForResponse: false,
    isDrawingPhase: false,
  };
}

/**
 * 메시지 전송
 */
export async function sendMessage() {
  if (chatState.isWaitingForResponse || chatState.isDrawingPhase) {
    return;
  }

  const userInput = document.getElementById('userInput');
  const message = userInput.value.trim();

  if (!message) {
    alert('메시지를 입력해주세요.');
    return;
  }

  // 사용자 메시지 표시
  const userMessage = {
    role: 'user',
    content: message,
  };

  displayMessage(userMessage);
  chatState.conversationHistory.push(userMessage);
  chatState.turnCount++;

  // 턴 카운트 업데이트
  updateTurnCount();

  // 입력창 초기화
  userInput.value = '';
  userInput.focus();

  // 봇 응답 대기
  chatState.isWaitingForResponse = true;
  const loadingMsg = addLoadingMessage();

  try {
    const response = await getChatGPTResponse();
    loadingMsg.remove();

    const botMessage = {
      role: 'assistant',
      content: response,
    };

    displayMessage(botMessage);
    chatState.conversationHistory.push(botMessage);

    // 턴 카운트 업데이트
    updateTurnCount();

    // 최소 턴수 도달 후 끝내기 버튼 표시
    if (chatState.turnCount >= chatState.minTurns * 2) {
      document.getElementById('endChatBtn').style.display = 'block';
    }
  } catch (error) {
    loadingMsg.remove();
    console.error('API 요청 오류:', error);
    const errorMsg = {
      role: 'assistant',
      content: '죄송해. 서버에 문제가 있는 것 같아. 다시 시도해 줄래?',
    };
    displayMessage(errorMsg);
    chatState.conversationHistory.push(errorMsg);
  }

  chatState.isWaitingForResponse = false;
}

/**
 * ChatGPT API 호출
 */
async function getChatGPTResponse() {
  if (!API_KEY) {
    throw new Error('ChatGPT API Key가 설정되지 않았습니다. .env.local 파일을 확인하세요.');
  }

  // 시스템 메시지 포함
  const messages = [
    {
      role: 'system',
      content: SYSTEM_PROMPT,
    },
    ...chatState.conversationHistory,
  ];

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: messages,
      max_tokens: 150,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`API 오류: ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

/**
 * 메시지 표시
 */
function displayMessage(message) {
  const chatMessages = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message ${message.role}`;

  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  contentDiv.textContent = message.content;

  messageDiv.appendChild(contentDiv);
  chatMessages.appendChild(messageDiv);

  // 자동 스크롤
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * 로딩 메시지 추가
 */
function addLoadingMessage() {
  const chatMessages = document.getElementById('chatMessages');
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'chat-message assistant loading';

  const dotDiv = document.createElement('div');
  dotDiv.className = 'typing-indicator';
  dotDiv.innerHTML = '<span></span><span></span><span></span>';

  loadingDiv.appendChild(dotDiv);
  chatMessages.appendChild(loadingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  return loadingDiv;
}

/**
 * 턴 카운트 업데이트
 */
function updateTurnCount() {
  const userTurns = Math.ceil(chatState.turnCount / 2);
  document.getElementById('turnCount').textContent = userTurns;
}

/**
 * 대화 끝내기
 */
export function endChat() {
  if (chatState.turnCount < chatState.minTurns * 2) {
    alert(`최소 ${chatState.minTurns}턴의 대화가 필요합니다. (현재: ${Math.ceil(chatState.turnCount / 2)}턴)`);
    return;
  }

  if (chatState.turnCount > chatState.maxTurns * 2) {
    alert(`최대 ${chatState.maxTurns}턴까지만 대화할 수 있습니다.`);
    return;
  }

  // 채팅 섹션 숨기기
  document.getElementById('chatSection').style.display = 'none';

  // 그림 그리기 섹션 표시
  document.getElementById('drawingSection').style.display = 'block';
  chatState.isDrawingPhase = true;

  // 캔버스 초기화
  initDrawing();
}

/**
 * 그림 그리기 초기화
 */
export function initDrawing() {
  drawingState.canvas = document.getElementById('drawingCanvas');
  drawingState.ctx = drawingState.canvas.getContext('2d');

  // 캔버스 배경을 흰색으로 설정
  drawingState.ctx.fillStyle = '#FFFFFF';
  drawingState.ctx.fillRect(0, 0, drawingState.canvas.width, drawingState.canvas.height);

  // 초기 상태 저장
  saveDrawingState();

  // 마우스 이벤트 리스너
  drawingState.canvas.addEventListener('mousedown', startDrawing);
  drawingState.canvas.addEventListener('mousemove', draw);
  drawingState.canvas.addEventListener('mouseup', stopDrawing);
  drawingState.canvas.addEventListener('mouseout', stopDrawing);

  // 터치 이벤트 리스너 (모바일 지원)
  drawingState.canvas.addEventListener('touchstart', handleTouchStart);
  drawingState.canvas.addEventListener('touchmove', handleTouchMove);
  drawingState.canvas.addEventListener('touchend', stopDrawing);
}

/**
 * 그리기 시작
 */
function startDrawing(e) {
  drawingState.isDrawing = true;
  const rect = drawingState.canvas.getBoundingClientRect();
  drawingState.lastX = e.clientX - rect.left;
  drawingState.lastY = e.clientY - rect.top;
}

/**
 * 그리기 중
 */
function draw(e) {
  if (!drawingState.isDrawing) return;

  const rect = drawingState.canvas.getBoundingClientRect();
  const currentX = e.clientX - rect.left;
  const currentY = e.clientY - rect.top;

  const brushSize = document.getElementById('brushSize').value;
  const brushColor = document.getElementById('brushColor').value;

  drawingState.ctx.strokeStyle = brushColor;
  drawingState.ctx.lineWidth = brushSize;
  drawingState.ctx.lineCap = 'round';
  drawingState.ctx.lineJoin = 'round';

  drawingState.ctx.beginPath();
  drawingState.ctx.moveTo(drawingState.lastX, drawingState.lastY);
  drawingState.ctx.lineTo(currentX, currentY);
  drawingState.ctx.stroke();

  drawingState.lastX = currentX;
  drawingState.lastY = currentY;
}

/**
 * 그리기 종료
 */
function stopDrawing() {
  if (drawingState.isDrawing) {
    drawingState.isDrawing = false;
    saveDrawingState();
  }
}

/**
 * 터치 이벤트 시작
 */
function handleTouchStart(e) {
  e.preventDefault();
  const touch = e.touches[0];
  const rect = drawingState.canvas.getBoundingClientRect();
  drawingState.lastX = touch.clientX - rect.left;
  drawingState.lastY = touch.clientY - rect.top;
  drawingState.isDrawing = true;
}

/**
 * 터치 이벤트 이동
 */
function handleTouchMove(e) {
  e.preventDefault();
  if (!drawingState.isDrawing) return;

  const touch = e.touches[0];
  const rect = drawingState.canvas.getBoundingClientRect();
  const currentX = touch.clientX - rect.left;
  const currentY = touch.clientY - rect.top;

  const brushSize = document.getElementById('brushSize').value;
  const brushColor = document.getElementById('brushColor').value;

  drawingState.ctx.strokeStyle = brushColor;
  drawingState.ctx.lineWidth = brushSize;
  drawingState.ctx.lineCap = 'round';
  drawingState.ctx.lineJoin = 'round';

  drawingState.ctx.beginPath();
  drawingState.ctx.moveTo(drawingState.lastX, drawingState.lastY);
  drawingState.ctx.lineTo(currentX, currentY);
  drawingState.ctx.stroke();

  drawingState.lastX = currentX;
  drawingState.lastY = currentY;
}

/**
 * 드로잉 상태 저장 (실행 취소용)
 */
function saveDrawingState() {
  const imageData = drawingState.ctx.getImageData(
    0,
    0,
    drawingState.canvas.width,
    drawingState.canvas.height
  );
  drawingState.drawHistory.push(imageData);
}

/**
 * 캔버스 초기화
 */
export function clearCanvas() {
  drawingState.ctx.fillStyle = '#FFFFFF';
  drawingState.ctx.fillRect(0, 0, drawingState.canvas.width, drawingState.canvas.height);
  drawingState.drawHistory = [];
  saveDrawingState();
}

/**
 * 실행 취소
 */
export function undoDrawing() {
  if (drawingState.drawHistory.length > 1) {
    drawingState.drawHistory.pop();
    const previousState = drawingState.drawHistory[drawingState.drawHistory.length - 1];
    drawingState.ctx.putImageData(previousState, 0, 0);
  }
}

/**
 * 그림 제출
 */
export function submitDrawing() {
  // 캔버스 이미지를 데이터 URL로 변환
  const drawingImage = drawingState.canvas.toDataURL('image/png');

  // 채팅 내용 정리
  const chatContent = chatState.conversationHistory
    .map((msg) => `${msg.role === 'user' ? '학생' : '챗봇'}: ${msg.content}`)
    .join('\n\n');

  // 로컬 스토리지에 임시 저장 (Firebase 전송 전)
  const activityData = {
    timestamp: new Date().toISOString(),
    chatHistory: chatState.conversationHistory,
    chatContent: chatContent,
    drawing: drawingImage,
    turnCount: Math.ceil(chatState.turnCount / 2),
  };

  localStorage.setItem('studentActivity', JSON.stringify(activityData));

  alert('✅ 작업이 저장되었습니다!\n다음에 Firebase로 전송됩니다.');

  // 로그 출력 (개발용)
  console.log('제출된 활동 데이터:', activityData);

  // 메인 페이지로 이동
  window.location.href = './student.html';
}

/**
 * 그림 그리기에서 채팅으로 돌아가기
 */
export function backToChat() {
  if (confirm('정말 돌아가시겠습니까? 그린 그림은 저장되지 않습니다.')) {
    document.getElementById('drawingSection').style.display = 'none';
    document.getElementById('chatSection').style.display = 'block';
    chatState.isDrawingPhase = false;
  }
}

/**
 * 메인 페이지로 돌아가기
 */
export function goBack() {
  if (chatState.isDrawingPhase) {
    if (confirm('지금까지의 작업이 저장되지 않습니다. 정말 돌아가시겠습니까?')) {
      window.location.href = './student.html';
    }
  } else {
    window.location.href = './student.html';
  }
}
