const fs = require('fs');

const outputPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_video.html';

let html = fs.readFileSync(outputPath, 'utf-8');

// The original pattern we want to replace
const targetStr = '"DRAG_TO_UNTIE":{"text":"I cannot untie the knot","fontFamily":"PlaypenSans","fontSize":130,"fill":"#ffffff","lineJoin":"round","miterLimit":0,"stroke":"#633519","strokeThickness":23';
const replacementStr = '"DRAG_TO_UNTIE":{"text":"I cannot untie the knot","fontFamily":"PlaypenSans","fontSize":75,"fill":"#ffffff","lineJoin":"round","miterLimit":0,"stroke":"#633519","strokeThickness":13';

if (html.includes(targetStr)) {
    html = html.replace(targetStr, replacementStr);
    fs.writeFileSync(outputPath, html, 'utf-8');
    console.log("Updated font size and stroke in 026_video.html.");
} else {
    console.log("Target string not found in 026_video.html");
}
