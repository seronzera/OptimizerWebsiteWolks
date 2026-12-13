'use strict';
/**
 * ITCOMTECH Estoque — aplicativo de Windows.
 *
 * O programa instalado abre a central do sistema (servidor na nuvem) numa janela própria.
 * Toda a regra de negócio, os dados e a segurança ficam na central: o app não guarda dados da empresa
 * no PC (só a sessão de login e o tamanho da janela). Assim, cada versão nova da central chega a todos
 * sem precisar reinstalar.
 */
const { app, BrowserWindow, Menu, shell, ipcMain, session, dialog } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const pkg = require('../package.json');

const APP_NAME = 'ITCOMTECH Estoque';
app.setName(APP_NAME);
app.setAppUserModelId('br.com.itcomtech.estoque');
// a abertura animada da ITCOMTECH toca com som já ao abrir o programa
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// ---------------------------------------------------------------- configuração (endereço da central)

const configFile = () => path.join(app.getPath('userData'), 'config.json');

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(configFile(), 'utf8'));
  } catch {
    return {};
  }
}

function writeConfig(patch) {
  const next = { ...readConfig(), ...patch };
  fs.mkdirSync(path.dirname(configFile()), { recursive: true });
  fs.writeFileSync(configFile(), JSON.stringify(next, null, 2));
  return next;
}

/** Endereço da central: o configurado neste PC ou o padrão gravado no instalador. */
function serverUrl() {
  const raw = (readConfig().serverUrl || process.env.ITCOMTECH_SERVER_URL || pkg.serverUrl || '').trim();
  return raw.replace(/\/+$/, '');
}

function serverOrigin() {
  try {
    return new URL(serverUrl()).origin;
  } catch {
    return null;
  }
}

// Bling (conexão OAuth do administrador) pode abrir dentro do app e volta para a central
const ALLOWED_EXTRA_HOSTS = ['www.bling.com.br', 'bling.com.br'];

function isInternal(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'file:') return true;
    if (u.origin === serverOrigin()) return true;
    return u.protocol === 'https:' && ALLOWED_EXTRA_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- janela

let win = null;

function savedBounds() {
  const b = readConfig().bounds;
  return b && b.width >= 900 && b.height >= 600 ? b : { width: 1366, height: 860 };
}

function page(name, query = {}) {
  return { file: path.join(__dirname, 'pages', name), query };
}

function loadLocal(name, query) {
  const p = page(name, query);
  return win.loadFile(p.file, { query: p.query });
}

async function openCentral() {
  const url = serverUrl();
  if (!url) return loadLocal('config.html', { reason: 'missing' });
  await loadLocal('loading.html', { server: url });
  // espera a central responder (no plano gratuito ela pode levar alguns segundos para "acordar")
  const ok = await waitForServer(url, Number(process.env.ITCOMTECH_CONNECT_TIMEOUT_MS) || 90_000);
  if (!win) return;
  if (!ok) return loadLocal('offline.html', { server: url });
  win.loadURL(url).catch(() => loadLocal('offline.html', { server: url }));
}

async function waitForServer(url, timeoutMs) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const res = await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(15_000), cache: 'no-store' });
      if (res.ok) return true;
    } catch {
      /* ainda acordando ou sem internet */
    }
    await new Promise((r) => setTimeout(r, 2_500));
  }
  return false;
}

