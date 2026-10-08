const fs = require('fs');

const outputPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_video.html';
let html = fs.readFileSync(outputPath, 'utf-8');

// Add pointer-events: none to the video
if (html.includes('z-index:-999;"') && !html.includes('pointer-events:none;')) {
    html = html.replace('z-index:-999;"', 'z-index:-999; pointer-events:none;"');
}

// Replace all occurrences of 130
const regex130 = /("DRAG_TO_UNTIE":\{"text":"[^"]+","fontFamily":"[^"]+","fontSize":)130(,"fill":"[^"]+","lineJoin":"round","miterLimit":0,"stroke":"[^"]+","strokeThickness":)23/g;
html = html.replace(regex130, '$145$28');

// Replace all occurrences of 75
const regex75 = /("DRAG_TO_UNTIE":\{"text":"[^"]+","fontFamily":"[^"]+","fontSize":)75(,"fill":"[^"]+","lineJoin":"round","miterLimit":0,"stroke":"[^"]+","strokeThickness":)13/g;
html = html.replace(regex75, '$145$28');

fs.writeFileSync(outputPath, html, 'utf-8');
console.log("Updated 026_video.html for pointer-events and font size.");
