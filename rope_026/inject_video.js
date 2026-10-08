const fs = require('fs');

const htmlPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html';
const videoPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\bg_movie.mp4';
const outputPath = 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_video.html';

const videoBuffer = fs.readFileSync(videoPath);
const videoB64 = videoBuffer.toString('base64');
const videoDataUri = `data:video/mp4;base64,${videoB64}`;

const transparentPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

let html = fs.readFileSync(htmlPath, 'utf-8');

const regex = /("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/g;
html = html.replace(regex, `$1${transparentPng}$2`);

const injection = `
    <body>
    <video autoplay loop muted playsinline style="position:fixed; top:0; left:0; width:100%; height:100%; object-fit:cover; z-index:-999;">
        <source src="${videoDataUri}" type="video/mp4">
    </video>
    <style>
        body, html { background: transparent !important; }
        canvas { background: transparent !important; }
    </style>
`;

html = html.replace("<body>", injection);

fs.writeFileSync(outputPath, html, 'utf-8');
console.log("Created 026_video.html with video background injected.");
