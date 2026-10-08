const fs = require('fs');

// A simple 1x1 pure green (#00FF00) solid GIF
const greenGifBase64 = "R0lGODlhAQABAIAAAAD/AAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";

const b = Buffer.from(greenGifBase64, 'base64');
fs.writeFileSync('c:\\Users\\kyono\\OneDrive\\Desktop\\AI\\AntiGravity_test_20260224\\rope_026\\green.gif', b);
console.log('GIF written');
