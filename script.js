

function initStudyMate() {

  // =====================
  // セーブ機能
  // =====================

  const SAVE_KEY = "studyMateSave";

  function loadData() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    } catch (error) {
      return {};
    }
  }

  let savedData = loadData();

  // =====================
  // 勉強タイマー
  // =====================

  let seconds = Math.max(0, Number(savedData.seconds) || 0);

  let startedAt = Number.isFinite(savedData.startedAt)
    ? savedData.startedAt
    : null;

  let isRunning = savedData.isRunning === true && startedAt !== null;

  let timerId = null;

  const timeDisplay = document.getElementById("time");
  const startButton = document.getElementById("start");
  const stopButton = document.getElementById("stop");
  const resetButton = document.getElementById("reset");

  function getCurrentSeconds() {
    if (!isRunning || startedAt === null) {
      return seconds;
    }

    return seconds + Math.max(
      0,
      Math.floor((Date.now() - startedAt) / 1000)
    );
  }

  function updateTime() {
    const total = getCurrentSeconds();

    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;

    timeDisplay.textContent =
      String(hours).padStart(2, "0") + ":" +
      String(minutes).padStart(2, "0") + ":" +
      String(secs).padStart(2, "0");
  }

  // =====================
  // 暗記帳データ
  // =====================

  let cards = Array.isArray(savedData.cards)
    ? savedData.cards
    : [];

  let currentIndex = Number(savedData.currentIndex) || 0;

  if (cards.length > 0) {
    currentIndex = Math.min(
      Math.max(currentIndex, 0),
      cards.length - 1
    );
  } else {
    currentIndex = 0;
  }

  // =====================
  // チェックリストデータ
  // =====================

  let tasks = Array.isArray(savedData.tasks)
    ? savedData.tasks
    : [];

  // 古いデータや不正な状態を補正
  tasks = tasks
    .filter(task => task && typeof task.text === "string")
    .map(task => ({
      text: task.text,
      status: ["〇", "△", "×"].includes(task.status)
        ? task.status
        : "〇"
    }));

  // =====================
  // すべてのデータを保存
  // =====================

  function saveData() {
    const data = {
      seconds: seconds,
      startedAt: startedAt,
      isRunning: isRunning,
      cards: cards,
      currentIndex: currentIndex,
      tasks: tasks
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  // =====================
  // タイマー操作
  // =====================

  function startTimer() {
    if (isRunning) return;

    startedAt = Date.now();
    isRunning = true;

    saveData();
    updateTime();

    timerId = setInterval(updateTime, 500);
  }

  function stopTimer() {
    if (!isRunning) return;

    seconds = getCurrentSeconds();
    startedAt = null;
    isRunning = false;

    clearInterval(timerId);
    timerId = null;

    updateTime();
    saveData();
  }

  function resetTimer() {
    clearInterval(timerId);
    timerId = null;

    seconds = 0;
    startedAt = null;
    isRunning = false;

    updateTime();
    saveData();
  }

  startButton.addEventListener("click", startTimer);
  stopButton.addEventListener("click", stopTimer);
  resetButton.addEventListener("click", resetTimer);

  document.addEventListener("visibilitychange", updateTime);

  window.addEventListener("pagehide", saveData);

  if (isRunning) {
    timerId = setInterval(updateTime, 500);
  }

  updateTime();

  // =====================
  // ページ切り替え
  // =====================

  const flashcardBanner =
    document.getElementById("flashcardBanner");

  const checklistBanner =
    document.getElementById("checklistBanner");

  const flashcardPage =
    document.getElementById("flashcardPage");

  const checklistPage =
    document.getElementById("checklistPage");

  let currentPage = "home";

  function showPage(page) {

    // 同じバナーをもう一度押すとホームに戻る
    if (currentPage === page) {
      page = "home";
    }

    currentPage = page;

    flashcardPage.hidden = page !== "flashcard";
    checklistPage.hidden = page !== "checklist";

    flashcardBanner.classList.toggle(
      "active",
      page === "flashcard"
    );

    checklistBanner.classList.toggle(
      "active",
      page === "checklist"
    );
  }

  flashcardBanner.addEventListener("click", function() {
    showPage("flashcard");
  });

  checklistBanner.addEventListener("click", function() {
    showPage("checklist");
  });

  // =====================
  // 暗記帳
  // =====================

  const questionInput = document.getElementById("question");
  const answerInput = document.getElementById("answer");
  const addCardButton = document.getElementById("addCard");
  const showAnswerButton = document.getElementById("showAnswer");
  const nextCardButton = document.getElementById("nextCard");
  const deleteCardButton = document.getElementById("deleteCard");

  const cardQuestion = document.getElementById("cardQuestion");
  const cardAnswer = document.getElementById("cardAnswer");
  const cardCount = document.getElementById("cardCount");

  function displayCard() {
    if (cards.length === 0) {
      cardQuestion.textContent = "カードを追加してね！";
      cardAnswer.hidden = true;
      cardCount.textContent = "登録カード：0枚";
      showAnswerButton.textContent = "答えを見る";
      return;
    }

    cardQuestion.textContent = cards[currentIndex].question;
    cardAnswer.textContent = cards[currentIndex].answer;

    cardAnswer.hidden = true;
    showAnswerButton.textContent = "答えを見る";

    cardCount.textContent =
      "登録カード：" + cards.length + "枚";
  }

  addCardButton.addEventListener("click", function() {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
      alert("問題と答えを入力してね！");
      return;
    }

    cards.push({
      question: question,
      answer: answer
    });

    currentIndex = cards.length - 1;

    questionInput.value = "";
    answerInput.value = "";

    displayCard();
    saveData();
  });

  showAnswerButton.addEventListener("click", function() {
    if (cards.length === 0) return;

    cardAnswer.hidden = !cardAnswer.hidden;

    showAnswerButton.textContent =
      cardAnswer.hidden ? "答えを見る" : "答えを隠す";
  });

  nextCardButton.addEventListener("click", function() {
    if (cards.length === 0) return;

    currentIndex = (currentIndex + 1) % cards.length;

    displayCard();
    saveData();
  });

  deleteCardButton.addEventListener("click", function() {
    if (cards.length === 0) return;

    if (!confirm("このカードを削除してもいい？")) {
      return;
    }

    cards.splice(currentIndex, 1);

    currentIndex = Math.min(
      currentIndex,
      Math.max(0, cards.length - 1)
    );

    displayCard();
    saveData();
  });

  displayCard();

  // =====================
  // チェックリスト
  // =====================

  const taskInput = document.getElementById("taskInput");
  const addTaskButton = document.getElementById("addTask");
  const taskList = document.getElementById("taskList");
  const taskCount = document.getElementById("taskCount");

  const statusOrder = ["〇", "△", "×"];

  function renderTasks() {

    taskList.innerHTML = "";

    tasks.forEach(function(task, index) {

      const item = document.createElement("div");
      item.className = "task-item";

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      // 状態ボタン
      const statusButton = document.createElement("button");
      statusButton.className = "task-status";

      function updateStatusButton() {
        statusButton.textContent = task.status;

        statusButton.classList.remove(
          "status-circle",
          "status-triangle",
          "status-cross"
        );

        if (task.status === "〇") {
          statusButton.classList.add("status-circle");
        } else if (task.status === "△") {
          statusButton.classList.add("status-triangle");
        } else {
          statusButton.classList.add("status-cross");
        }
      }

      updateStatusButton();

      statusButton.addEventListener("click", function() {

        const currentStatus =
          statusOrder.indexOf(task.status);

        task.status =
          statusOrder[(currentStatus + 1) % 3];

        updateStatusButton();
        saveData();
      });

      // 削除ボタン
      const deleteButton = document.createElement("button");
      deleteButton.className = "task-delete";
      deleteButton.textContent = "削除";
      deleteButton.setAttribute("aria-label", "予定を削除");

      deleteButton.addEventListener("click", function() {

        if (!confirm("この予定を削除してもいい？")) {
          return;
        }

        tasks.splice(index, 1);

        renderTasks();
        saveData();
      });

      item.appendChild(text);
      item.appendChild(statusButton);
      item.appendChild(deleteButton);

      taskList.appendChild(item);
    });

    taskCount.textContent =
      "登録：" + tasks.length + "件";
  }

  // 予定を追加
  addTaskButton.addEventListener("click", function() {

    const text = taskInput.value.trim();

    if (text === "") {
      alert("やることを入力してね！");
      return;
    }

    tasks.push({
      text: text,
      status: "〇"
    });

    taskInput.value = "";

    renderTasks();
    saveData();
  });

  renderTasks();

  // 初期状態を保存
  saveData();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStudyMate);
} else {
  initStudyMate();
}

