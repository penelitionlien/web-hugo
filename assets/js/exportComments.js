const fs = require("fs");
const admin = require("firebase-admin");
const serviceAccount = require("/home/project/manga/komentar-komik-firebase-adminsdk-fbsvc-2c22fccfa3.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "komentar-komik"
});

const db = admin.firestore();

async function exportComments() {
  const snapshot = await db.collection("comments").orderBy("createdAt").get();
  const comments = [];

  snapshot.forEach(doc => {
    const c = doc.data();

    // 👉 paste di sini
    comments.push({
      postId: c.postId,
      text: c.text,
      createdAt: c.createdAt?.toDate(),
      user: c.user || null,
      displayName: c.displayName || null,
      photo: c.photo || null
    });
  });

  fs.writeFileSync("_data/comments.json", JSON.stringify(comments, null, 2));
  console.log("comments.json updated");
}

exportComments();
