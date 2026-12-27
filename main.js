const { app, BrowserWindow, session, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// インストール版は userData（%APPDATA%\TAGeLorix\Dictamond）、
// ポータブル版は実行ファイル直下の dict フォルダに保存する
// win-unpackedはポータブル版扱い。インストール版かどうかは
// アンインストール情報のInstallLocationとexeの場所が一致するかで判別する
function installedDir(exeDir) {
  if (process.platform !== 'win32' || !app.isPackaged) return null;
  const { execFileSync } = require('child_process');
  // アンインストール情報のキー名はappIdとは限らない。InstallLocationが
  // 空のこともあるので、UninstallString・DisplayIconの場所も見る
  // REG_EXPAND_SZの%VAR%は展開し、InstallLocationの引用符は外す
  function regValueOf(block, name) {
    const m = block.match(new RegExp(
      '^[ \\t]*' + name + '[ \\t]+REG_(?:SZ|EXPAND_SZ)[ \\t]+(.*)$', 'mi'));
    return m ? m[1].trim() : null;
  }
  function expandRegEnv(s) {
    return String(s).replace(/%([^%]+)%/g, function (whole, name) {
      let v = process.env[name];
      if (v == null) {
        for (const key of Object.keys(process.env)) {
          if (key.toLowerCase() === name.toLowerCase()) { v = process.env[key]; break; }
        }
      }
      return v == null ? whole : v;
    });
  }
  function blockMatches(block) {
    if (!/dictamond/i.test(block)) return false;
    const candidates = [];
    let loc = regValueOf(block, 'InstallLocation');
    if (loc) {
      loc = expandRegEnv(loc.replace(/^"(.*)"$/, '$1').trim());
      if (loc) candidates.push(loc);
    }
    for (const name of ['UninstallString', 'DisplayIcon']) {
      const v = regValueOf(block, name);
      if (!v) continue;
      const m = expandRegEnv(v).match(/"?([^"\r\n,]+\.exe)/i);
      if (m) candidates.push(path.dirname(m[1].trim()));
    }
    return candidates.some(function (dir) {
      return path.resolve(dir).toLowerCase() ===
        path.resolve(exeDir).toLowerCase();
    });
  }
  // reg.exeはコンソールのOEMコードページ（日本語WindowsではCP932）で
  // 出力する。UTF-8で読むと日本語パスが文字化けして一致しなくなる
  function decodeRegOutput(buf) {
    try { return new TextDecoder('shift_jis').decode(buf); }
    catch (e) { return buf.toString('utf8'); }
  }
  // HKCU・HKLMに加え、全ユーザー／32bitインストーラーの
  // エントリが入るWOW6432Node側も見る
  for (const key of [
    'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
    'HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
    'HKLM\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
  ]) {
    try {
      const out = decodeRegOutput(execFileSync('reg.exe', ['query',
        key, '/s'], { maxBuffer: 64 * 1024 * 1024 }));
      let block = '';
      for (const line of out.split(/\r?\n/)) {
        if (/^HKEY_/.test(line)) {
          if (blockMatches(block)) return exeDir;
          block = line + '\n';
        } else {
          block += line + '\n';
        }
      }
      if (blockMatches(block)) return exeDir;
    } catch (e) {}
  }
  return null;
}
const exeDir = path.dirname(process.execPath);
const regDir = installedDir(exeDir);
const isInstalled = !!regDir &&
  path.resolve(regDir).toLowerCase() === path.resolve(exeDir).toLowerCase();
const portableDir = process.env.PORTABLE_EXECUTABLE_DIR ||
  (app.isPackaged && !isInstalled ? exeDir : null);
let storageDir;
if (portableDir) {
  storageDir = path.join(portableDir, 'dict');
  fs.mkdirSync(storageDir, { recursive: true });
  app.setPath('userData', storageDir);
} else {
  const userDataDir = path.join(app.getPath('appData'), 'TAGeLorix', 'Dictamond');
  fs.mkdirSync(userDataDir, { recursive: true });
  app.setPath('userData', userDataDir);
  storageDir = path.join(userDataDir, 'dict');
  fs.mkdirSync(storageDir, { recursive: true });
}

// 旧版は既定userData（%APPDATA%\Dictamond）のIndexedDBに保存していた。
// 保存先が空なら旧プロファイルを持ってきて、起動時の移行で取り込む
(function migrateOldProfile() {
  try {
    const newDir = app.getPath('userData');
    for (const oldName of ['Dictamond', 'otm-json-dict-app']) {
      const oldDir = path.join(app.getPath('appData'), oldName);
      if (path.resolve(oldDir) === path.resolve(newDir)) continue;
      if (!fs.existsSync(oldDir)) continue;
      if (!fs.existsSync(path.join(storageDir, 'meta.json'))) {
        for (const sub of ['IndexedDB', 'Local Storage']) {
          const src = path.join(oldDir, sub);
          const dst = path.join(newDir, sub);
          if (fs.existsSync(src) && !fs.existsSync(dst)) {
            fs.cpSync(src, dst, { recursive: true });
          }
        }
      }
      // 移行済みなら旧フォルダは消す（TAGeLorix配下に揃える）
      fs.rmSync(oldDir, { recursive: true, force: true });
    }
  } catch (e) {
    console.error('old profile migration failed', e);
  }
})();

function storagePath(name) {
  const base = path.basename(String(name));
  if (!base || base !== String(name)) throw new Error('invalid name');
  return path.join(storageDir, base);
}
ipcMain.handle('dictamond-storage-read', async (_event, name) => {
  try {
    return await fs.promises.readFile(storagePath(name), 'utf8');
  } catch (e) {
    if (e && e.code === 'ENOENT') return null;
    throw e;
  }
});
// 複数起動でも書き込みが競合しないよう、ファイルごとに排他する
async function withFileLock(file, fn) {
  const lock = file + '.lock';
  for (let i = 0; i < 200; i++) {
    try {
      const fd = fs.openSync(lock, 'wx');
      try {
        return await fn();
      } finally {
        fs.closeSync(fd);
        try { fs.unlinkSync(lock); } catch (e) {}
      }
    } catch (e) {
      if (!e || e.code !== 'EEXIST') throw e;
      // 古いロック（異常終了の残り）は捨てる
      try {
        if (Date.now() - fs.statSync(lock).mtimeMs > 10000) {
          fs.unlinkSync(lock);
          continue;
        }
      } catch (e2) {}
      await new Promise((r) => setTimeout(r, 25));
    }
  }
  return fn();
}
ipcMain.handle('dictamond-storage-write', async (_event, name, text) => {
  const file = storagePath(name);
  await withFileLock(file, async () => {
    const tmp = file + '.' + process.pid + '.tmp';
    await fs.promises.writeFile(tmp, String(text), 'utf8');
    await fs.promises.rename(tmp, file);
  });
});
ipcMain.handle('dictamond-storage-list', async () => {
  try {
    return await fs.promises.readdir(storageDir);
  } catch (e) {
    if (e && e.code === 'ENOENT') return [];
    throw e;
  }
});
ipcMain.handle('dictamond-storage-remove', async (_event, name) => {
  try {
    await fs.promises.unlink(storagePath(name));
  } catch (e) {
    if (!e || e.code !== 'ENOENT') throw e;
  }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  // 書き出し（ダウンロード）は保存先を選べるようにする
  session.defaultSession.on('will-download', (event, item) => {
    const win = BrowserWindow.getFocusedWindow();
    const result = dialog.showSaveDialogSync(win, {
      defaultPath: item.getFilename(),
    });
    if (result) {
      item.setSavePath(result);
    } else {
      event.preventDefault();
    }
  });
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
