'use strict';
/**
 * Grava no .exe o ícone e as informações da ITCOMTECH (nome, empresa, versão), sem depender do Wine.
 * Roda depois do empacotamento, antes de o instalador ser gerado.
 */
const fs = require('node:fs');
const path = require('node:path');
const ResEdit = require('resedit');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const info = context.packager.appInfo;
  const exe = path.join(context.appOutDir, `${info.productFilename}.exe`);
  const ex = ResEdit.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(ex);

  // ícone: substitui o grupo de ícones existente (o do Electron) pelo da ITCOMTECH
  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'icon.ico')));
  const group = res.entries.find((e) => e.type === 14);
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(
    res.entries,
    group ? group.id : 1,
    group ? group.lang : 1033,
    iconFile.icons.map((i) => i.data),
  );

  // informações exibidas em Propriedades > Detalhes e no Gerenciador de Tarefas
  const [major, minor, patch] = info.version.split('.').map((n) => Number(n) || 0);
  const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0] ?? ResEdit.Resource.VersionInfo.createEmpty();
  vi.setFileVersion(major, minor, patch, 0, 1033);
  vi.setProductVersion(major, minor, patch, 0, 1033);
  vi.setStringValues(
    { lang: 1033, codepage: 1200 },
    {
      FileDescription: 'ITCOMTECH Estoque Inteligente',
      ProductName: 'ITCOMTECH Estoque',
      CompanyName: 'ITCOMTECH',
      LegalCopyright: 'Copyright ITCOMTECH',
      InternalName: 'ITCOMTECH Estoque',
      OriginalFilename: `${info.productFilename}.exe`,
      FileVersion: info.version,
      ProductVersion: info.version,
    },
  );
  vi.outputToResourceEntries(res.entries);

  res.outputResource(ex);
  fs.writeFileSync(exe, Buffer.from(ex.generate()));
  console.log(`  • ícone e informações gravados em ${path.basename(exe)}`);
};
