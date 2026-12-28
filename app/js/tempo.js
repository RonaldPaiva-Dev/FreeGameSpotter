const FUSO = 'America/Sao_Paulo';

export const HORA = 60 * 60 * 1000;
export const DIA = 24 * HORA;

const formatador = (opcoes) => new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, ...opcoes });

const formatoDia = formatador({ year: 'numeric', month: '2-digit', day: '2-digit' });
const formatoCurto = formatador({ day: 'numeric', month: 'numeric' });
const formatoHora = formatador({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const formatoSemana = formatador({ weekday: 'long' });

export const diaCompleto = (ms) => formatoDia.format(ms);
export const diaCurto = (ms) => formatoCurto.format(ms);

export const ehHoje = (ms) => diaCompleto(ms) === diaCompleto(Date.now());

function horario(ms) {
  const [hora, minuto] = formatoHora.format(ms).split(':');
  return `${Number(hora)}h${minuto === '00' ? '' : minuto}`;
}

function nomeDoDia(ms) {
  const dia = diaCompleto(ms);
  const agora = Date.now();
  if (dia === diaCompleto(agora)) return 'hoje';
  if (dia === diaCompleto(agora + DIA)) return 'amanhã';
  if (dia === diaCompleto(agora - DIA)) return 'ontem';
  if (Math.abs(ms - agora) >= 6 * DIA) return diaCurto(ms);

  const semana = formatoSemana.format(ms).replace('-feira', '');
  return `${semana}, ${diaCurto(ms)}`;
}

export const quando = (ms, comHora) =>
  comHora ? `${nomeDoDia(ms)} às ${horario(ms)}` : nomeDoDia(ms);

export function relogio(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const dias = Math.floor(total / 86400);
  const partes = [
    Math.floor((total % 86400) / 3600),
    Math.floor((total % 3600) / 60),
    total % 60,
  ].map((parte) => String(parte).padStart(2, '0'));

  const prefixo = dias ? `${dias} ${dias > 1 ? 'dias' : 'dia'} ` : '';
  return prefixo + partes.join(':');
}

export const instante = (data) => Date.parse(data) || 0;
export const inicioDoDia = (dia) => instante(`${dia}T00:00:00-03:00`);
export const fimDoDia = (dia) => instante(`${dia}T23:59:59-03:00`);
