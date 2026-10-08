const fs = require('fs');

const originalPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html';
const backupPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_bak.html';
const videoPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\bg_movie.mp4';

// Backup if not already backed up
if (!fs.existsSync(backupPath)) {
    fs.copyFileSync(originalPath, backupPath);
}

// Read original
let html = fs.readFileSync(backupPath, 'utf-8');

// Replace gameBg url with transparent png
const transparentPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
const regexBg = /("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
html = html.replace(regexBg, `$1${transparentPng}$2`);

// Replace font size 130 to 45 or 35 (to be safe)
const regex130 = /("DRAG_TO_UNTIE":\{"text":"[^"]+","fontFamily":"[^"]+","fontSize":)\d+(,"fill":"[^"]+","lineJoin":"round","miterLimit":0,"stroke":"[^"]+","strokeThickness":)\d+/g;
html = html.replace(regex130, '$135$26');

// Inject video and style before </body>
const videoBuffer = fs.readFileSync(videoPath);
const videoB64 = videoBuffer.toString('base64');
const videoDataUri = `data:video/mp4;base64,${videoB64}`;

const injection = `
<video id="bgVideo" autoplay loop muted playsinline style="position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); width:100vw; height:100vh; object-fit:contain; background-color:black; z-index:-999; pointer-events:none;">
    <source src="${videoDataUri}" type="video/mp4">
</video>
<style>
    body, html { background: transparent !important; }
    canvas { background: transparent !important; pointer-events: auto !important; }
</style>
</body>
`;
html = html.replace("</body>", injection);

fs.writeFileSync(originalPath, html, 'utf-8');
console.log("Successfully patched and overwrote 026.html.");
