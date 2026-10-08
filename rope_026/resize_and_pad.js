const fs = require('fs');
const Jimp = require('jimp');

const originalPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html';
const backupPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_bak.html';
const videoPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\bg_movie.mp4';

async function processImage(base64Str) {
    let img = await Jimp.read(Buffer.from(base64Str, 'base64'));
    
    // Scale image down to 40% so it's much smaller (won't exceed video width)
    img.resize(Math.round(img.bitmap.width * 0.45), Math.round(img.bitmap.height * 0.45));
    
    // Create a new image that is 3x taller, keeping width, completely transparent
    let newImg = new Jimp(img.bitmap.width, img.bitmap.height * 3, 0x00000000);
    
    // Paste the scaled image at the very bottom
    newImg.blit(img, 0, newImg.bitmap.height - img.bitmap.height);
    
    const buffer = await newImg.getBufferAsync(Jimp.MIME_PNG);
    return buffer.toString('base64');
}

async function main() {
    let html = fs.readFileSync(backupPath, 'utf-8');

    // 1. Process logotype
    const logotypeRegex = /("logotype"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,([^"]+)(")/;
    const matchLogotype = html.match(logotypeRegex);
    if(matchLogotype) {
        console.log("Processing logotype...");
        const newBase64 = await processImage(matchLogotype[2]);
        html = html.replace(logotypeRegex, `$1data:image/png;base64,${newBase64}$3`);
    }

    // 2. Process logo.png just in case it's the text instead
    const logoRegex = /("logo.png"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,([^"]+)(")/;
    const matchLogo = html.match(logoRegex);
    if(matchLogo) {
        console.log("Processing logo.png...");
        const newBase64 = await processImage(matchLogo[2]);
        html = html.replace(logoRegex, `$1data:image/png;base64,${newBase64}$3`);
    }

    // 3. Fix background missing sizing plane for raycast (from previous fix)
    const transparentPng512 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAFsSURBVHhe7cExAQAAAMKg9U9tCj+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/BgvFAAGg9u4rAAAAAElFTkSuQmCC";
    const regexBg = /("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
    html = html.replace(regexBg, `$1${transparentPng512}$2`);

    // 4. Inject Video and CSS to scale down canvas to 60vw / 60vh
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
        max-width: 60vw !important; /* Make screen game a step smaller */
        max-height: 60vh !important; 
        margin: auto !important; 
        position: absolute !important; 
        top: 0 !important; 
        bottom: 0 !important; 
        left: 0 !important; 
        right: 0 !important; 
        pointer-events: auto !important;
    }
</style>
</body>
`;
    html = html.replace("</body>", injection);

    fs.writeFileSync(originalPath, html, 'utf-8');
    console.log("Canvas resized and images processed for 026.html.");
}

main().catch(console.error);
