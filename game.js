<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Beta Game - Mobile Friendly</title>
<style>
html, body {
  margin:0;
  padding:0;
  font-family:sans-serif;
  height:100%;
  width:100%;
  background:#222;
  color:white;
  overflow:hidden;
  touch-action: manipulation;
}

#roundText, #timer, #message, #pointsText {
  text-align:center;
  font-size:18px;
  margin:5px;
}

.player-zone {
  position:absolute;
  width:50%;
  height:50%;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:18px;
  color:white;
  user-select:none;
  border-radius:0;
  transition: transform 0.2s;
}

#zoneRed { background:#FF4444; top:0; left:0; }
#zoneBlue { background:#4488FF; top:0; right:0; }
#zoneGreen { background:#44FF44; color:black; bottom:0; left:0; }
#zoneYellow { background:#FFFF44; color:black; bottom:0; right:0; }

.progress-bar {
  position:absolute;
  bottom:5px;
  left:5px;
  right:5px;
  height:12px;
  background:#555;
  border-radius:5px;
}
.progress-fill {
  height:100%;
  border-radius:5px;
  background:white;
  width:100%;
  transition: width 0.3s, background 0.3s;
}

#puzzleText {
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%, -50%);
  text-align:center;
  font-size:18px;
  min-height:50px;
}
#message {
  position:absolute;
  top:45%;
  left:50%;
  transform:translateX(-50%);
  font-size:16px;
  color:#FFD700;
  font-weight:bold;
  min-height:20px;
}
#timer, #roundText, #pointsText {
  position:absolute;
  width:100%;
}
#roundText { top:5px; }
#timer { top:25px; }
#pointsText { top:45px; text-align:center; }

button { display:none; } /* hide old buttons */
@media screen and (max-width: 600px){
  .player-zone { font-size:16px; }
  #puzzleText { font-size:16px; }
}
</style>
</head>
<body>

<div id="zoneRed" class="player-zone">Red
  <div class="progress-bar"><div id="barRed" class="progress-fill"></div></div>
</div>
<div id="zoneBlue" class="player-zone">Blue
  <div class="progress-bar"><div id="barBlue" class="progress-fill"></div></div>
</div>
<div id="zoneGreen" class="player-zone">Green
  <div class="progress-bar"><div id="barGreen" class="progress-fill"></div></div>
</div>
<div id="zoneYellow" class="player-zone">Yellow
  <div class="progress-bar"><div id="barYellow" class="progress-fill"></div></div>
</div>

<div id="puzzleText"></div>
<div id="message"></div>
<div id="roundText"></div>
<div id="timer"></div>
<div id="pointsText"></div>

<button id="startRoundBtn">Start Game</button>

<script>
// ===== VARIABLES =====
let playerPoints = [];
let playerNames = [];
let currentRound = 1;
const totalRounds = 20;
let chosenPlayer = -1;
let timerInterval;

// DOM ELEMENTS
const zones = [
  document.getElementById("zoneRed"),
  document.getElementById("zoneBlue"),
  document.getElementById("zoneGreen"),
  document.getElementById("zoneYellow")
];
const bars = [
  document.getElementById("barRed"),
  document.getElementById("barBlue"),
  document.getElementById("barGreen"),
  document.getElementById("barYellow")
];
const puzzleText = document.getElementById("puzzleText");
const pointsText = document.getElementById("pointsText");
const roundText = document.getElementById("roundText");
const startBtn = document.getElementById("startRoundBtn");
const messageText = document.getElementById("message");

// ===== INITIAL SETUP =====
function initGame(numPlayers){
  playerPoints = Array(numPlayers).fill(40);
  playerNames = zones.slice(0,numPlayers).map(z => z.innerText);
  currentRound = 1;
  updateUI();
  messageText.innerHTML = "";
  puzzleText.innerHTML = "";
}

