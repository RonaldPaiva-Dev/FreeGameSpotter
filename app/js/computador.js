import { avisar } from './aviso.js';
import { desenhar } from './desenho.js';
import { estado } from './estado.js';

let computador = null;

function desenharIcone() {
  const tela = document.createElement('canvas');
  tela.width = 256;
  tela.height = 256;

  const pincel = tela.getContext('2d');
  pincel.fillStyle = '#0f1013';
  pincel.beginPath();
  pincel.roundRect(0, 0, 256, 256, 56);
  pincel.fill();

  const seta = 'M128 62 V146 M92 112 L128 148 L164 112';
  const bandeja = 'M62 146 V192 H194 V146';
  pincel.strokeStyle = '#f3f4f6';
  pincel.lineWidth = 20;
  pincel.lineCap = 'round';
  pincel.lineJoin = 'round';
  pincel.stroke(new Path2D(`${seta} ${bandeja}`));

  return tela.toDataURL('image/png');
}

export async function prepararComputador() {
  try {
    computador = await window.claude.use('desktop');
    if (!computador) return;

    computador.app?.dock?.setIcon(desenharIcone()).catch(() => {});
    estado.instalacao = await computador.install?.state().catch(() => null);
    if (estado.tela.aba === 'ajustes') desenhar();
  } catch {
    // Sem o aplicativo do Claude, a tela de ajustes explica como instalar.
  }
}

export async function instalar() {
  if (!computador) return;
  try {
    await computador.install.request();
    estado.instalacao = await computador.install.state();
    desenhar();
  } catch {
    avisar('A instalação não abriu. Use “Instalar como app” no menu da página.');
  }
}

export function abrirInstalado() {
  computador?.install.open?.().catch(() => {});
}
