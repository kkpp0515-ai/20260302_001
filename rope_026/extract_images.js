const fs = require('fs');

const backupPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_bak.html';

let html = fs.readFileSync(backupPath, 'utf-8');

// Extract logotype
const logotypeRegex = /"logotype"\s*:\s*\{[^}]*"url"\s*:\s*"data:image\/[^;]+;base64,([^"]+)"/;
const match = html.match(logotypeRegex);
if(match) {
    fs.writeFileSync('c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\logotype.png', Buffer.from(match[1], 'base64'));
    console.log("Extracted logotype.png");
}

const pinRegex = /"pin.png"\s*:\s*\{[^}]*"url"\s*:\s*"data:image\/[^;]+;base64,([^"]+)"/;
const pinMatch = html.match(pinRegex);
if(pinMatch) {
    fs.writeFileSync('c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\pin_extracted.png', Buffer.from(pinMatch[1], 'base64'));
    console.log("Extracted pin_extracted.png");
}
