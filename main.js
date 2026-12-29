const { app, BrowserWindow, WebContentsView, session, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) app.quit();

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
let regDir = null;
try {
  const cacheFile = path.join(app.getPath('appData'), 'TAGeLorix', 'Dictamond', 'install-cache.json');
  const cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  if (cache.exeDir === exeDir) regDir = cache.regDir;
} catch (e) {}
if (regDir === null) {
  regDir = installedDir(exeDir) || '';
  try {
    const dir = path.join(app.getPath('appData'), 'TAGeLorix', 'Dictamond');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'install-cache.json'),
      JSON.stringify({ exeDir, regDir }));
  } catch (e) {}
}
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

async function readOpenFiles(argv) {
  const files = argv.filter(function (a) {
    return /\.(dmdic|exdc)$/i.test(a);
  });
  const out = [];
  for (const f of files) {
    try {
      const data = await fs.promises.readFile(f);
      out.push({ name: path.basename(f), data: data.toString('base64') });
    } catch (e) {}
  }
  return out;
}
ipcMain.handle('dictamond-open-files', () => readOpenFiles(process.argv));
function tabsEnabled() {
  try { return !!JSON.parse(fs.readFileSync(path.join(storageDir, 'tabs.json'), 'utf8')).enabled; }
  catch (e) { return false; }
}
ipcMain.handle('dictamond-tabs-get', () => tabsEnabled());
ipcMain.handle('dictamond-tabs-count', (event) => {
  for (const st of tabWindows.values())
    if (st.tabs.some((tab) => tab.view.webContents === event.sender))
      return st.tabs.length;
  return 1;
});
ipcMain.handle('dictamond-tabs-set', (_e, v) => {
  fs.writeFileSync(path.join(storageDir, 'tabs.json'), JSON.stringify({ enabled: !!v }));
  if (!v) {
    for (const [win, st] of [...tabWindows]) {
      while (st.tabs.length > 1) {
        const tab = st.tabs.pop();
        win.contentView.removeChildView(tab.view);
        tab.win = null;
        createTabWindow(null, tab.view);
      }
      layoutTabs(win); sendTabs(win);
    }
  } else {
    for (const win of tabWindows.keys()) { layoutTabs(win); sendTabs(win); }
  }
  return !!v;
});
app.on('second-instance', async (_event, argv) => {
  const files = await readOpenFiles(argv);
  if (tabsEnabled() && tabWindows.size) {
    const win = [...tabWindows.keys()][0];
    if (win.isMinimized()) win.restore();
    win.focus();
    addTab(win, files && files.length ? files : 'clean');
  } else {
    createWindow(files);
  }
});

