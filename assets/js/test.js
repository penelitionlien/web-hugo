const admin = require("firebase-admin");

const serviceAccount = require("/home/project/manga/komentar-komik-firebase-adminsdk-fbsvc-2c22fccfa3.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

console.log("AUTH OK");