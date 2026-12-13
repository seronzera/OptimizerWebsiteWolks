'use strict';
/**
 * Gera o instalador de Windows (NSIS) a partir do Linux, sem Wine.
 *
 * O electron-builder normalmente executa o instalador no Wine para extrair o desinstalador. Ele já tem
 * um extrator em JavaScript puro (usado no macOS); aqui ativamos esse mesmo caminho. O ícone e as
 * informações do .exe são gravados pelo build/after-pack.js (também sem Wine).
 */
const macos = require('app-builder-lib/out/util/macosVersion');
macos.isMacOsCatalina = () => true;

const { build, Platform, Arch } = require('electron-builder');

// SERVER_URL=https://… npm run dist  → instalador já apontando para outra central (sem mudar o padrão do projeto)
const server = process.env.SERVER_URL;
const { publish: _publish, ...base } = require('../package.json').build;
const config = server
  ? {
      ...base,
      extraMetadata: { serverUrl: server.replace(/\/+$/, '') },
      win: { ...base.win, artifactName: `ITCOMTECH-Estoque-Instalador-\${version}-${new URL(server).hostname.split('.')[0]}.\${ext}` },
    }
  : undefined;

build({ targets: Platform.WINDOWS.createTarget('nsis', Arch.x64), publish: 'never', config })
  .then((files) => console.log('\nInstalador gerado:\n' + files.filter((f) => f.endsWith('.exe')).map((f) => '  ' + f).join('\n')))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
