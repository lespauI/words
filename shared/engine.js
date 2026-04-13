function showScreen(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
        screens[i].className = screens[i].className.replace(/ active/g, '').replace(/^active/, '');
    }
    var el = document.getElementById('screen-' + id);
    if (el) el.className += ' active';
}

function shuffle(arr) {
    var a = arr.slice(0);
    for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
    }
    return a;
}

function addClass(el, cls) {
    if ((' ' + el.className + ' ').indexOf(' ' + cls + ' ') === -1) {
        el.className += ' ' + cls;
    }
}

function removeClass(el, cls) {
    el.className = el.className
        .replace(new RegExp('(^|\\s)' + cls + '(\\s|$)', 'g'), ' ')
        .replace(/\s+/g, ' ')
        .replace(/^\s|\s$/g, '');
}

function repeatStr(str, n) {
    var result = '';
    for (var i = 0; i < n; i++) result += str;
    return result;
}

function calcStars(score, total) {
    var pct = score / total;
    if (pct >= 0.9) return 3;
    if (pct >= 0.7) return 2;
    if (pct >= 0.5) return 1;
    return 0;
}

function spawnConfetti() {
    var container = document.getElementById('confetti-container');
    if (!container) return;
    container.innerHTML = '';
    var colors = ['#a29bfe', '#6c5ce7', '#fdcb6e', '#00b894', '#e74c3c', '#74b9ff', '#fd79a8', '#55efc4'];
    for (var i = 0; i < 80; i++) {
        var c = document.createElement('div');
        c.className = 'confetti';
        c.style.left = Math.random() * 100 + '%';
        c.style.background = colors[Math.floor(Math.random() * colors.length)];
        c.style.width = (8 + Math.random() * 10) + 'px';
        c.style.height = (8 + Math.random() * 10) + 'px';
        c.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
        var dur = (2 + Math.random() * 3) + 's';
        var del = (Math.random() * 2) + 's';
        c.style.webkitAnimationDuration = dur;
        c.style.animationDuration = dur;
        c.style.webkitAnimationDelay = del;
        c.style.animationDelay = del;
        container.appendChild(c);
    }
    setTimeout(function() { if (container) container.innerHTML = ''; }, 6000);
}

function getTotalStars(gameState) {
    var total = 0;
    var keys = Object.keys(gameState.levels);
    for (var i = 0; i < keys.length; i++) {
        total += gameState.levels[keys[i]].stars;
    }
    return total;
}

function loadState(storageKey, levelsArr) {
    try {
        var s = JSON.parse(localStorage.getItem(storageKey));
        if (s && s.levels) return s;
    } catch(e) {}
    var levels = {};
    for (var i = 0; i < levelsArr.length; i++) {
        levels[levelsArr[i].id] = { stars: 0, unlocked: i === 0 };
    }
    return { levels: levels };
}

function saveState(storageKey, gameState) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(gameState));
    } catch(e) {}
}

function renderMap(levelsArr, gameState, startLevelFn) {
    var container = document.getElementById('map-path');
    if (!container) return;
    container.innerHTML = '';
    var maxStars = levelsArr.length * 3;
    var total = getTotalStars(gameState);
    var badge = document.getElementById('total-stars-badge');
    if (badge) badge.textContent = '\u2B50 ' + total + ' / ' + maxStars;

    for (var i = 0; i < levelsArr.length; i++) {
        var level = levelsArr[i];
        var ls = gameState.levels[level.id];
        var isCompleted = ls.stars > 0;
        var isUnlocked = ls.unlocked;
        var isCurrent = isUnlocked && !isCompleted;

        if (i > 0) {
            var conn = document.createElement('div');
            conn.className = 'map-connector' + (gameState.levels[levelsArr[i - 1].id].stars > 0 ? ' done' : '');
            container.appendChild(conn);
        }

        var node = document.createElement('div');
        node.className = 'map-node';
        if (level.isFinal) addClass(node, 'final-node');
        if (!isUnlocked) addClass(node, 'locked');
        else if (isCompleted) addClass(node, 'completed');
        else if (isCurrent) addClass(node, 'current');

        var starsHtml = isCompleted
            ? repeatStr('\u2B50', ls.stars) + repeatStr('\u2606', 3 - ls.stars)
            : (isUnlocked ? '\u2606\u2606\u2606' : '\uD83D\uDD12');

        node.innerHTML =
            '<div class="node-icon">' + level.icon + '</div>' +
            '<div class="node-info">' +
                '<div class="node-title">' + level.title + '</div>' +
                '<div class="node-desc">' + level.desc + '</div>' +
            '</div>' +
            '<div class="node-stars">' + starsHtml + '</div>';

        if (isUnlocked && startLevelFn) {
            (function(lv) {
                node.addEventListener('click', function() {
                    ensureAudio();
                    sndClick();
                    startLevelFn(lv);
                });
            })(level);
        }

        container.appendChild(node);
    }
}

