import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, setPersistence, browserLocalPersistence, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDjVl6R-D_BffYZcO6JNL7hIvkuxnI9k1Q",
  authDomain: "focusforge-747bc.firebaseapp.com",
  projectId: "focusforge-747bc",
  storageBucket: "focusforge-747bc.firebasestorage.app",
  messagingSenderId: "292602502954",
  appId: "1:292602502954:web:97f183aebf862e9ff44853",
  measurementId: "G-TT28PL1Y5E"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const gate = document.getElementById("authGate");
const signInButton = document.getElementById("googleSignIn");
const errorBox = document.getElementById("authError");
const profileButton = document.getElementById("profileButton");

function setSignedIn(user) {
  document.body.classList.toggle("auth-checking", !user);
  document.body.classList.toggle("auth-signed-in", Boolean(user));
  document.body.classList.toggle("auth-signed-out", !user);
  if (user && profileButton) {
    profileButton.textContent = (user.displayName || user.email || "F").trim().charAt(0).toUpperCase();
    profileButton.title = `Signed in as ${user.email || user.displayName}. Click to sign out.`;
    profileButton.setAttribute("aria-label", "Sign out");
  }
}

function readableError(error) {
  const messages = {
    "auth/unauthorized-domain": "This website domain is not authorized yet. Add amxn00.github.io under Firebase Authentication → Settings → Authorized domains.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow pop-ups and try again.",
    "auth/popup-closed-by-user": "The sign-in window was closed before completing sign-in.",
    "auth/operation-not-allowed": "Google sign-in is not enabled yet. Enable Google under Firebase Authentication → Sign-in method.",
    "auth/network-request-failed": "Network issue. Check your connection and try again."
  };
  return messages[error.code] || error.message || "Sign-in could not be completed. Please try again.";
}

try {
  await setPersistence(auth, browserLocalPersistence);
  await getRedirectResult(auth);
} catch (error) {
  errorBox.textContent = readableError(error);
}

onAuthStateChanged(auth, (user) => {
  setSignedIn(user);
  if (!user) {
    gate?.classList.remove("auth-hidden");
  } else {
    gate?.classList.add("auth-hidden");
  }
});

signInButton?.addEventListener("click", async () => {
  errorBox.textContent = "";
  signInButton.disabled = true;
  signInButton.classList.add("is-loading");
  signInButton.querySelector("span:nth-child(2)").textContent = "Connecting to Google…";
  try {
    if (window.matchMedia("(max-width: 720px)").matches) {
      await signInWithRedirect(auth, provider);
    } else {
      await signInWithPopup(auth, provider);
    }
  } catch (error) {
    errorBox.textContent = readableError(error);
    signInButton.disabled = false;
    signInButton.classList.remove("is-loading");
    signInButton.querySelector("span:nth-child(2)").textContent = "Continue with Google";
  }
});

profileButton?.addEventListener("click", async () => {
  profileButton.disabled = true;
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Sign out failed:", error);
    profileButton.disabled = false;
  }
});

const art = document.getElementById("focusArt");
if (art && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  art.addEventListener("pointermove", (event) => {
    const rect = art.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    art.style.setProperty("--tilt-x", (y * -7).toFixed(2) + "deg");
    art.style.setProperty("--tilt-y", (x * 9).toFixed(2) + "deg");
    art.style.transform = `translateY(-50%) rotateX(var(--tilt-x)) rotateY(var(--tilt-y))`;
  });
  art.addEventListener("pointerleave", () => { art.style.transform = "translateY(-50%) rotateX(0) rotateY(0)"; });
}
