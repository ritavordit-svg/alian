importScripts('https://www.gstatic.com/firebasejs/9.1.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.1.1/firebase-messaging-compat.js');
let firebaseConfig = {
  apiKey: "AIzaSyBkCJeZ8PATqyTk1xwakO05eRdcQguW8vA",
  authDomain: "lightweb-2d1b6.firebaseapp.com",
  projectId: "lightweb-2d1b6",
  storageBucket: "lightweb-2d1b6.appspot.com",
  messagingSenderId: "329389164512",
  appId: "1:329389164512:web:735aa0fad9cf4a2fe08d85",
  measurementId: "G-R0HBEKH02P"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// ACTIVATION
self.addEventListener('activate', () => {
  console.log('Service worker activated');
});

// CLICK HANDLER
self.addEventListener('notificationclick', function (event) {
  const notificationData = event.notification.data;
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "companyId": notificationData.cId
  };
  const key = notificationData.key;
  const markObj = {
    id: notificationData.nId,
    key: key,
    userId: notificationData.uId,
    isClickPush: true,
    commentsId: notificationData.commentsId || ""
  };
  fetch(notificationData.domainURL + "api/v1/push-mark-read", {
    method: "PUT",
    headers,
    body: JSON.stringify(markObj),
  }).then(() => {
    let mentionCounts = {
      companyId : notificationData.cId,
      key : key === 'notifications' ? 5 : 4,
      userIds: [notificationData.uId],
      readAll: false,
      read: true
    }
    fetch(notificationData.domainURL + "api/v1/pushupdateunreadcommentscount", {
      method: "POST",
      headers,
      body: JSON.stringify(mentionCounts),
    })
    .catch((error) => console.error("Fetch error:", error));
  }).catch((error) => console.error("Fetch error:", error));
  event.notification.close();
  const redirectionUrl = event.notification.data['click_action'];
  if (redirectionUrl !== undefined) {
    event.waitUntil(
      clients.openWindow(redirectionUrl)
    );
  }
});

// NOTIFICATION HANDLER
self.addEventListener('push', event => {
  const data = event.data.json();
  const notificationData = data?.data ? data.data : data.notification
  const title = notificationData?.title || 'Notification';
  const options = {
    body: notificationData.body || 'New notification received',
    icon: notificationData.icon || './logo.png',
    data: notificationData,
    sound: "default"
  };
  if (notificationData.image) {
    options.image = notificationData.image;
  }
  event.waitUntil(self.registration.showNotification(title, options));
})