const audioFile = document.getElementById("audioFile");
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const visualizer = document.getElementById("visualizer");
const canvasContext = visualizer.getContext('2d');

let audioContext;
let audioBufferLength;
let audioArray;
let audioAnalyser;
let source;
let audio = new Audio;

audioFile.addEventListener('change', (e) => {
    const file = e.target.files[0];

    if (file) {
        audio.src = URL.createObjectURL(file);
        audio.load();
        setUpAudio();
    }
});

function setUpAudio() {
    audioContext = new(window.AudioContext || window.webkitAudioContext)();
    audioAnalyser = audioContext.createAnalyser();
    audioAnalyser.fftSize = 512;
    source = audioContext.createMediaElementSource(audio);

    source.connect(audioAnalyser);
    audioAnalyser.connect(audioContext.destination);

    audioBufferLength = audioAnalyser.frequencyBinCount;
    audioArray = new Uint8Array(audioBufferLength);
}

function generateVisualizeBar() {
    requestAnimationFrame(generateVisualizeBar);

    audioAnalyser.getByteFrequencyData(audioArray);

    canvasContext.fillStyle = "#000";
    canvasContext.fillRect(0, 0, visualizer.width, visualizer.height);

    const barWidth = (visualizer.width / audioBufferLength) * 2.5;

    let x = 0;
    for (let i = 0; i < audioBufferLength; i++) {
        const barHeight = audioArray[i];
        const r = barHeight + 25;
        const g = 250 * (i / audioBufferLength);
        const b = 150;
        canvasContext.fillStyle = `rgb(${r}, ${g},${b})`;
        canvasContext.fillRect(x, visualizer.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
    }
}

playBtn.addEventListener("click", () => {
    audio.play();
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
    generateVisualizeBar();
});
pauseBtn.addEventListener("click", () => {
    audio.pause();
});