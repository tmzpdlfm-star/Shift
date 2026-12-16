// 서비스 워커: 앱 화면 파일을 저장해 두고, 인터넷이 안 될 때도 화면을 보여 준다
// + 근태 변경 알림(FCM)을 앱이 닫혀 있을 때도 받아서 표시한다
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");
firebase.initializeApp({
  apiKey:"AIzaSyDUmoh1pGfeHU3xfN04FaQvRXi_7iWsybo",authDomain:"shift-a3291.firebaseapp.com",projectId:"shift-a3291",
  storageBucket:"shift-a3291.firebasestorage.app",messagingSenderId:"709322919185",appId:"1:709322919185:web:4d862144a44318226b10b0"
});
// 알림은 데이터만 담아서 보내므로(notification 항목 없음) 여기서 직접 표시한다
firebase.messaging().onBackgroundMessage(payload => {
  const d = payload.data || {};
  self.registration.showNotification(d.title || "교대 근무표", { body: d.body || "", icon: "./icon-192.png", tag: "roster-change" });
});

const CACHE = "shift-v2";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 항상 인터넷에서 먼저 받고, 실패하면 저장된 파일을 쓴다
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;  // 데이터베이스 연결 등 외부 주소는 그대로 둔다
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
