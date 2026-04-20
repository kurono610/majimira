let player;
let gameState = 0; // 0: Loading, 1: Menu, 2: Playing
let currentText = "Loading Music...";
let score = 0;
let notes = [];
let startBtn;

// --- ノーツクラス ---
class Note {
    constructor(startTime) {
        this.startTime = startTime;
        this.isHit = false;
        this.x = width / 2;
        this.y = height / 2;
        this.size = 80;
        this.targetWindow = 1000;
    }
    update(pos) {
        let diff = this.startTime - pos;
        if (diff < -200) this.isHit = true;
    }
    display(pos) {
        let diff = this.startTime - pos;
        if (!this.isHit && diff < this.targetWindow && diff > -200) {
            push();
            translate(this.x, this.y);
            noStroke();
            fill(255, 100, 150, 200);
            ellipse(0, 0, this.size);
            let progress = map(diff, this.targetWindow, 0, 0, TWO_PI);
            noFill();
            stroke(0, 255, 255);
            strokeWeight(6);
            arc(0, 0, this.size + 20, this.size + 20, -HALF_PI, progress - HALF_PI);
            pop();
        }
    }
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    updateButtonPositions();

    player = new TextAliveApp.Player({
        app: { token: "KlwQ6tP7XMt0ooKO" },
        mediaElement: "#media"
    });

    player.addListener({
        onAppReady: (app) => {
            if (!app.managed) player.createFromSongUrl("https://www.youtube.com/watch?v=ygY2qObZv24");
        },
        onVideoReady: (v) => {
            notes = [];
            let w = v.firstWord;
            while (w) {
                notes.push(new Note(w.startTime));
                w = w.next;
            }
        },
        onTimerReady: () => {
            gameState = 1; // 準備完了でメニューへ
        },
        onTimeUpdate: (pos) => {
            const phrase = player.video.findPhrase(pos);
            currentText = phrase ? phrase.text : "";
        }
    });
}

function draw() {
    background(15, 15, 30);
    if (gameState === 0) drawLoading();
    else if (gameState === 1) drawMenu();
    else if (gameState === 2) drawGame();
}

function drawLoading() {
    fill(255); textAlign(CENTER, CENTER); textSize(24);
    text("Now Loading Music...", width / 2, height / 2);
}

function drawMenu() {
    fill(255); textAlign(CENTER, CENTER); textSize(40);
    text("RHYTHM GAME", width / 2, height * 0.35);

    let isHover = isMouseOver(startBtn);
    push();
    rectMode(CENTER);
    fill(isHover ? color(80, 200, 120) : color(40, 167, 69));
    noStroke();
    rect(startBtn.x, startBtn.y, startBtn.w, startBtn.h, 15);
    fill(255); textSize(28);
    text("START GAME", startBtn.x, startBtn.y);
    pop();
    if (isHover) cursor(HAND); else cursor(ARROW);
}

function drawGame() {
    const pos = player.timer.position;
    fill(255, 20); textAlign(CENTER, CENTER); textSize(width / 12);
    text(currentText, width / 2, height / 2);

    for (let n of notes) {
        n.update(pos);
        n.display(pos);
    }

    fill(255); textAlign(LEFT, TOP); textSize(20);
    text("SCORE: " + score, 20, 20);
}

function isMouseOver(btn) {
    return mouseX > btn.x - btn.w / 2 && mouseX < btn.x + btn.w / 2 &&
        mouseY > btn.y - btn.h / 2 && mouseY < btn.y + btn.h / 2;
}

function mousePressed() {
    if (gameState === 1 && isMouseOver(startBtn)) {
        gameState = 2; // ゲームへ移行
        if (player) player.requestPlay();
    } else if (gameState === 2) {
        let pos = player.timer.position;
        for (let n of notes) {
            if (!n.isHit) {
                let diff = abs(n.startTime - pos);
                if (diff < 150) {
                    n.isHit = true;
                    score += (diff < 50) ? 100 : 50;
                    break;
                }
            }
        }
    }
}

function updateButtonPositions() {
    startBtn = { x: width / 2, y: height / 2, w: 220, h: 70 };
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    updateButtonPositions();
}