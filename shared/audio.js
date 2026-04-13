var AudioCtx = window.AudioContext || window.webkitAudioContext;
var audioCtx = null;
var soundEnabled = true;

function ensureAudio() {
    if (!audioCtx && AudioCtx) audioCtx = new AudioCtx();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, duration, type, vol) {
    if (!soundEnabled || !audioCtx) return;
    try {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol || 0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(0);
        osc.stop(audioCtx.currentTime + duration);
    } catch(e) {}
}

function sndCorrect() {
    playTone(523, 0.12, 'sine', 0.25);
    setTimeout(function() { playTone(659, 0.12, 'sine', 0.25); }, 80);
    setTimeout(function() { playTone(784, 0.2, 'sine', 0.25); }, 160);
}

function sndWrong() {
    playTone(300, 0.15, 'square', 0.15);
    setTimeout(function() { playTone(250, 0.25, 'square', 0.12); }, 120);
}

function sndClick() {
    playTone(880, 0.06, 'sine', 0.12);
}

function sndStar() {
    var notes = [523, 659, 784, 1047];
    for (var i = 0; i < notes.length; i++) {
        (function(n, delay) {
            setTimeout(function() { playTone(n, 0.2, 'sine', 0.2); }, delay);
        })(notes[i], i * 120);
    }
}

function sndVictory() {
    var notes = [523, 659, 784, 880, 1047, 1175, 1319, 1568];
    for (var i = 0; i < notes.length; i++) {
        (function(n, delay) {
            setTimeout(function() { playTone(n, 0.25, 'triangle', 0.2); }, delay);
        })(notes[i], i * 100);
    }
}

function sndLevelStart() {
    playTone(440, 0.1, 'sine', 0.15);
    setTimeout(function() { playTone(554, 0.1, 'sine', 0.15); }, 80);
    setTimeout(function() { playTone(659, 0.15, 'sine', 0.18); }, 160);
}