function showVictory(levelsArr, gameState) {
    var total = getTotalStars(gameState);
    var max = levelsArr.length * 3;
    var starsEl = document.getElementById('victory-stars');
    var scoreEl = document.getElementById('victory-score');
    if (starsEl) starsEl.textContent = '\u2B50 ' + total + ' / ' + max;
    if (scoreEl) scoreEl.textContent = '\u0412\u0441\u0435 \u0443\u0440\u043e\u0432\u043d\u0438 \u043f\u0440\u043e\u0439\u0434\u0435\u043d\u044b!';
    showScreen('victory');
    sndVictory();
    spawnConfetti();
}

function showResult(opts) {
    var stars = opts.stars;
    var currentLevel = opts.currentLevel;
    var gameState = opts.gameState;
    var levelsArr = opts.LEVELS;
    var storageKey = opts.storageKey;
    var scoreText = opts.scoreText;
    var msgs = opts.msgs || [
        '\u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439 \u0435\u0449\u0451 \u0440\u0430\u0437\u043e\u043a!',
        '\u041d\u0435\u043f\u043b\u043e\u0445\u043e! \u0422\u044b \u043c\u043e\u0436\u0435\u0448\u044c \u043b\u0443\u0447\u0448\u0435!',
        '\u0417\u0434\u043e\u0440\u043e\u0432\u043e! \u041f\u043e\u0447\u0442\u0438 \u043e\u0442\u043b\u0438\u0447\u043d\u043e!',
        '\u0422\u044b \u0441\u0443\u043f\u0435\u0440! \u041c\u043e\u043b\u043e\u0434\u0435\u0446!'
    ];

    var prevStars = gameState.levels[currentLevel.id].stars;
    if (stars > prevStars) {
        gameState.levels[currentLevel.id].stars = stars;
    }

    if (stars > 0) {
        var idx = -1;
        for (var i = 0; i < levelsArr.length; i++) {
            if (levelsArr[i].id === currentLevel.id) { idx = i; break; }
        }
        if (idx >= 0 && idx < levelsArr.length - 1) {
            gameState.levels[levelsArr[idx + 1].id].unlocked = true;
        }
    }

    saveState(storageKey, gameState);

    var allDone = true;
    for (var k = 0; k < levelsArr.length; k++) {
        if (gameState.levels[levelsArr[k].id].stars === 0) { allDone = false; break; }
    }
    if (allDone) {
        showVictory(levelsArr, gameState);
        return;
    }

    var icons = ['\uD83D\uDE22', '\uD83D\uDE42', '\uD83D\uDE0A', '\uD83D\uDE03'];
    var iconEl = document.getElementById('result-icon');
    var titleEl = document.getElementById('result-title');
    var starsEl = document.getElementById('result-stars');
    var scoreEl = document.getElementById('result-score');
    var msgEl = document.getElementById('result-msg');
    var pbEl = document.getElementById('progress-bar');

    if (iconEl) iconEl.textContent = icons[stars];
    if (titleEl) titleEl.textContent = currentLevel.title;
    if (starsEl) starsEl.textContent = repeatStr('\u2B50', stars) + repeatStr('\u2606', 3 - stars);
    if (scoreEl) scoreEl.textContent = scoreText;
    if (msgEl) msgEl.textContent = msgs[stars];
    if (pbEl) pbEl.style.width = '100%';

    showScreen('result');

    if (stars > 0) sndStar();
    if (stars === 3) spawnConfetti();
}

function startLevel(level, newRoundFn) {
    var titleEl = document.getElementById('level-title');
    if (titleEl) titleEl.textContent = level.icon + ' ' + level.title;
    showScreen('game');
    sndLevelStart();
    if (newRoundFn) newRoundFn();
}
