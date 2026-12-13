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

build({ targets: Platform.WINDOWS.createTarget('nsis', Arch.x64), publish: 'never' })
  .then((files) => console.log('\nInstalador gerado:\n' + files.filter((f) => f.endsWith('.exe')).map((f) => '  ' + f).join('\n')))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
