// 백엔드 서버 주소를 고정합니다.
// 이 프로젝트는 항상 Render 서버로 요청을 보냅니다.
const API_URL = "https://portfolio-auth-server.onrender.com";

const resultBox = document.querySelector("#resultBox");

// 결과 출력 함수
function showResult(data) {
  if (!resultBox) return;

  resultBox.textContent = JSON.stringify(data, null, 2);
}

// 토큰 가져오기
function getToken() {
  return localStorage.getItem("token");
}

// 토큰 저장하기
function setToken(token) {
  localStorage.setItem("token", token);
}

// 토큰 삭제하기
function clearToken() {
  localStorage.removeItem("token");
}

// 서버에 JSON 요청을 보내는 공통 함수
async function requestJSON(url, options) {
  const response = await fetch(url, options);

  // 서버 응답을 먼저 text로 받습니다.
  // 이유: 서버가 JSON이 아닌 오류 메시지를 보낼 수도 있기 때문입니다.
  const text = await response.text();

  let data;

  try {
    data = JSON.parse(text);
  } catch {
    data = {
      message: "서버 응답을 JSON으로 변환할 수 없습니다.",
      status: response.status,
      responseText: text,
    };
  }

  if (!response.ok) {
    throw data;
  }

  return data;
}

// 1. 회원가입
const registerBtn = document.querySelector("#registerBtn");

if (registerBtn) {
  registerBtn.addEventListener("click", async function () {
    const username = document.querySelector("#registerUsername").value.trim();
    const password = document.querySelector("#registerPassword").value.trim();
    const name = document.querySelector("#registerName").value.trim();

    if (!username || !password || !name) {
      showResult({
        message: "아이디, 비밀번호, 이름을 모두 입력하세요.",
      });
      return;
    }

    try {
      const data = await requestJSON(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
          name: name,
        }),
      });

      showResult(data);
    } catch (error) {
      showResult(error);
    }
  });
}

// 2. 로그인
const loginBtn = document.querySelector("#loginBtn");

if (loginBtn) {
  loginBtn.addEventListener("click", async function () {
    const username = document.querySelector("#loginUsername").value.trim();
    const password = document.querySelector("#loginPassword").value.trim();

    if (!username || !password) {
      showResult({
        message: "아이디와 비밀번호를 입력하세요.",
      });
      return;
    }

    try {
      const data = await requestJSON(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

      if (data.token) {
        setToken(data.token);
      }

      showResult(data);
    } catch (error) {
      showResult(error);
    }
  });
}

// 3. 내 정보 확인
const meBtn = document.querySelector("#meBtn");

if (meBtn) {
  meBtn.addEventListener("click", async function () {
    const token = getToken();

    if (!token) {
      showResult({
        message: "저장된 토큰이 없습니다. 먼저 로그인하세요.",
      });
      return;
    }

    try {
      const data = await requestJSON(`${API_URL}/api/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      showResult(data);
    } catch (error) {
      showResult(error);
    }
  });
}

// 4. 토큰 삭제
const logoutBtn = document.querySelector("#logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", function () {
    clearToken();

    showResult({
      message: "저장된 토큰을 삭제했습니다.",
    });
  });
}