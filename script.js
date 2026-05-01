const timerTab = document.getElementById('timerTab');
const forestTab = document.getElementById('forestTab');
const timerPage = document.getElementById('timerPage');
const forestPage = document.getElementById('forestPage');

const timeDisplay = document.getElementById('timeDisplay');
const timeInput = document.getElementById('timeInput');
const taskInput = document.getElementById('taskInput');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const statusMessage = document.getElementById('statusMessage');

const treeVisual = document.getElementById('treeVisual');
const treeStageText = document.getElementById('treeStageText');

const totalSessionsEl = document.getElementById('totalSessions');
const totalMinutesEl = document.getElementById('totalMinutes');
const forestGrid = document.getElementById('forestGrid');

const alarmSound = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');

let timerInterval;
let isRunning = false;
let totalTimeInSeconds = parseInt(timeInput.value) * 60;
let timeRemaining = totalTimeInSeconds;

let userData = JSON.parse(localStorage.getItem('pomodoroDataPro')) || {
  sessions: [],
  totalMinutes: 0
};

updateForestUI();
updateTimerDisplay();

timerTab.addEventListener('click', () => {
  timerPage.classList.add('active-page');
  forestPage.classList.remove('active-page');
  timerTab.classList.add('active'); forestTab.classList.remove('active');
});

forestTab.addEventListener('click', () => {
  forestPage.classList.add('active-page');
  timerPage.classList.remove('active-page');
  forestTab.classList.add('active'); timerTab.classList.remove('active');
  updateForestUI();
});

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
timeInput.addEventListener('change', resetTimer);

function startTimer() {
  if (isRunning) return; 
  if (timeRemaining <= 0) resetTimer(); 
  
  isRunning = true;
  statusMessage.textContent = "Focusing...";
  statusMessage.style.color = "var(--primary-color)";
  
  timerInterval = setInterval(() => {
    timeRemaining--;
    updateTimerDisplay();
    updateTreeGrowth();

    if (timeRemaining <= 0) completeSession();
  }, 1000);
}

function pauseTimer() {
  if (!isRunning) return;
  clearInterval(timerInterval);
  isRunning = false;
  statusMessage.textContent = "Paused";
  statusMessage.style.color = "#ffb74d";
}

function resetTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  
  let minutes = parseInt(timeInput.value);
  if (isNaN(minutes) || minutes < 1) minutes = 1;
  
  totalTimeInSeconds = minutes * 60;
  timeRemaining = totalTimeInSeconds;
  
  updateTimerDisplay();
  updateTreeGrowth(); 
  statusMessage.textContent = "";
}

function updateTimerDisplay() {
  let minutes = Math.floor(timeRemaining / 60);
  let seconds = timeRemaining % 60;
  timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function getFinalTreeEmoji(minutes) {
  if (minutes <= 10) return "🍄";
  if (minutes <= 30) return "🌳";
  if (minutes <= 60) return "🌲";
  return "🌴";
}

function updateTreeGrowth() {
  let timeCompleted = totalTimeInSeconds - timeRemaining;
  let percentage = (timeCompleted / totalTimeInSeconds) * 100;
  let totalMins = parseInt(timeInput.value) || 1;
  
  let currentVisual = treeVisual.textContent;
  let newVisual = "🌱";
  let newText = "Seed Stage";

  if (percentage >= 80) {
    newVisual = getFinalTreeEmoji(totalMins);
    newText = "Full Grown";
  } else if (percentage >= 40) {
    newVisual = "🌿";
    newText = "Plant Stage";
  }

  if (currentVisual !== newVisual) {
    treeVisual.classList.add('pop-animation');
    setTimeout(() => {
      treeVisual.textContent = newVisual;
      treeStageText.textContent = newText;
      treeVisual.classList.remove('pop-animation');
    }, 150);
  }
}

function completeSession() {
  clearInterval(timerInterval);
  isRunning = false;
  statusMessage.textContent = "Session Completed! 🎉";
  
  alarmSound.play().catch(e => console.log("Sound error:", e));
  
  let minutesFocused = parseInt(timeInput.value);
  let taskName = taskInput.value.trim() || "Deep Work Session";
  let earnedEmoji = getFinalTreeEmoji(minutesFocused);
  
  userData.sessions.push({
    task: taskName,
    duration: minutesFocused,
    emoji: earnedEmoji
  });
  userData.totalMinutes += minutesFocused;
  
  localStorage.setItem('pomodoroDataPro', JSON.stringify(userData));
  
  setTimeout(() => {
    resetTimer();
    taskInput.value = "";
    statusMessage.textContent = "Ready for another session?";
  }, 4000);
}

function updateForestUI() {
  totalSessionsEl.textContent = userData.sessions.length;
  totalMinutesEl.textContent = `${userData.totalMinutes} min`;
  
  forestGrid.innerHTML = ""; 
  
  for (let i = userData.sessions.length - 1; i >= 0; i--) {
    let session = userData.sessions[i];
    
    let card = document.createElement('div');
    card.className = 'session-card';
    
    card.innerHTML = `
      <div class="tree-icon">${session.emoji}</div>
      <div class="session-info">
        <h4>${session.task}</h4>
        <p>${session.duration} Minutes</p>
      </div>
    `;
    
    forestGrid.appendChild(card);
  }
}
