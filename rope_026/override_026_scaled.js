const fs = require('fs');

const originalPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html';
const backupPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_bak.html';
const videoPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\bg_movie.mp4';

let html = fs.readFileSync(backupPath, 'utf-8');

// 512x512 transparent PNG
const transparentPng512 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAFsSURBVHhe7cExAQAAAMKg9U9tCj+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/BgvFAAGg9u4rAAAAAElFTkSuQmCC";
const regexBg = /("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
html = html.replace(regexBg, `$1${transparentPng512}$2`);

// Replace font size 130 to 45 (just as a backup, though resizing canvas makes everything smaller naturally)
const regex130 = /("DRAG_TO_UNTIE":\{"text":"[^"]+","fontFamily":"[^"]+","fontSize":)\d+(,"fill":"[^"]+","lineJoin":"round","miterLimit":0,"stroke":"[^"]+","strokeThickness":)\d+/g;
html = html.replace(regex130, '$145$213');

// Video injection
const videoBuffer = fs.readFileSync(videoPath);
const videoB64 = videoBuffer.toString('base64');
const videoDataUri = `data:video/mp4;base64,${videoB64}`;

const injection = `
<video id="bgVideo" autoplay loop muted playsinline style="position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); width:100vw; height:100vh; object-fit:contain; background-color:black; z-index:-999; pointer-events:none;">
    <source src="${videoDataUri}" type="video/mp4">
</video>
<style>
    body, html { background: transparent !important; }
    canvas { 
        max-width: 80vw !important; 
        max-height: 80vh !important; 
        margin: auto !important; 
        position: absolute !important; 
        top: 0 !important; 
        bottom: 0 !important; 
        left: 0 !important; 
        right: 0 !important; 
    }
</style>
</body>
`;
html = html.replace("</body>", injection);

fs.writeFileSync(originalPath, html, 'utf-8');
console.log("Canvas resized and 512x512 transparent PNG applied.");
