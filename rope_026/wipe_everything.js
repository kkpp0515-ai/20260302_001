const fs = require('fs');

const originalPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html';
const backupPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_bak.html';
const videoPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\bg_movie.mp4';

let html = fs.readFileSync(backupPath, 'utf-8');

// 1. Remove the "I cannot untie the knot" text by emptying the string
const knotTextRegex = /"text"\s*:\s*"I cannot untie the knot"/gi;
html = html.replace(knotTextRegex, '"text":""');

// 2. Disable IQ text
const iqOpenRegex = /"iq"\s*:\s*\{\s*"type"\s*:\s*"json"\s*,\s*"value"\s*:\s*\{\s*'open'\s*:\s*true/gi;
html = html.replace(iqOpenRegex, '"iq":{"type":"json","value":{\'open\':false');
html = html.replace(`"iq":{\n\t\t\t\t\t"type":"json",\n\t\t\t\t\t"value":{\n\t\t\t\t\t\t'open':true,`, `"iq":{\n\t\t\t\t\t"type":"json",\n\t\t\t\t\t"value":{\n\t\t\t\t\t\t'open':false,`);

// 3. Size gameBg to 14.5 x 14.2 to cover raycast without giant shadow
const bgRegex = /"game-bg"\s*:\s*\{\s*"type"\s*:\s*"json"\s*,\s*"value"\s*:\s*\{\s*"w"\s*:\s*8\.5\s*,\s*"h"\s*:\s*8\.2/gi;
html = html.replace(bgRegex, '"game-bg":{"type":"json","value":{"w":14.5,"h":14.2');

// Make gameBg transparent (512x512)
const transparentPng512 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAFsSURBVHhe7cExAQAAAMKg9U9tCj+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/BgvFAAGg9u4rAAAAAElFTkSuQmCC";
html = html.replace(/("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/gi, `$1${transparentPng512}$2`);

// 4. Shrink game & camera pos
html = html.replace(/"camera-fov"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*30/gi, '"camera-fov":{"type":"number","value":45');
html = html.replace(/"camera-pos-y"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*36/gi, '"camera-pos-y":{"type":"number","value":46');

// 5. Disable redirects and timer configs
html = html.replace(/"redirect-timeout"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/gi, '"redirect-timeout":{"type":"number","value":99999');
html = html.replace(/"redirect-clicks"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/gi, '"redirect-clicks":{"type":"number","value":99999');
html = html.replace(/"auto-redirect"\s*:\s*\{\s*"type"\s*:\s*"boolean"\s*,\s*"value"\s*:\s*true/gi, '"auto-redirect":{"type":"boolean","value":false');
html = html.replace(/"gameplay-timeout"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/gi, '"gameplay-timeout":{"type":"number","value":0');

// 6. Delete ALL UI icon stuff
const transparent1x1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
function replaceImageUrl(imageKey) {
    const r = new RegExp(\`("\${imageKey}"\\\\s*:\\s*\\{[^}]*"url"\\s*:\\s*")data:image\\/[^;]+;base64,[^"]+(")\`, "gi");
    html = html.replace(r, \`$1\${transparent1x1}$2\`);
}
['logotype', 'logo.png', 'time.png', 'timer-clock', 'timer', 'button.png', 'cta-bg.png', 'button-play', 'button-download', 'button-yellow', 'banner-icon'].forEach(replaceImageUrl);

// Nullify strings & hide text
html = html.replace(/"PLAY"\s*:\s*\{\s*"text"\s*:\s*"PLAY"/gi, '"PLAY":{"text":""');
html = html.replace(/"CLAIM"\s*:\s*\{\s*"text"\s*:\s*"CLAIM"/gi, '"CLAIM":{"text":""');
html = html.replace(/"01:00"/g, '""');

// Set TIMER_TEXT font size to 0 to make it invisible
html = html.replace(/("TIMER_TEXT"\s*:\s*\{[^}]*"fontSize"\s*:\s*)\d+/gi, '$10');

// 7. Inject video
const videoBuffer = fs.readFileSync(videoPath);
const videoB64 = videoBuffer.toString('base64');
const videoDataUri = \`data:video/mp4;base64,\${videoB64}\`;

const injection = \`
<video id="bgVideo" autoplay loop muted playsinline style="position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); width:100vw; height:100vh; object-fit:contain; background-color:black; z-index:-999; pointer-events:none;">
    <source src="\${videoDataUri}" type="video/mp4">
</video>
<style>
    body, html { background: transparent !important; }
    canvas { background: transparent !important; }
</style>
</body>
\`;
html = html.replace("</body>", injection);

fs.writeFileSync(originalPath, html, 'utf-8');
console.log("Completely purged timer UI, text, and scaled properly.");
