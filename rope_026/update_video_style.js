const fs = require('fs');

const outputPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_video.html';

let html = fs.readFileSync(outputPath, 'utf-8');

// Replace the previous video style with one that fits the height of the browser
const oldStyleRegex = /position:fixed; top:0; left:0; width:100%; height:100%; object-fit:cover;/;
const newStyle = "position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); width:100vw; height:100vh; object-fit:contain; background-color:black;";

html = html.replace(oldStyleRegex, newStyle);

fs.writeFileSync(outputPath, html, 'utf-8');
console.log("Updated 026_video.html to make video fit vertically.");
