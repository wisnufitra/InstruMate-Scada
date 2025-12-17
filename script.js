// --- CLOCK FUNCTION ---
function updateClock() {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString('id-ID');
}
setInterval(updateClock, 1000);
updateClock();

// --- TAB NAVIGATION ---
function switchTab(tabId) {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');
}

// --- CORE CALCULATIONS ---

// 1. SCALING CALCULATOR (Input -> PV)
const inputSignal = document.getElementById('input-signal');
const lrv = document.getElementById('lrv');
const urv = document.getElementById('urv');
const sigType = document.getElementById('signal-type');

function calcScaling() {
    const minRaw = parseFloat(sigType.value.split('-')[0]); // e.g., 4
    const maxRaw = parseFloat(sigType.value.split('-')[1]); // e.g., 20
    const rawVal = parseFloat(inputSignal.value);
    
    const minEng = parseFloat(lrv.value);
    const maxEng = parseFloat(urv.value);

    // Rumus Linear Interpolasi: Y = mX + c
    // PV = ((Input - InMin) / (InMax - InMin)) * (OutMax - OutMin) + OutMin
    
    const percentage = (rawVal - minRaw) / (maxRaw - minRaw);
    const pv = (percentage * (maxEng - minEng)) + minEng;

    // Update UI
    document.getElementById('result-pv').innerText = pv.toFixed(2);
    
    // Update Bar & Percent
    let displayPercent = percentage * 100;
    // Clamp bar between 0-100% visualization
    let barWidth = Math.min(Math.max(displayPercent, 0), 100);
    
    document.getElementById('pv-bar').style.width = barWidth + "%";
    document.getElementById('pv-percent').innerText = displayPercent.toFixed(1) + "%";
    
    // Ubah label unit
    const unit = sigType.value.includes('20') ? 'mA' : 'V';
    document.getElementById('unit-label').innerText = unit;
}

// Event Listeners Tab 1
[inputSignal, lrv, urv, sigType].forEach(el => el.addEventListener('input', calcScaling));


// 2. REVERSE CALCULATOR (PV -> Output)
const revLrv = document.getElementById('rev-lrv');
const revUrv = document.getElementById('rev-urv');
const revPv = document.getElementById('rev-pv');
const revType = document.getElementById('rev-type');

function calcReverse() {
    const minEng = parseFloat(revLrv.value);
    const maxEng = parseFloat(revUrv.value);
    const targetPv = parseFloat(revPv.value);
    
    const minRaw = parseFloat(revType.value.split('-')[0]);
    const maxRaw = parseFloat(revType.value.split('-')[1]);

    // Rumus Balik
    // Output = ((PV - InMin) / (InMax - InMin)) * (OutMax - OutMin) + OutMin
    
    const percentage = (targetPv - minEng) / (maxEng - minEng);
    const output = (percentage * (maxRaw - minRaw)) + minRaw;

    document.getElementById('rev-result').innerText = output.toFixed(2);
    document.getElementById('rev-unit').innerText = revType.value.includes('20') ? 'mA' : 'V';
}

// Event Listeners Tab 2
[revLrv, revUrv, revPv, revType].forEach(el => el.addEventListener('input', calcReverse));


// 3. CALIBRATION ERROR CHECKER
const calSpan = document.getElementById('cal-span');
const calLimit = document.getElementById('cal-limit');
const calStd = document.getElementById('cal-std');
const calUut = document.getElementById('cal-uut');

function calcError() {
    const std = parseFloat(calStd.value);
    const uut = parseFloat(calUut.value);
    const span = parseFloat(calSpan.value);
    const limit = parseFloat(calLimit.value);

    // Absolute Error
    const absErr = Math.abs(uut - std);
    // % Error Full Scale
    const percErr = (absErr / span) * 100;

    document.getElementById('res-abs').innerText = absErr.toFixed(2);
    document.getElementById('res-perc').innerText = percErr.toFixed(2) + "%";

    const badge = document.getElementById('cal-status');
    if (percErr <= limit) {
        badge.innerText = "PASS";
        badge.className = "status-badge status-pass";
    } else {
        badge.innerText = "FAIL";
        badge.className = "status-badge status-fail";
    }
}

// Event Listeners Tab 3
[calSpan, calLimit, calStd, calUut].forEach(el => el.addEventListener('input', calcError));

// Run initial calculations
calcScaling();
calcReverse();
calcError();