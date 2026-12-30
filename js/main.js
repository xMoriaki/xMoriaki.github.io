import { nome, chamada, mural } from '../dados.js?v=47f997ff';
import { CASCAS } from './cascas.js?v=47f997ff';
import { LISTAS, montar, menu } from './telas.js?v=47f997ff';
import { som, alterna, estaMudo } from './som.js?v=47f997ff';
import { montarRedes } from './redes.js?v=47f997ff';
import { imagem } from './viva.js?v=47f997ff'; import { animarNome } from './nome.js?v=47f997ff';
const $ = s => document.querySelector(s), tela = $('#tela'), casca = $('#casca'), dica = $('#dica'), etq = $('#etiquetas'), barra = $('#barra'), orbe = $('#orbe'), men = $('#menu'), NOMES = { videos: 'Videos', shorts: 'Shorts', thumbs: 'Thumbnails' };
$('#topo h1').append(imagem(Object.assign(new Image(), { src: 'img/nome.webp?v=47f997ff', alt: nome, width: 1033, height: 240 }))); $('#topo p').append(imagem(Object.assign(new Image(), { src: 'img/frase.webp?v=47f997ff', alt: chamada, width: 920, height: 114 }))); // Comic Sans em imagem: celular não tem a fonte (refs/nome/pecas.py refaz)
const hora = () => { $('#hora').textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }; hora(); setInterval(hora, 15000);
const abreMenu = v => { if (men.hidden === v) som(v ? 'menu' : 'fecha'); men.hidden = !v; orbe.setAttribute('aria-expanded', v); }; menu(men, () => abreMenu(false)); orbe.onclick = () => abreMenu(men.hidden); addEventListener('pointerdown', e => { if (!men.hidden && !e.target.closest('#menu,#orbe')) abreMenu(false); });
const bSom = $('#som'), pinta = () => { bSom.setAttribute('aria-pressed', !estaMudo()); bSom.title = estaMudo() ? 'Sound off' : 'Sound on'; }; pinta(); bSom.onclick = () => { alterna(); pinta(); };
$('#toca').onclick = async () => { const { alternar } = await import('./playlist.js?v=47f997ff'); abreMenu(false); alternar(); };
// Som de passar o mouse: um por entrada, venha de onde vier. O aparelho do morro, a etiqueta dele e o botão da barra são a mesma coisa (mesma chave), então ir de um para o outro não repete
const TOM = { videos: .92, shorts: 1.08, thumbs: 1.24 }; let emCima = null, antes = null, saiu = 0, mx = -1, my = -1;
function pisar(chave, quieto) { if (chave === emCima) return; const agora = performance.now(); if (emCima) { antes = emCima; saiu = agora; } emCima = chave; if (!chave || quieto || chave === antes && agora - saiu < 260) return; som('passa', { canal: 'passar', sempre: true, tom: TOM[chave] || 1, vol: TOM[chave] ? 2.4 : 1.3 }); }
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, true); // tela nova aparecendo embaixo do mouse parado não conta como passar o mouse
addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || e.target.id === 'cena') return; const b = e.target.closest?.('a,button'); pisar(b && (b.closest('#etiquetas,#barra') && (b.dataset.alvo || TOM[b.hash?.slice(1)] && b.hash.slice(1)) || b), e.clientX === mx && e.clientY === my); }); // no cenário quem avisa é a cena (aoPassar)
let tBalao; montarRedes($('#redes'), (b, texto) => { som('boneco'); const r = b.getBoundingClientRect(); dica.textContent = texto; dica.classList.add('on', 'balao'); dica.style.transform = `translate(${Math.max(8, Math.min(innerWidth - dica.offsetWidth - 8, r.x + r.width / 2 - dica.offsetWidth / 2))}px,${r.y - dica.offsetHeight - 8}px)`; clearTimeout(tBalao); tBalao = setTimeout(() => dica.classList.remove('on', 'balao'), 1800); });
const demora = setTimeout(() => document.body.classList.add('atalhos'), 5000); // 3D demorando: no celular, os botões aparecem na barra para ninguém ficar esperando
const LIGA = { videos: 'pc', shorts: 'celular', thumbs: 'camera' };
let cena = null, alvo = null, vista = null, vez = 0; const pequeno = () => innerWidth < 760 || innerHeight < 480;
const ler = () => { const [a, n] = location.hash.slice(1).split('/'); if (!LISTAS[a]) return [null, null]; const i = parseInt(n, 10) - 1; return [a, LISTAS[a][i] ? i : null]; };
function encaixar(r, a) { // no computador a página fica dentro da tela do aparelho; no celular ela cresce até ocupar tudo
  const cheio = pequeno() || !r; tela.classList.toggle('cheia', cheio); casca.hidden = cheio; if (!cheio) { const [x, y, w, h] = CASCAS[a]; casca.style.cssText = `left:${r.x - x * r.w}px;top:${r.y - y * r.h}px;width:${w * r.w}px;height:${h * r.h}px;background-image:url(img/casca_${a}.webp?v=47f997ff)`; } if (cheio) { tela.style.cssText = r ? `--c:${Math.max(0, r.y)}px ${Math.max(0, innerWidth - r.x - r.w)}px ${Math.max(0, innerHeight - r.y - r.h)}px ${Math.max(0, r.x)}px` : '--c:45% 45% 45% 45%'; } else tela.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`; }
async function rota() {
  const [a, i] = ler(), eu = ++vez; if (a && !vista && !navigator.connection?.saveData) for (const it of LISTAS[a].slice(0, 8)) new Image().src = a === 'thumbs' && it.mini || it.capa; // as capas descem durante a viagem da câmera
  abreMenu(false); barra.querySelectorAll('a').forEach(l => l.dataset.alvo === a ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current')); document.body.classList.toggle('dentro', !!a); document.body.dataset.tela = a || '';
  if (a && a === alvo && vista) { som('toque'); trocar(a, i); return; }
  // clique na hora, e o sopro cresce junto com a câmera: a parte mais forte cai no meio do voo e ele termina quando o aparelho liga
  if (!a) som('volta', { canal: 'viagem' }); else if (cena) { som('menu', { vol: .6 }); som('voo', { canal: 'viagem', espera: vista ? .2 : .36, tom: vista ? .8 : .75 }); }
  if (vista) { vista.sair?.(); tela.classList.remove('on'); casca.classList.remove('on'); cena?.pausar(false); await new Promise(r => setTimeout(r, 170)); if (eu !== vez) return; tela.hidden = true; tela.replaceChildren(); vista = null; }
  alvo = a; if (!a) { document.title = nome + ', video editor'; cena?.voltar(); return; }
  document.title = nome + ', ' + NOMES[a].toLowerCase(); let r = null; if (cena) { r = await cena.focar(a); if (eu !== vez || !r) return; }
  encaixar(r, a); tela.dataset.alvo = a; tela.hidden = false; trocar(a, i); tela.getBoundingClientRect(); tela.classList.add('on'); casca.classList.add('on'); som(LIGA[a], { canal: 'viagem' }); if (cena && pequeno()) setTimeout(() => { if (vista && eu === vez) cena.pausar(true); }, 500); }
function trocar(a, i) { vista?.sair?.(); vista = montar(a, i); tela.replaceChildren(vista); tela.setAttribute('aria-label', NOMES[a]); vista.aoEntrar?.(); }
addEventListener('hashchange', rota); addEventListener('keydown', e => { if (e.key === 'Escape') { if (!men.hidden) abreMenu(false); else if (document.body.classList.contains('tudo')) vista?.tecla?.('Escape'); else if (alvo) location.hash = ''; } else if (vista?.tecla && !/INPUT|VIDEO/.test(e.target.tagName) && !(e.key === ' ' && e.target.closest?.('a,button')) && !e.ctrlKey && !e.metaKey && !e.altKey && vista.tecla(e.key) !== false) e.preventDefault(); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (alvo && vista && cena) encaixar(cena.retangulo(alvo), alvo); }, 120); });
try {
  if (location.search.includes('leve')) throw new Error('versão leve pedida no endereço');
  const { criarCena } = await import('./cena.js?v=47f997ff'), et = {}; let px = 0, py = 0, some = 0, ate = 0; addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, true);
  for (const a in NOMES) { const l = et[a] = document.createElement('a'); l.href = '#' + a; l.innerHTML = `<span class="gel"><b>${NOMES[a]}</b></span>`; l.tabIndex = -1; etq.append(l); }
  const larg = {}, mede = () => { for (const a in et) larg[a] = et[a].offsetWidth; }; mede(); addEventListener('resize', mede);
  cena = await criarCena({ canvas: $('#cena'), itens: { ...LISTAS, mural }, aoEscolher: (a, it) => { const i = it ? LISTAS[a].indexOf(it) : -1; location.hash = i >= 0 ? `${a}/${i + 1}` : a; },
    aoPassar: (it, qual) => { if (matchMedia('(hover: hover)').matches) pisar(qual || it || null); if (dica.classList.contains('balao') || !it && performance.now() < ate) return; dica.classList.toggle('on', !!it); if (it) { dica.textContent = it.tipo === 'mini' ? it.titulo : `${it.titulo} · ${{ video: 'video', short: 'short', thumb: 'thumbnail' }[it.tipo]}`; dica.style.transform = `translate(${Math.min(innerWidth - 190, px + 16)}px,${Math.max(8, py - 44)}px)`; } },
    aoBrincar: it => { ate = performance.now() + 1450; som(it.som, { tom: it.tom || 1 }); dica.textContent = it.titulo; dica.style.transform = `translate(${Math.max(8, Math.min(innerWidth - 170, px - 60))}px,${Math.max(8, py - 96)}px)`; dica.classList.add('on'); clearTimeout(some); some = setTimeout(() => dica.classList.remove('on'), 1500); }, aoSoar: (n, vol) => som(n, { vol }), aoGirar: () => som('passa', { vol: .8, tom: .8 }),
    aoQuadro: ({ foco, convite }) => { if (!foco) for (const a in et) { if (et[a].__c !== (convite === a)) et[a].classList.toggle('chama', et[a].__c = convite === a); const p = cena ? cena.projeta(a) : { x: -999, y: 0 }; et[a].style.transform = `translate(-50%,-100%) translate(${Math.max(larg[a] / 2 + 6, Math.min(innerWidth - larg[a] / 2 - 6, p.x)).toFixed(1)}px,${p.y.toFixed(1)}px)`; } } });
  window.__cena = cena; clearTimeout(demora); document.body.classList.remove('atalhos'); document.body.classList.add('pronto'); animarNome($('#topo h1'));
} catch (err) { console.error(err); document.body.classList.add('sem3d', 'atalhos', 'pronto'); }
if (ler()[0]) rota();
// O GitHub deixa a página guardada no navegador por 10 minutos, e tem quem deixe a aba aberta por horas. Ao abrir e ao voltar para a aba, o site confere se há versão nova.
// Se houver, vai para ela com outro endereço (?n=), que não está guardado; nunca com um trabalho aberto, com o menu aberto ou com música tocando
const versao = document.querySelector('script[src*="main.js?v="]')?.src.split('?v=')[1]; let conferi = -1e9;
async function atualiza() { if (document.hidden || performance.now() - conferi < 60000) return; conferi = performance.now(); try { const nova = (await (await fetch('./?' + Date.now(), { cache: 'no-store' })).text()).match(/main\.js\?v=(\w+)/)?.[1], q = new URLSearchParams(location.search); if (!nova || nova === versao || q.get('n') === nova || alvo && performance.now() > 6000 || !men.hidden || document.querySelector('#toca.tocando')) return; q.set('n', nova); location.replace('?' + q + location.hash); } catch { } }
if (versao) { atualiza(); document.addEventListener('visibilitychange', atualiza); addEventListener('focus', atualiza); }
