// Efeitos sonoros: curtos, baixinhos e só depois do primeiro toque (o navegador exige). O botão de som guarda a escolha da pessoa.
import { delorean } from './dia.js?v=3105a9ba';
const VOL = { toque: .5, passa: .16, menu: .5, fecha: .5, voo: .42, volta: .4, desliza: .4, camera: .55, boneco: .55, dinheiro: .5, pc: .5, celular: .5, bau: .6, espada: .45, aviao: .5, ...(delorean ? { delorean: .85, delorean_chega: .3 } : {}) };
const caixa = {}, ultimo = {}; let cx = null, saida = null, mudo = false; try { mudo = localStorage.getItem('som') === 'off'; } catch { }
// Os arquivos (menos de 200 KB) descem logo depois da página, para o som sair no próprio primeiro clique em vez de chegar atrasado
const baixados = {}, baixar = n => baixados[n] ||= fetch(`som/${n}.mp3?v=3105a9ba`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)); const adianta = () => { if (!mudo && !navigator.connection?.saveData) for (const n in VOL) baixar(n).catch(() => { delete baixados[n]; }); }; if (document.readyState === 'complete') setTimeout(adianta, 800); else addEventListener('load', () => setTimeout(adianta, 800), { once: true });
function abre() { if (cx) { if (cx.state === 'suspended') cx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; cx = new A(); saida = cx.createGain(); saida.gain.value = .8; saida.connect(cx.destination); cx.resume?.();
  for (const n in VOL) baixar(n).then(b => cx.decodeAudioData(b.slice(0))).then(b => { caixa[n] = b; }).catch(() => { }); }
// no toque, alguns celulares só liberam o áudio quando o dedo levanta: por isso pointerup e click também
for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (!mudo) abre(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (cx) document.hidden ? cx.suspend() : mudo || cx.resume(); });
// espera: segundos até tocar; tom: 1 é o original; tarde: no primeiro toque o som ainda está baixando, então vale esperar um pouco
export function som(n, { espera = 0, tom = 1, vol = 1, despedida = false } = {}) { if ((mudo && !despedida) || !cx) return; const agora = performance.now(); if (agora - (ultimo[n] || 0) < 45) return; ultimo[n] = agora;
  const toca = () => { if ((mudo && !despedida) || cx.state === 'closed') return; const s = cx.createBufferSource(), g = cx.createGain(); s.buffer = caixa[n]; s.playbackRate.value = tom; g.gain.value = VOL[n] * vol; s.connect(g).connect(saida); s.start(cx.currentTime + Math.max(0, espera - (performance.now() - agora) / 1000)); window.__sons?.push(n); };
  if (caixa[n]) toca(); else { let k = 0; const t = setInterval(() => { if (caixa[n]) { clearInterval(t); toca(); } else if (++k > 14) clearInterval(t); }, 40); } }
export const estaMudo = () => mudo, contexto = () => { abre(); return cx; };
export function alterna() { mudo = !mudo; try { localStorage.setItem('som', mudo ? 'off' : 'on'); } catch { } if (!mudo) abre(); som('menu', mudo ? { tom: .68, despedida: true } : { tom: 1.12 }); return mudo; } // agudo ao ligar, grave ao desligar (o último antes do silêncio)
