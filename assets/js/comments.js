// ?? CONFIG
firebase.initializeApp({
  apiKey: "AIzaSyCaaE66A27OziHuYdYycPKEKkV_VObYXxc",
  authDomain: "komentar-komik.firebaseapp.com",
  projectId: "komentar-komik",
});

// ? INIT
const db = firebase.firestore();
const auth = firebase.auth();

// ?? POST ID (JEKYLL)
const postId = window.POST_ID || "default-post";
console.log("POST ID:", postId);

// ?? LOGIN
// LOGIN GOOGLE
window.loginGoogle = function() {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider)
    .then(result => {
      console.log("Login berhasil:", result.user.email);
      document.getElementById("userInfo").textContent = result.user.displayName;
    })
    .catch(err => console.error("Login gagal:", err));
};

// LOGOUT
window.logout = function() {
  auth.signOut()
    .then(() => {
      console.log("Logout berhasil");
      document.getElementById("userInfo").textContent = "Belum login";
    })
    .catch(err => console.error("Logout gagal:", err));
};

// ?? STATUS LOGIN (?? UPDATE UI)

auth.onAuthStateChanged(user => {
  if (user) {
    console.log("Email login:", user.email);
    document.getElementById("userInfo").innerHTML = `
      <img src="${user.photoURL}" class="avatar-mini"/>
      ${user.displayName} (${user.email})
    `;
  } else {
    console.log("Belum login");
    document.getElementById("userInfo").innerHTML = "Belum login";
  }
});


function cekEmail() {
  if (auth.currentUser) {
    alert("Email login: " + auth.currentUser.email);
  } else {
    alert("Belum login");
  }
}


// ?? KIRIM KOMENTAR
function kirimKomentar() {
  const text = document.getElementById("commentInput").value;
  const user = auth.currentUser;

  if (!user) {
    alert("Login dulu!");
    return;
  }

  if (!text.trim()) {
    alert("Komentar kosong!");
    return;
  }

  db.collection("comments").add({
    text: text,
    user: user.displayName || "Anonim",
	uid: user.uid,
    photo: user.photoURL || "https://ui-avatars.com/api/?name=" + (user.displayName || "User"),
    postId: postId,
    createdAt: new Date()
  });

  document.getElementById("commentInput").value = "";
}
window.hapusKomentar = function(id) {
  db.collection("comments").doc(id).delete()
    .then(() => console.log("Komentar dihapus:", id))
    .catch(err => console.error("Gagal hapus komentar:", err));
};

// ?? LOAD KOMENTAR (?? SUDAH ADA AVATAR)
db.collection("comments")
  .where("postId", "==", postId)
  
  .onSnapshot(snapshot => {
    const list = document.getElementById("listKomentar");
    list.innerHTML = "";

    snapshot.forEach(doc => {
      const data = doc.data();
      const id = doc.id;

      let deleteBtn = "";
      if (auth.currentUser) {
        const isAdmin = auth.currentUser.email === "dojotube77@gmail.com";
        const isOwner = auth.currentUser.uid === data.uid;
        if (isAdmin || isOwner) {
          deleteBtn = `<button onclick="hapusKomentar('${id}')">Hapus</button>`;
        }
      }

      const div = document.createElement("div");
      div.className = "comment-card";
      div.innerHTML = `
        <img class="comment-avatar" src="${data.photo}" />
        <div class="comment-content">
          <div class="comment-user">${data.user}</div>
          <div class="comment-text">${data.text}</div>
          ${deleteBtn}
        </div>
      `;
      list.appendChild(div);
    });
  });