// ===== UPDATE UI =====
function updateUI(){
  pointsText.innerHTML = "";
  for(let i=0; i<playerPoints.length; i++){
    let w = Math.max(playerPoints[i],0) * 2.5; // scale to width
    bars[i].style.width = w + "%";
    if(playerPoints[i] >= 30) bars[i].style.background="#44FF44";
    else if(playerPoints[i] >= 15) bars[i].style.background="#FFFF44";
    else bars[i].style.background="#FF4444";
    pointsText.innerHTML += playerNames[i]+": "+playerPoints[i]+"<br>";
  }
}

// ===== TIMER =====
function startTimer(seconds){
  let time = seconds;
  document.getElementById("timer").innerHTML = "Time: " + time;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    time--;
    document.getElementById("timer").innerHTML = "Time: " + time;
    if(time <= 0){
      clearInterval(timerInterval);
      handleWrong();
      updateUI();
      checkZero();
      nextRound();
    }
  }, 1000);
}

// ===== ROUND START =====
function startRound(){
  if(currentRound > totalRounds){ finalResults(); return; }
  roundText.innerHTML = "Round " + currentRound;
  messageText.innerHTML = "";
  
  let alive = playerPoints.map((p,i) => i).filter(i => playerPoints[i] > 0);
  chosenPlayer = alive[Math.floor(Math.random() * alive.length)];
  flashZone(chosenPlayer);

  // Generate simple addition question
  let a = Math.floor(Math.random() * 90) + 10;
  let b = Math.floor(Math.random() * 9) + 2;
  let correctAnswer = a + b;

  puzzleText.innerHTML = playerNames[chosenPlayer]+" is chosen!<br>What is "+a+" + "+b+"?";

  // Wait for player to tap their zone to answer
  zones[chosenPlayer].onclick = function(){
    let playerAnswer = prompt("Your answer:");
    zones[chosenPlayer].onclick = null;
    clearInterval(timerInterval);
    if(Number(playerAnswer) === correctAnswer){
      handleCorrect();
    } else {
      handleWrong();
    }
    updateUI();
    checkZero();
    nextRound();
  }

  startTimer(15);
}

// ===== FLASH ZONE =====
function flashZone(i){
  let z = zones[i];
  z.style.transform = "scale(1.3)";
  setTimeout(()=>{ z.style.transform = "scale(1)"; },400);
}

// ===== CORRECT / WRONG =====
function handleCorrect(){
  playerPoints[chosenPlayer] -= 2;
  if(playerPoints[chosenPlayer] < 0) playerPoints[chosenPlayer] = 0;
  messageText.innerHTML = playerNames[chosenPlayer]+" answered ✅ Correct!";
}

function handleWrong(){
  for(let i=0;i<playerPoints.length;i++){
    if(i !== chosenPlayer){
      playerPoints[i] -= 2;
      if(playerPoints[i] < 0) playerPoints[i] = 0;
    }
  }
  messageText.innerHTML = playerNames[chosenPlayer]+" ❌ Wrong!";
}

// ===== CHECK ZERO =====
function checkZero(){
  for(let i=0;i<playerPoints.length;i++){
    if(playerPoints[i] <= 0){
      messageText.innerHTML = playerNames[i]+" reached 0 points and instantly LOSER ❌!";
    }
  }
}

// ===== NEXT ROUND =====
function nextRound(){
  currentRound++;
  if(currentRound > totalRounds){ finalResults(); return; }
  setTimeout(startRound, 500); // short delay
}

// ===== FINAL RESULTS =====
function finalResults(){
  let result = "";
  for(let i=0;i<playerPoints.length;i++){
    result += playerNames[i]+": "+playerPoints[i];
    if(playerPoints[i] === 0) result += " ❌ LOSER!";
    result += "\n";
  }
  messageText.innerHTML = "Game Over! Check points below.";
  alert("Game Over!\n" + result);
}

// ===== START BUTTON =====
startBtn.onclick = function(){
  let numPlayers = prompt("How many players? (2-4)", "2");
  numPlayers = Math.min(Math.max(Number(numPlayers),2),4);
  initGame(numPlayers);
  startRound();
};
</script>
</body>
</html>