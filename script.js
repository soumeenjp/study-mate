
function initStudyMate() {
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
  // タイマー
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
    if (!isRunning || startedAt === null) return seconds;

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
        .filter(card => card && typeof card.question === "string")
        .map(card => ({
          question: card.question,
          answer: typeof card.answer === "string" ? card.answer : "",
          tag: typeof card.tag === "string" ? card.tag : ""
        }))
    : [];

  let currentIndex = Number(savedData.currentIndex) || 0;
  currentIndex = cards.length
    ? Math.min(Math.max(currentIndex, 0), cards.length - 1)
    : 0;

  let selectedTag = "すべて";

  // =====================
  // チェックリストデータ
  // =====================

  let tasks = Array.isArray(savedData.tasks)
    ? savedData.tasks
        .filter(task => task && typeof task.text === "string")
        .map(task => ({
          text: task.text,
          status: ["〇", "△", "×"].includes(task.status)
            ? task.status
            : "〇",
          date: typeof task.date === "string" ? task.date : ""
        }))
    : [];

  // =====================
  // 保存
  // =====================

  function saveData() {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      seconds,
      startedAt,
      isRunning,
      cards,
      currentIndex,
      tasks
    }));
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

  const flashcardBanner = document.getElementById("flashcardBanner");
  const checklistBanner = document.getElementById("checklistBanner");
  const flashcardPage = document.getElementById("flashcardPage");
  const checklistPage = document.getElementById("checklistPage");

  let currentPage = "home";

  function showPage(page) {
    if (currentPage === page) page = "home";

    currentPage = page;
    flashcardPage.hidden = page !== "flashcard";
    checklistPage.hidden = page !== "checklist";

    flashcardBanner.classList.toggle("active", page === "flashcard");
    checklistBanner.classList.toggle("active", page === "checklist");
  }

  flashcardBanner.addEventListener("click", () => {
    showPage("flashcard");
  });

  checklistBanner.addEventListener("click", () => {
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

  // タグ入力欄を追加
  const tagInput = document.createElement("input");
  tagInput.type = "text";
  tagInput.id = "cardTag";
  tagInput.placeholder = "タグを入力（例：英語、化学）";
  answerInput.insertAdjacentElement("afterend", tagInput);

  // タグ一覧
  const tagArea = document.createElement("div");
  tagArea.id = "tagArea";
  tagInput.insertAdjacentElement("afterend", tagArea);

  function getTags() {
    return [...new Set(
      cards.map(card => card.tag).filter(tag => tag)
    )];
  }

  function renderTags() {
    tagArea.innerHTML = "";

    const tags = ["すべて", ...getTags()];

    tags.forEach(tag => {
      const button = document.createElement("button");
      button.className = "tag-button";
      button.textContent = tag;

      if (selectedTag === tag) {
        button.classList.add("selected");
      }

      button.addEventListener("click", () => {
        selectedTag = tag;
        renderTags();
        displayCard();
      });

      tagArea.appendChild(button);
    });
  }

  function getVisibleCards() {
    if (selectedTag === "すべて") return cards;

    return cards.filter(card => card.tag === selectedTag);
  }

  function displayCard() {
    const visibleCards = getVisibleCards();

    if (visibleCards.length === 0) {
      cardQuestion.textContent =
        cards.length === 0
          ? "カードを追加してね！"
          : "このタグのカードはありません";

      cardAnswer.hidden = true;
      cardCount.textContent = "表示カード：0枚";
      showAnswerButton.textContent = "答えを見る";
      return;
    }

    currentIndex = Math.min(currentIndex, visibleCards.length - 1);

    const card = visibleCards[currentIndex];

    cardQuestion.textContent = card.question;
    cardAnswer.textContent = card.answer;
    cardAnswer.hidden = true;

    showAnswerButton.textContent = "答えを見る";

    cardCount.textContent =
      "表示カード：" + visibleCards.length + "枚 / 全" + cards.length + "枚";
  }

  addCardButton.addEventListener("click", () => {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();
    const tag = tagInput.value.trim();

    if (!question || !answer) {
      alert("問題と答えを入力してね！");
      return;
    }

    cards.push({
      question,
      answer,
      tag
    });

    selectedTag = "すべて";
    currentIndex = cards.length - 1;

    questionInput.value = "";
    answerInput.value = "";
    tagInput.value = "";

    renderTags();
    displayCard();
    saveData();
  });

  showAnswerButton.addEventListener("click", () => {
    if (getVisibleCards().length === 0) return;

    cardAnswer.hidden = !cardAnswer.hidden;

    showAnswerButton.textContent =
      cardAnswer.hidden ? "答えを見る" : "答えを隠す";
  });

  nextCardButton.addEventListener("click", () => {
    const visibleCards = getVisibleCards();
    if (visibleCards.length === 0) return;

    currentIndex = (currentIndex + 1) % visibleCards.length;

    displayCard();
    saveData();
  });

  deleteCardButton.addEventListener("click", () => {
    const visibleCards = getVisibleCards();
    if (visibleCards.length === 0) return;

    if (!confirm("このカードを削除してもいい？")) return;

    const cardToDelete = visibleCards[currentIndex];
    const actualIndex = cards.indexOf(cardToDelete);

    cards.splice(actualIndex, 1);

    currentIndex = Math.min(
      currentIndex,
      Math.max(0, getVisibleCards().length - 1)
    );

    renderTags();
    displayCard();
    saveData();
  });

  renderTags();
  displayCard();

  // =====================
  // チェックリスト
  // =====================

  const taskInput = document.getElementById("taskInput");
  const addTaskButton = document.getElementById("addTask");
  const taskList = document.getElementById("taskList");
  const taskCount = document.getElementById("taskCount");

  // 日付入力欄を追加
  const dateInput = document.createElement("input");
  dateInput.type = "date";
  dateInput.id = "taskDate";
  dateInput.setAttribute("aria-label", "予定の日付");

  taskInput.insertAdjacentElement("afterend", dateInput);

  const statusOrder = ["〇", "△", "×"];

  function renderTasks() {
    taskList.innerHTML = "";

    // 日付が近い順。日付なしは最後に表示
    const sortedTasks = tasks
      .map((task, index) => ({ task, index }))
      .sort((a, b) => {
        if (!a.task.date && !b.task.date) return a.index - b.index;
        if (!a.task.date) return 1;
        if (!b.task.date) return -1;

        return a.task.date.localeCompare(b.task.date)
          || a.index - b.index;
      });

    sortedTasks.forEach(({ task, index }) => {
      const item = document.createElement("div");
      item.className = "task-item";

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const date = document.createElement("span");
      date.className = "task-date";
      date.textContent = task.date
        ? "予定日：" + task.date.replaceAll("-", "/")
        : "日付未設定";

      const actions = document.createElement("div");
      actions.className = "task-actions";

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

      statusButton.addEventListener("click", () => {
        const currentStatus = statusOrder.indexOf(task.status);
        task.status = statusOrder[(currentStatus + 1) % 3];

        updateStatusButton();
        saveData();
      });

      const deleteButton = document.createElement("button");
      deleteButton.className = "task-delete";
      deleteButton.textContent = "削除";

      deleteButton.addEventListener("click", () => {
        if (!confirm("この予定を削除してもいい？")) return;

        tasks.splice(index, 1);
        renderTasks();
        saveData();
      });

      actions.appendChild(statusButton);
      actions.appendChild(deleteButton);

      item.appendChild(text);
      item.appendChild(date);
      item.appendChild(actions);

      taskList.appendChild(item);
    });

    taskCount.textContent = "登録：" + tasks.length + "件";
  }

  addTaskButton.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const date = dateInput.value;

    if (!text) {
      alert("やることを入力してね！");
      return;
    }

    tasks.push({
      text,
      status: "〇",
      date
    });

    taskInput.value = "";
    dateInput.value = "";

    renderTasks();
    saveData();
  });

  renderTasks();

  saveData();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStudyMate);
} else {
  initStudyMate();
}
