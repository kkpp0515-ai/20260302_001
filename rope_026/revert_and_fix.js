const fs = require('fs');

const originalPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html';
const backupPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_bak.html';
const videoPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\bg_movie.mp4';

let html = fs.readFileSync(backupPath, 'utf-8');

// 1. Remove the "I cannot untie the knot" text by emptying the string
const knotTextRegex = /"text"\s*:\s*"I cannot untie the knot"/g;
html = html.replace(knotTextRegex, '"text":""');

// 2. Disable IQ text
const iqOpenRegex = /("iq"\s*:\s*\{\s*"type"\s*:\s*"json"\s*,\s*"value"\s*:\s*\{\s*)'open'\s*:\s*true/g;
html = html.replace(iqOpenRegex, '$1\'open\':false');

// 3. Make gameBg transparent (512x512)
const transparentPng512 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAFsSURBVHhe7cExAQAAAMKg9U9tCj+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/BgvFAAGg9u4rAAAAAElFTkSuQmCC";
const regexBg = /("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
html = html.replace(regexBg, `$1${transparentPng512}$2`);

// 4. Shrink game via Field of View
// "camera-fov":{"type":"number","value":30
html = html.replace(/"camera-fov"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*30/g, '"camera-fov":{"type":"number","value":45');

// 5. Move game lower via Camera Y
// "camera-pos-y":{"type":"number","value":36
html = html.replace(/"camera-pos-y"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*36/g, '"camera-pos-y":{"type":"number","value":46');

// 6. Inject video and standard transparent background style without scaling canvas
const videoBuffer = fs.readFileSync(videoPath);
const videoB64 = videoBuffer.toString('base64');
const videoDataUri = `data:video/mp4;base64,${videoB64}`;

const injection = `
<video id="bgVideo" autoplay loop muted playsinline style="position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); width:100vw; height:100vh; object-fit:contain; background-color:black; z-index:-999; pointer-events:none;">
    <source src="${videoDataUri}" type="video/mp4">
</video>
<style>
    body, html { background: transparent !important; }
    canvas { background: transparent !important; } /* No positioning overrides! */
</style>
</body>
`;
html = html.replace("</body>", injection);

fs.writeFileSync(originalPath, html, 'utf-8');
console.log("Game settings updated: texts removed, FOV increased, Camera moved, CSS hacks removed.");
