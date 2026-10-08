const fs = require('fs');

function makeSafeGreen(originalPath, backupPath) {
    let html = fs.readFileSync(backupPath, 'utf-8');

    // 1. Make gameBg a pure green GIF directly to avoid DOM layer issues
    const greenGifBase64 = "data:image/gif;base64,R0lGODlhAQABAIAAAAD/AAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";
    html = html.replace(/("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image\/[^;]+;base64,[^"]+(")/gi, `$1${greenGifBase64}$2`);

    // 2. Remove texts
    html = html.replace(/"text"\s*:\s*"I cannot untie the knot"/gi, '"text":""');
    html = html.replace(/"PLAY"\s*:\s*\{\s*"text"\s*:\s*"PLAY"/gi, '"PLAY":{"text":""');
    html = html.replace(/"CLAIM"\s*:\s*\{\s*"text"\s*:\s*"CLAIM"/gi, '"CLAIM":{"text":""');
    html = html.replace(/"01:00"/g, '""');

    // 3. Disable timer text and IQ
    html = html.replace(/("TIMER_TEXT"\s*:\s*\{[^}]*"fontSize"\s*:\s*)\d+/gi, '$10');
    const iqOpenRegex = /"iq"\s*:\s*\{\s*"type"\s*:\s*"json"\s*,\s*"value"\s*:\s*\{\s*'open'\s*:\s*true/gi;
    html = html.replace(iqOpenRegex, '"iq":{"type":"json","value":{\'open\':false');
    html = html.replace('"iq":{\n\t\t\t\t\t"type":"json",\n\t\t\t\t\t"value":{\n\t\t\t\t\t\t\'open\':true,', '"iq":{\n\t\t\t\t\t"type":"json",\n\t\t\t\t\t"value":{\n\t\t\t\t\t\t\'open\':false,');

    // 4. Disable redirects and game end
    html = html.replace(/"redirect-timeout"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/gi, '"redirect-timeout":{"type":"number","value":99999');
    html = html.replace(/"redirect-clicks"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/gi, '"redirect-clicks":{"type":"number","value":99999');
    html = html.replace(/"auto-redirect"\s*:\s*\{\s*"type"\s*:\s*"boolean"\s*,\s*"value"\s*:\s*true/gi, '"auto-redirect":{"type":"boolean","value":false');
    html = html.replace(/"gameplay-timeout"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*\d+/gi, '"gameplay-timeout":{"type":"number","value":0');

    // 5. Hide UI graphics
    const transparent1x1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
    ['logotype', 'logo.png', 'time.png', 'timer-clock', 'timer', 'button.png', 'cta-bg.png', 'button-play', 'button-download', 'button-yellow', 'banner-icon'].forEach(key => {
        const r = new RegExp('("' + key + '"\\s*:\\s*\\{[^}]*"url"\\s*:\\s*")data:image\\/[^;]+;base64,[^"]+(")', "gi");
        html = html.replace(r, `$1${transparent1x1}$2`);
    });

    // 6. Rescale camera geometry (just like final_perfect_fix.js)
    html = html.replace(/"camera-fov"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*30/gi, '"camera-fov":{"type":"number","value":45');
    html = html.replace(/"camera-pos-y"\s*:\s*\{\s*"type"\s*:\s*"number"\s*,\s*"value"\s*:\s*36/gi, '"camera-pos-y":{"type":"number","value":46');
    const bgRegex = /"game-bg"\s*:\s*\{\s*"type"\s*:\s*"json"\s*,\s*"value"\s*:\s*\{\s*"w"\s*:\s*8\.5\s*,\s*"h"\s*:\s*8\.2/gi;
    html = html.replace(bgRegex, '"game-bg":{"type":"json","value":{"w":14.5,"h":14.2');

    fs.writeFileSync(originalPath, html, 'utf-8');
    console.log(`Successfully built ${originalPath} with pure green internal gameBg texture!`);
}

makeSafeGreen('c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026.html', 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\026_bak.html');
makeSafeGreen('c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope0417\\026_TR_彩色绳子圆盘_green.html', 'c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope0417\\026_TR_彩色绳子圆盘_原版.html');