function createWindow() {
  const b = savedBounds();
  win = new BrowserWindow({
    ...b,
    minWidth: 960,
    minHeight: 640,
    title: APP_NAME,
    backgroundColor: '#060e35',
    icon: path.join(__dirname, 'icon.png'),
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
      devTools: !app.isPackaged,
    },
  });
  if (readConfig().maximized) win.maximize();
  win.once('ready-to-show', () => win.show());

  const persist = () => {
    if (!win || win.isDestroyed()) return;
    writeConfig({ maximized: win.isMaximized(), ...(win.isMaximized() || win.isMinimized() ? {} : { bounds: win.getBounds() }) });
  };
  win.on('close', persist);
  win.on('closed', () => {
    win = null;
  });

  // links para fora da central abrem no navegador padrão; nada estranho navega dentro do app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!isInternal(url)) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });
  win.webContents.on('did-fail-load', (_e, code, _desc, url, isMain) => {
    // -3 = navegação cancelada (normal); só trata falhas da página principal da central
    if (!isMain || code === -3 || !url.startsWith('http')) return;
    loadLocal('offline.html', { server: serverUrl() });
  });
  win.webContents.on('render-process-gone', () => openCentral());

  // menu de contexto (copiar/colar) e correção ortográfica
  win.webContents.on('context-menu', (_e, p) => {
    const items = [];
    for (const s of p.dictionarySuggestions.slice(0, 4)) items.push({ label: s, click: () => win.webContents.replaceMisspelling(s) });
    if (items.length) items.push({ type: 'separator' });
    if (p.isEditable) items.push({ label: 'Recortar', role: 'cut', enabled: p.editFlags.canCut });
    items.push({ label: 'Copiar', role: 'copy', enabled: p.editFlags.canCopy });
    if (p.isEditable) items.push({ label: 'Colar', role: 'paste', enabled: p.editFlags.canPaste });
    items.push({ type: 'separator' }, { label: 'Selecionar tudo', role: 'selectAll' });
    Menu.buildFromTemplate(items).popup({ window: win });
  });

  openCentral();
}

// atalhos de teclado (menu oculto)
function buildMenu() {
  const template = [
    {
      label: 'Aplicativo',
      submenu: [
        { label: 'Recarregar', accelerator: 'CmdOrCtrl+R', click: () => openCentral() },
        { label: 'Recarregar', accelerator: 'F5', click: () => openCentral(), visible: false },
        { type: 'separator' },
        { label: 'Aumentar zoom', accelerator: 'CmdOrCtrl+=', role: 'zoomIn' },
        { label: 'Aumentar zoom', accelerator: 'CmdOrCtrl+Plus', role: 'zoomIn', visible: false },
        { label: 'Diminuir zoom', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
        { label: 'Tamanho normal', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
        { label: 'Tela cheia', accelerator: 'F11', role: 'togglefullscreen' },
        { type: 'separator' },
        { label: 'Endereço da central…', accelerator: 'CmdOrCtrl+Shift+S', click: () => loadLocal('config.html', { reason: 'manual' }) },
        { label: 'Sobre', click: () => about() },
        { type: 'separator' },
        { label: 'Sair', accelerator: 'Alt+F4', role: 'quit' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function about() {
  dialog.showMessageBox(win, {
    type: 'info',
    title: `Sobre o ${APP_NAME}`,
    message: `${APP_NAME} ${app.getVersion()}`,
    detail: `Estoque Inteligente da ITCOMTECH.\nCentral: ${serverUrl() || 'não configurada'}\n\nO sistema apenas consulta o Bling; nenhum pedido ou estoque é alterado no ERP.`,
    buttons: ['OK'],
  });
}

// ---------------------------------------------------------------- comunicação com as telas locais

ipcMain.handle('desktop:get-config', () => ({ serverUrl: serverUrl(), version: app.getVersion() }));
ipcMain.handle('desktop:set-server', async (_e, value) => {
  let url;
  try {
    url = new URL(String(value).trim());
  } catch {
    return { ok: false, error: 'Endereço inválido. Exemplo: https://itcomtech-estoque.onrender.com' };
  }
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    return { ok: false, error: 'Use um endereço seguro (https://).' };
  }
  const clean = url.origin;
  const ok = await waitForServer(clean, 45_000);
  if (!ok) return { ok: false, error: 'A central não respondeu nesse endereço. Confira e tente de novo.' };
  writeConfig({ serverUrl: clean });
  openCentral();
  return { ok: true };
});
ipcMain.handle('desktop:retry', () => openCentral());
ipcMain.handle('desktop:open-config', () => loadLocal('config.html', { reason: 'manual' }));

// ---------------------------------------------------------------- ciclo de vida

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  app.whenReady().then(() => {
    // as telas da central não podem pedir câmera, microfone, localização etc.
    session.defaultSession.setPermissionRequestHandler((_wc, permission, cb) => cb(['clipboard-sanitized-write', 'fullscreen'].includes(permission)));
    session.defaultSession.setSpellCheckerLanguages(['pt-BR']);
    buildMenu();
    createWindow();
  });

  app.on('window-all-closed', () => app.quit());
}