const tabWindows = new Map();
let nextTabId = 1;
function tabBarHtml() {
  return 'data:text/html;charset=utf-8,' + encodeURIComponent(`<!doctype html>
<style>body{margin:0;font:13px sans-serif;display:flex;align-items:center;gap:4px;background:#eee;height:36px;overflow-x:auto}
.tab{display:flex;align-items:center;gap:4px;background:#fff;border:1px solid #ccc;border-radius:6px 6px 0 0;padding:5px 8px;white-space:nowrap;cursor:pointer}
.tab.on{background:#dbeafe}.tab button{border:0;background:none;cursor:pointer;padding:0 2px}
#add{font-size:18px;border:0;background:none;cursor:pointer}</style>
<div id="tabs" style="display:flex;gap:4px"></div><button id="add">+</button>
<script>
add.onclick=()=>dictamondTabBar.action('new');
document.body.ondragover=e=>e.preventDefault();
document.body.ondrop=e=>{e.preventDefault();
  dictamondTabBar.action('merge',Number(e.dataTransfer.getData('text/plain')));};
dictamondTabBar.onTabs(tabs=>{
  const box=document.getElementById('tabs');box.innerHTML='';
  tabs.forEach(t=>{
    const d=document.createElement('div');d.className='tab'+(t.active?' on':'');
    d.draggable=true;
    d.ondragstart=e=>e.dataTransfer.setData('text/plain',String(t.id));
    d.ondragend=e=>dictamondTabBar.action('dragend',[t.id,e.screenX,e.screenY]);
    d.ondragover=e=>e.preventDefault();
    d.ondrop=e=>{e.preventDefault();
      dictamondTabBar.action('reorder',[Number(e.dataTransfer.getData('text/plain')),t.id]);};
    d.onclick=()=>dictamondTabBar.action('select',t.id);
    const s=document.createElement('span');s.textContent=t.title||'Dictamond';d.appendChild(s);
    const x=document.createElement('button');x.textContent='×';
    x.onclick=e=>{e.stopPropagation();dictamondTabBar.action('close',t.id);};
    d.append(x);box.appendChild(d);
  });
});
</script>`);
}
function layoutTabs(win) {
  const st = tabWindows.get(win);
  if (!st) return;
  const [w, h] = win.getContentSize();
  const barH = tabsEnabled() ? 36 : 0;
  st.bar.setVisible(barH > 0);
  st.bar.setBounds({ x: 0, y: 0, width: w, height: barH });
  st.tabs.forEach((tab) => tab.view.setBounds(
    { x: 0, y: barH, width: w, height: Math.max(0, h - barH) }));
}
function sendTabs(win) {
  const st = tabWindows.get(win);
  if (!st) return;
  st.bar.webContents.send('dictamond-tabs', st.tabs.map((t) => ({
    id: t.id, title: t.title, active: t.id === st.activeId,
  })));
}
function selectTab(win, id) {
  const st = tabWindows.get(win);
  if (!st) return;
  st.activeId = id;
  st.tabs.forEach((t) => t.view.setVisible(t.id === id));
  sendTabs(win);
}
function makeView(files) {
  const view = new WebContentsView({ webPreferences: {
    contextIsolation: true, nodeIntegration: false, sandbox: true,
    preload: path.join(__dirname, 'preload.js'),
  }});
  view.webContents.loadFile(path.join(__dirname, 'index.html'),
    { query: files === 'clean' ? { clean: '1' } : {} });
  if (files && files.length) {
    view.webContents.once('did-finish-load', () =>
      view.webContents.send('dictamond-open-files-push', files));
  }
  return view;
}
function addTab(win, files, existingView) {
  const st = tabWindows.get(win);
  const view = existingView || makeView(files);
  const tab = { id: nextTabId++, view, title: view.webContents.getTitle() || 'Dictamond', win };
  if (!view.__tabTitleBound) {
    view.__tabTitleBound = true;
    view.webContents.on('page-title-updated', (_e, title) => {
      if (view.__tab) { view.__tab.title = title; if (view.__tab.win) sendTabs(view.__tab.win); }
    });
  }
  view.__tab = tab;
  tab.win = win;
  st.tabs.push(tab);
  win.contentView.addChildView(view);
  layoutTabs(win);
  selectTab(win, tab.id);
  return tab;
}
function createTabWindow(files, existingView, pos) {
  const win = new BrowserWindow({ width: 1100, height: 800, autoHideMenuBar: true,
    ...(pos ? { x: Math.round(pos.x - 100), y: Math.round(pos.y - 18) } : {}) });
  const bar = new WebContentsView({ webPreferences: {
    contextIsolation: true, nodeIntegration: false, sandbox: true,
    preload: path.join(__dirname, 'tabs-preload.js'),
  }});
  bar.webContents.loadURL(tabBarHtml());
  win.contentView.addChildView(bar);
  tabWindows.set(win, { bar, tabs: [], activeId: null });
  win.on('resize', () => layoutTabs(win));
  win.on('closed', () => tabWindows.delete(win));
  win.on('close', async (event) => {
    if (win.__forceClose) return;
    const st = tabWindows.get(win);
    if (!st) return;
    event.preventDefault();
    let dirty = false;
    for (const tab of st.tabs) {
      try { if (await tab.view.webContents.executeJavaScript('!!window.__dictamondDirty')) dirty = true; } catch (e) {}
    }
    let msg = null;
    if (dirty) msg = '保存していない内容があります。閉じますか？';
    else if (st.tabs.length > 1) msg = '全てのタブを閉じますか？';
    if (!msg) { win.__forceClose = true; win.close(); return; }
    let ok = false;
    try { ok = await st.tabs.find((x) => x.id === st.activeId).view.webContents
      .executeJavaScript('window.__dictamondConfirmClose(' + JSON.stringify(msg) + ')'); } catch (e) {}
    if (ok) { win.__forceClose = true; win.close(); }
  });
  addTab(win, files, existingView);
  bar.webContents.once('did-finish-load', () => sendTabs(win));
  return win;
}
ipcMain.on('dictamond-tab-action', async (event, action, id) => {
  for (const [win, st] of tabWindows) {
    if (st.bar.webContents !== event.sender) continue;
    if (action === 'new') addTab(win, 'clean');
    else if (action === 'select') selectTab(win, id);
    else if (action === 'reorder') {
      const [from, to] = id;
      const i = st.tabs.findIndex((x) => x.id === from);
      const j = st.tabs.findIndex((x) => x.id === to);
      if (i >= 0 && j >= 0) {
        const [tab] = st.tabs.splice(i, 1);
        st.tabs.splice(j, 0, tab);
        sendTabs(win);
      }
    }
    else if (action === 'dragend') {
      const [tid, sx, sy] = id;
      const b = win.getBounds();
      if (sx < b.x || sx > b.x + b.width || sy < b.y || sy > b.y + 70) {
        const i = st.tabs.findIndex((x) => x.id === tid);
        if (i >= 0 && st.tabs.length > 1) {
          const [tab] = st.tabs.splice(i, 1);
          win.contentView.removeChildView(tab.view);
          const nw = createTabWindow(null, tab.view, { x: sx, y: sy });
          nw.focus(); nw.moveTop();
          selectTab(win, st.tabs[Math.min(i, st.tabs.length - 1)].id);
        }
      }
    } else if (action === 'merge') {
      for (const [srcWin, srcSt] of tabWindows) {
        if (srcWin === win) continue;
        const i = srcSt.tabs.findIndex((x) => x.id === id);
        if (i < 0) continue;
        const [tab] = srcSt.tabs.splice(i, 1);
        srcWin.contentView.removeChildView(tab.view);
        if (!srcSt.tabs.length) srcWin.close();
        else selectTab(srcWin, srcSt.tabs[Math.min(i, srcSt.tabs.length - 1)].id);
        tab.win = win;
  st.tabs.push(tab);
        win.contentView.addChildView(tab.view);
        layoutTabs(win);
        selectTab(win, tab.id);
        break;
      }
    } else if (action === 'close' || action === 'detach') {
      const i = st.tabs.findIndex((t) => t.id === id);
      if (i < 0) return;
      if (action === 'close') {
        let dirty = false;
        try { dirty = await st.tabs[i].view.webContents.executeJavaScript('!!window.__dictamondDirty'); } catch (e) {}
        if (dirty) {
          let ok = false;
          try { ok = await st.tabs[i].view.webContents.executeJavaScript(
            "window.__dictamondConfirmClose('保存していない内容があります。閉じますか？')"); } catch (e) {}
          if (!ok) return;
        }
      }
      const [tab] = st.tabs.splice(i, 1);
      win.contentView.removeChildView(tab.view);
      if (action === 'detach') createTabWindow(null, tab.view);
      else tab.view.webContents.close();
      if (!st.tabs.length) win.close();
      else selectTab(win, st.tabs[Math.min(i, st.tabs.length - 1)].id);
    }
    return;
  }
});
function createWindow(files) {
  return createTabWindow(files);
}

app.whenReady().then(() => {
  session.defaultSession.on('will-download', (event, item) => {
    const win = BrowserWindow.getFocusedWindow();
    const result = dialog.showSaveDialogSync(win, { defaultPath: item.getFilename() });
    if (result) item.setSavePath(result); else event.preventDefault();
  });
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
