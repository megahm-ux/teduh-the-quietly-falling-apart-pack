import { app, BrowserWindow, session } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === "development";

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: "#f5f1e8",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Deny every permission request except microphone (used only by the
  // optional voice-response recorder) — this app never needs camera,
  // geolocation, notifications, or anything else.
  win.webContents.session.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(permission === "media");
  });

  if (isDev) {
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  return win;
}

app.whenReady().then(() => {
  // Belt-and-braces offline guarantee: block any outbound network request
  // the renderer might somehow attempt, so this app truly never touches
  // the internet, even by accident.
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    if (details.url.startsWith("file://") || details.url.startsWith("devtools://")) {
      callback({ cancel: false });
    } else if (isDev && details.url.startsWith("http://localhost:5173")) {
      callback({ cancel: false });
    } else {
      callback({ cancel: true });
    }
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
