const fs = require('fs');

const path = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html';
let html = fs.readFileSync(path, 'utf-8');

// 1. Expand raycast background plane to 100x100 so all outer ropes can be touched
const bgRegex = /"game-bg"\s*:\s*\{\s*"type"\s*:\s*"json"\s*,\s*"value"\s*:\s*\{\s*"w"\s*:\s*[0-9.]+\s*,\s*"h"\s*:\s*[0-9.]+/g;
html = html.replace(bgRegex, '"game-bg":{"type":"json","value":{"w":100,"h":100');

// 2. Disable redirects by requiring an impossible number of clicks and timeout
const timeoutRegex = /"redirect-timeout"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/g;
html = html.replace(timeoutRegex, '"redirect-timeout":{"type":"number","value":99999');

const clicksRegex = /"redirect-clicks"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/g;
html = html.replace(clicksRegex, '"redirect-clicks":{"type":"number","value":99999');

// 3. Make timer and buttons invisible using transparent 1x1 png
const transparent1x1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// Replace time.png
const timePngRegex = /("time\.png"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
html = html.replace(timePngRegex, `$1${transparent1x1}$2`);

// Replace button.png
const buttonPngRegex = /("button\.png"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
html = html.replace(buttonPngRegex, `$1${transparent1x1}$2`);

// Replace cta-bg.png
const ctaBgRegex = /("cta-bg\.png"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
html = html.replace(ctaBgRegex, `$1${transparent1x1}$2`);

// Set PLAY and CLAIM string to empty to avoid floating text
const playTextRegex = /"PLAY"\s*:\s*\{\s*"text"\s*:\s*"PLAY"/g;
html = html.replace(playTextRegex, '"PLAY":{"text":""');

const claimTextRegex = /"CLAIM"\s*:\s*\{\s*"text"\s*:\s*"CLAIM"/g;
html = html.replace(claimTextRegex, '"CLAIM":{"text":""');

const timeoutTextRegex = /"01:00"/g;
html = html.replace(timeoutTextRegex, '""');

// 4. Set auto-redirect boolean to false just in case
const redirectBoolRegex = /"auto-redirect"\s*:\s*\{\s*"type"\s*:\s*"boolean"\s*,\s*"value"\s*:\s*true/g;
html = html.replace(redirectBoolRegex, '"auto-redirect":{"type":"boolean","value":false');

fs.writeFileSync(path, html, 'utf-8');
console.log("Applied final raycast expansion and stripped out all CTA / Timer UI.");
