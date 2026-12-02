// Batalha Naval contra o computador.
// Cada lado tem uma frota escondida num mar quadriculado (colunas com letras, linhas com números).
// Dispara-se casa a casa, à vez, e quem acerta volta a disparar. Os barcos nunca se tocam, nem pelos cantos:
// quando um barco vai ao fundo, as casas à volta ficam marcadas como água, nos dois mares.
// Ganha quem afundar primeiro a frota toda do outro.
// Com espaço, vêem-se os dois mares ao mesmo tempo. Num ecrã pequeno vê-se um de cada vez e o jogo troca sozinho:
// mostra a frota da pessoa enquanto o computador dispara e volta ao mar do computador na vez da pessoa.
import { el, som, aviso, elogio, consolo, escolher, festa, verRecorde } from '../util.js';
import { preparar, espaco, registo, contar, FIM, SUA_VEZ } from './tabuleiro.js';

const NIVEIS = {
  1: { n: 6, barcos: [3, 2, 2] },
  2: { n: 8, barcos: [4, 3, 2, 2] },
  3: { n: 8, barcos: [4, 3, 3, 2, 2] },
  4: { n: 10, barcos: [5, 4, 3, 3, 2] },
};
const NOME = { 2: 'submarino', 3: 'cruzador', 4: 'couraçado', 5: 'porta-aviões' };
const PLURAL = { 2: 'submarinos', 3: 'cruzadores', 4: 'couraçados', 5: 'porta-aviões' };
const QUANTOS = ['', 'um', 'dois', 'três', 'quatro'];
const LETRAS = 'ABCDEFGHIJ';

// Estado de cada casa, tal como o vê quem dispara.
const POR_DISPARAR = 0;
const AGUA = 1; // tiro na água
const AGUA_CERTA = 2; // ao lado de um barco afundado: só pode ser água (marcada sozinha)
const TOCADO = 3; // acertou num barco que ainda flutua
const AFUNDADO = 4; // casa de um barco que já foi ao fundo

const ESPERA_PC = 700; // ms que o computador «aponta» antes de disparar
const VER_TIRO = 1300; // ms para ler o resultado de um tiro do computador
const GAP = 2; // px entre casas

const nomeCasa = (i, n) => `${LETRAS[i % n]}${Math.floor(i / n) + 1}`;

// Casas vizinhas de i (com ou sem as dos cantos).
function vizinhas(i, n, cantos) {
  const r = Math.floor(i / n);
  const c = i % n;
  const v = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if ((!dr && !dc) || (!cantos && dr && dc)) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) v.push(rr * n + cc);
    }
  }
  return v;
}

// Todas as posições possíveis de um barco de `tam` casas, deitado ou de pé.
function posicoes(n, tam) {
  const res = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (c + tam <= n) {
        const p = [];
        for (let k = 0; k < tam; k++) p.push(r * n + c + k);
        res.push(p);
      }
      if (r + tam <= n) {
        const p = [];
        for (let k = 0; k < tam; k++) p.push((r + k) * n + c);
        res.push(p);
      }
    }
  }
  return res;
}

// Frota ao acaso, sem barcos a tocar-se.
function novaFrota(n, tamanhos) {
  for (let tentativa = 0; tentativa < 300; tentativa++) {
    const ocupada = [];
    for (let i = 0; i < n * n; i++) ocupada.push(false);
    const barcos = [];
    for (let b = 0; b < tamanhos.length; b++) {
      const livres = posicoes(n, tamanhos[b]).filter(p => p.every(i => !ocupada[i]));
      if (!livres.length) break;
      const casas = escolher(livres);
      casas.forEach(i => {
        ocupada[i] = true;
        vizinhas(i, n, true).forEach(v => { ocupada[v] = true; });
      });
      barcos.push({ tam: tamanhos[b], casas, tocadas: 0 });
    }
    if (barcos.length === tamanhos.length) return barcos;
  }
  return null;
}

function novoMar(n, barcos) {
  const barcoEm = [];
  const estado = [];
  for (let i = 0; i < n * n; i++) { barcoEm.push(-1); estado.push(POR_DISPARAR); }
  barcos.forEach((b, k) => b.casas.forEach(i => { barcoEm[i] = k; }));
  return { n, barcos, barcoEm, estado, afundados: 0, tiros: 0, acertos: 0 };
}

// Dispara para a casa i. Devolve { res: 'agua' | 'tocado' | 'afundou', barco }.
function disparar(mar, i) {
  mar.tiros++;
  const k = mar.barcoEm[i];
  if (k < 0) { mar.estado[i] = AGUA; return { res: 'agua' }; }
  const b = mar.barcos[k];
  mar.acertos++;
  b.tocadas++;
  mar.estado[i] = TOCADO;
  if (b.tocadas < b.tam) return { res: 'tocado', barco: b };
  mar.afundados++;
  b.casas.forEach(c => { mar.estado[c] = AFUNDADO; });
  b.casas.forEach(c => vizinhas(c, mar.n, true).forEach(v => { if (mar.estado[v] === POR_DISPARAR) mar.estado[v] = AGUA_CERTA; }));
  return { res: 'afundou', barco: b };
}

/* ---------- Frases ---------- */
// «um couraçado (4 casas), um cruzador (3 casas) e dois submarinos (2 casas cada)»
function listaBarcos(tamanhos, comCasas) {
  const grupos = [];
  tamanhos.slice().sort((a, b) => b - a).forEach(t => {
    const g = grupos.filter(x => x.t === t)[0];
    if (g) g.q++; else grupos.push({ t, q: 1 });
  });
  const partes = grupos.map(g => `${QUANTOS[g.q]} ${g.q > 1 ? PLURAL[g.t] : NOME[g.t]}${comCasas ? ` (${g.t} casas${g.q > 1 ? ' cada' : ''})` : ''}`);
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} e ${partes[partes.length - 1]}` : partes[0];
}
const aFlutuar = mar => mar.barcos.filter(b => b.tocadas < b.tam).map(b => b.tam);
function faltam(mar) {
  const resto = aFlutuar(mar);
  return `${resto.length > 1 ? 'Faltam' : 'Falta'} ${listaBarcos(resto, false)}.`;
}
const quantosDe = (mar, tam) => mar.barcos.filter(b => b.tam === tam).length;

/* ---------- O computador a disparar ---------- */
// Só usa o que já sabe: o estado das casas e o tamanho dos barcos que ainda flutuam (como a pessoa).
function tiroComputador(mar, nivel) {
  const { n, estado } = mar;
  const livres = [];
  const tocadas = [];
  for (let i = 0; i < n * n; i++) {
    if (estado[i] === POR_DISPARAR) livres.push(i);
    else if (estado[i] === TOCADO) tocadas.push(i);
  }
  if (nivel <= 1) return escolher(livres);
  if (nivel >= 4) return tiroProvavel(mar, livres, tocadas);
  if (tocadas.length) {
    // Já acertou num barco que ainda flutua: procura à volta. No nível 3, segue a linha do barco.
    if (nivel === 3) {
      const linha = seguirLinha(mar, tocadas);
      if (linha.length) return escolher(linha);
    }
    const perto = [];
    tocadas.forEach(t => vizinhas(t, n, false).forEach(v => { if (estado[v] === POR_DISPARAR && perto.indexOf(v) < 0) perto.push(v); }));
    if (perto.length) return escolher(perto);
  }
  if (nivel === 3) {
    // Dispara em casas espaçadas pelo tamanho do barco mais pequeno: nenhum barco cabe entre elas.
    const menor = Math.min.apply(null, aFlutuar(mar));
    const espacadas = livres.filter(i => (Math.floor(i / n) + (i % n)) % menor === 0);
    if (espacadas.length) return escolher(espacadas);
  }
  return escolher(livres);
}

// Casas por disparar nas pontas de duas ou mais casas tocadas seguidas.
function seguirLinha(mar, tocadas) {
  const { n, estado } = mar;
  const res = [];
  const dentro = (r, c) => r >= 0 && r < n && c >= 0 && c < n;
  tocadas.forEach(t => {
    const r = Math.floor(t / n);
    const c = t % n;
    [[0, 1], [1, 0]].forEach(d => {
      if (!dentro(r + d[0], c + d[1]) || estado[(r + d[0]) * n + c + d[1]] !== TOCADO) return;
      [-1, 1].forEach(s => {
        let rr = r;
        let cc = c;
        while (dentro(rr, cc) && estado[rr * n + cc] === TOCADO) { rr += d[0] * s; cc += d[1] * s; }
        if (dentro(rr, cc) && estado[rr * n + cc] === POR_DISPARAR) res.push(rr * n + cc);
      });
    });
  });
  return res;
}

// Mestre: conta, para cada casa, de quantas maneiras os barcos que faltam lá podem estar e dispara na mais provável.
// Depois de acertar, só conta as posições que passam pelas casas tocadas (e valem mais quantas mais tocarem).
function tiroProvavel(mar, livres, tocadas) {
  const { n, estado } = mar;
  const peso = [];
  for (let i = 0; i < n * n; i++) peso.push(0);
  const aCacar = tocadas.length > 0;
  aFlutuar(mar).forEach(tam => {
    posicoes(n, tam).forEach(p => {
      let tocaAqui = 0;
      for (let k = 0; k < p.length; k++) {
        const e = estado[p[k]];
        if (e === AGUA || e === AGUA_CERTA || e === AFUNDADO) return;
        if (e === TOCADO) tocaAqui++;
      }
      if (aCacar && !tocaAqui) return;
      const w = aCacar ? Math.pow(8, tocaAqui) : 1;
      p.forEach(i => { if (estado[i] === POR_DISPARAR) peso[i] += w; });
    });
  });
  let max = 0;
  livres.forEach(i => { if (peso[i] > max) max = peso[i]; });
  return escolher(max ? livres.filter(i => peso[i] === max) : livres);
}

/* =====================================================================
   O jogo
   ===================================================================== */
export function batalhaNaval(alvo, { nivel, aoTerminar }) {
  const cfg = NIVEIS[nivel] || NIVEIS[1];
  const n = cfg.n;
  const total = cfg.barcos.length;
  const j = preparar(alvo, 'tab-bn', '');
  const dica = j.raiz.querySelector('.tab-dica');
  const infoDele = el('span', {});
  const infoMeus = el('span', {});
  j.info.append(infoDele, infoMeus);

  // Um mar: grelha com as letras em cima e os números ao lado. Só o do computador tem casas para tocar.
  function criarMar(doComputador) {
    const casas = [];
    const g = el('div', { class: `bn-grelha${doComputador ? ' dele' : ' meu'}` });
    g.append(el('span', { class: 'bn-rot', 'aria-hidden': 'true' }));
    for (let c = 0; c < n; c++) g.append(el('span', { class: 'bn-rot', 'aria-hidden': 'true' }, LETRAS[c]));
    for (let r = 0; r < n; r++) {
      g.append(el('span', { class: 'bn-rot', 'aria-hidden': 'true' }, String(r + 1)));
      for (let c = 0; c < n; c++) {
        const i = r * n + c;
        const casa = doComputador
          ? el('button', { class: 'bn-casa', type: 'button', onclick: () => tocar(i) })
          : el('span', { class: 'bn-casa' });
        casas.push(casa);
        g.append(casa);
      }
    }
    return { g, casas };
  }
  const mDele = criarMar(true);
  const mMeu = criarMar(false);
  const ladoDele = el('div', { class: 'bn-lado dele' }, el('h3', { class: 'bn-titulo' }, '🎯 Mar do computador'), mDele.g);
  const ladoMeu = el('div', { class: 'bn-lado meu' }, el('h3', { class: 'bn-titulo' }, '🚢 A sua frota'), mMeu.g);
  const mares = el('div', { class: 'bn-mares' }, ladoDele, ladoMeu);
  j.area.append(mares);

  const btnMudar = el('button', { class: 'btn claro', type: 'button', onclick: mudarBarcos }, '🔀 Baralhar');
  const btnComecar = el('button', { class: 'btn verde', type: 'button', onclick: comecar }, '▶ Começar');
  const btnVer = el('button', { class: 'btn claro bn-ver', type: 'button', onclick: trocarVista }, '🚢 Ver frota');
  const btnDesistir = el('button', { class: 'btn claro tab-desistir', type: 'button', onclick: desistir }, '🏳️ Desistir');

  let fase = 'preparar'; // 'preparar' → 'batalha' → 'fim'
  let modo = 'um'; // 'um' (um mar de cada vez), 'lado' (lado a lado) ou 'pilha' (um por cima do outro)
  let vista = 'meu'; // no modo 'um': que mar está à vista
  let aJogar = false;
  let acabou = false;
  let meuMar = novoMar(n, novaFrota(n, cfg.barcos));
  let deleMar = null;
  const ultimo = { dele: -1, meu: -1 };

  // Tamanho das casas de um mar; o lado (título + grelha) fica com a largura exata da grelha.
  function medir(m, lado, passo) {
    const cel = Math.max(12, passo - GAP);
    const rot = Math.max(12, Math.round(passo * 0.6) - GAP);
    m.g.style.gridTemplateColumns = `${rot}px repeat(${n}, ${cel}px)`;
    m.g.style.gridTemplateRows = `${rot}px repeat(${n}, ${cel}px)`;
    m.g.style.setProperty('--cel', `${cel}px`);
    lado.style.width = `${rot + n * passo + 10}px`; // + moldura (4 + 6 px)
  }

  // Escolhe a arrumação que deixa as casas maiores. Os dois mares só ficam à vista ao mesmo tempo quando as
  // casas do mar do computador continuam grandes (tablets e computadores); senão, vê-se um de cada vez.
  // Num ecrã deitado (tablet ou computador), os textos e os botões passam para a esquerda e os mares ficam com
  // a altura toda, à direita.
  const ESQUERDA = 280 + 22; // coluna da esquerda + intervalo (ver .tab-bn.bn-paisagem no CSS)
  j.ajustar = () => {
    const paisagem = window.innerWidth >= 700 && window.innerWidth > window.innerHeight * 1.25;
    j.raiz.classList.toggle('bn-paisagem', paisagem);
    const { largura, altura } = espaco(alvo, mares, paisagem ? 24 : (j.acoes.offsetHeight || 60) + 38);
    const est = getComputedStyle(alvo);
    const util = (alvo.clientWidth || window.innerWidth) - (parseFloat(est.paddingLeft) || 0) - (parseFloat(est.paddingRight) || 0);
    const k = n + 0.6; // n casas + a coluna dos números
    const W = (paisagem ? Math.min(util, 1100) - ESQUERDA : largura) - 12; // menos a moldura azul da grelha
    const H = altura - 12;
    const TIT = 34; // título por cima de cada mar
    const um = Math.min(W / k, (H - TIT) / k);
    const lado = Math.min((W - 20) / (k * 1.6), (H - TIT) / k);
    const pilha = Math.min(W / k, (H - 2 * TIT - 12) / (k * 1.6));
    const dois = Math.max(lado, pilha);
    if (fase === 'preparar') modo = 'um';
    else modo = dois >= 36 ? (lado >= pilha ? 'lado' : 'pilha') : 'um';
    const passo = Math.floor(Math.max(26, Math.min(modo === 'um' ? um : dois, 60)));
    medir(mDele, ladoDele, passo);
    medir(mMeu, ladoMeu, modo === 'um' ? passo : Math.max(16, Math.floor(passo * 0.6)));
    mostrar();
  };

  function mostrar(v) {
    if (v) vista = v;
    mares.className = `bn-mares ${fase === 'preparar' ? 'preparar' : modo}`;
    ladoDele.classList.toggle('escondido', fase === 'preparar' || (modo === 'um' && vista !== 'dele'));
    ladoMeu.classList.toggle('escondido', fase !== 'preparar' && modo === 'um' && vista !== 'meu');
    ladoDele.classList.toggle('vez', aJogar);
    btnVer.style.display = fase === 'batalha' && modo === 'um' ? '' : 'none';
    btnVer.textContent = vista === 'meu' ? '🎯 Disparar' : '🚢 Ver frota';
    btnVer.disabled = !aJogar;
  }

  // Classes de uma casa com barco: as pontas ficam redondas, como um casco.
  function forma(mar, i) {
    const b = mar.barcos[mar.barcoEm[i]];
    const deitado = b.casas[1] - b.casas[0] === 1;
    const p = b.casas.indexOf(i);
    let c = ' barco';
    if (p === 0) c += deitado ? ' ini-h' : ' ini-v';
    if (p === b.casas.length - 1) c += deitado ? ' fim-h' : ' fim-v';
    return c;
  }

  function pintar(mar, m, meu) {
    if (!mar) return;
    for (let i = 0; i < n * n; i++) {
      const e = mar.estado[i];
      const temBarco = mar.barcoEm[i] >= 0;
      let cls = 'bn-casa';
      let txt = meu ? 'mar' : 'por disparar';
      if (e === AGUA) { cls += ' agua'; txt = 'água'; } else if (e === AGUA_CERTA) { cls += ' agua certa'; txt = 'água'; } else if (e === TOCADO) { cls += ' tocado'; txt = 'barco atingido'; } else if (e === AFUNDADO) { cls += ' afundado'; txt = 'barco afundado'; }
      // Os barcos da pessoa vêem-se sempre; os do computador só depois de afundados (ou no fim do jogo).
      if (temBarco && (meu || e === AFUNDADO || acabou)) {
        cls += forma(mar, i);
        if (!meu && e === POR_DISPARAR) { cls += ' revelado'; txt = 'barco que ficou por afundar'; } else if (meu && e === POR_DISPARAR) txt = 'barco seu';
      }
      if (i === (meu ? ultimo.meu : ultimo.dele)) cls += ' ultimo';
      m.casas[i].className = cls;
      m.casas[i].setAttribute('aria-label', `${nomeCasa(i, n)}: ${txt}`);
    }
  }

  function desenhar() {
    pintar(meuMar, mMeu, true);
    pintar(deleMar, mDele, false);
    if (fase === 'preparar') {
      infoDele.textContent = `🌊 Mar ${n}×${n}`;
      infoMeus.textContent = `🚢 ${total} barcos`;
    } else {
      // Durante a batalha basta uma etiqueta (num telemóvel, duas já não cabem na mesma linha);
      // a frota da pessoa vê-se no mar dela.
      infoDele.textContent = `🎯 Afundou ${deleMar.afundados} de ${total} barcos`;
      infoMeus.style.display = 'none';
    }
    mostrar();
  }

  /* ---------- Antes de começar: a frota da pessoa ---------- */
  function mudarBarcos() {
    meuMar = novoMar(n, novaFrota(n, cfg.barcos));
    som.peca();
    desenhar();
  }

  function comecar() {
    fase = 'batalha';
    deleMar = novoMar(n, novaFrota(n, cfg.barcos));
    dica.textContent = 'Quem acerta, volta a disparar.';
    j.acoes.textContent = '';
    j.acoes.append(btnVer, btnDesistir);
    som.clique();
    window.scrollTo(0, 0);
    suaVez(`${SUA_VEZ}: toque numa casa para disparar.`);
    j.ajustar();
  }

  /* ---------- Vez da pessoa ---------- */
  function suaVez(texto) {
    if (acabou) return;
    aJogar = true;
    vista = 'dele';
    j.dizer('vez', texto || SUA_VEZ);
    desenhar();
  }

  function trocarVista() {
    if (!aJogar) return;
    mostrar(vista === 'meu' ? 'dele' : 'meu');
  }

  function tocar(i) {
    if (!aJogar || acabou) return;
    if (deleMar.estado[i] !== POR_DISPARAR) {
      som.quase();
      aviso(deleMar.estado[i] === AGUA_CERTA
        ? 'Essa casa está ao lado de um barco afundado: só pode ser água. Escolha outra.'
        : 'Já disparou para essa casa. Escolha outra.');
      return;
    }
    const r = disparar(deleMar, i);
    ultimo.dele = i;
    const casa = nomeCasa(i, n);
    if (r.res === 'agua') {
      aJogar = false;
      som.clique();
      j.dizer('info', `💧 ${casa}: água! Agora dispara o computador.`);
      desenhar();
      j.depois(vezDele, modo === 'um' ? 1300 : 900);
    } else if (r.res === 'tocado') {
      som.certo();
      j.dizer('bom', `💥 ${casa}: acertou num barco! Dispare outra vez.`);
      desenhar();
    } else {
      som.par();
      if (deleMar.afundados === total) { aJogar = false; desenhar(); fim(1); return; }
      const qual = quantosDe(deleMar, r.barco.tam) > 1 ? 'um' : 'o';
      j.dizer('bom', `🎉 Afundou ${qual} ${NOME[r.barco.tam]}! Dispare outra vez.`, true);
      aviso(faltam(deleMar));
      desenhar();
    }
  }

  /* ---------- Vez do computador ---------- */
  function vezDele(outraVez) {
    if (acabou) return;
    aJogar = false;
    vista = 'meu';
    j.dizer('pensa', outraVez === true ? '⏳ O computador volta a disparar…' : '⏳ O computador está a apontar…');
    desenhar();
    j.depois(() => {
      const i = tiroComputador(meuMar, nivel);
      const r = disparar(meuMar, i);
      ultimo.meu = i;
      const casa = nomeCasa(i, n);
      if (r.res === 'agua') {
        som.clique();
        j.dizer('info', `💧 O computador disparou para ${casa}: água!`);
        desenhar();
        j.depois(() => suaVez(), VER_TIRO);
      } else if (r.res === 'tocado') {
        som.quase();
        j.dizer('quase', `💥 ${casa}: o computador acertou num barco seu!`);
        desenhar();
        j.depois(() => vezDele(true), VER_TIRO);
      } else {
        som.quase();
        desenhar();
        if (meuMar.afundados === total) { fim(-1); return; }
        const qual = quantosDe(meuMar, r.barco.tam) > 1 ? `um dos seus ${PLURAL[r.barco.tam]}` : `o seu ${NOME[r.barco.tam]}`;
        j.dizer('quase', `O computador afundou ${qual}.`);
        j.depois(() => vezDele(true), VER_TIRO + 300);
      }
    }, ESPERA_PC);
  }

  /* ---------- Desistir e fim ---------- */
  let confirmar = false;
  let tConfirmar = null;
  function desistir() {
    if (acabou) return;
    if (!confirmar) {
      confirmar = true;
      btnDesistir.textContent = 'Tem a certeza? Toque outra vez';
      btnDesistir.classList.add('confirmar');
      tConfirmar = j.depois(() => {
        confirmar = false;
        btnDesistir.textContent = '🏳️ Desistir';
        btnDesistir.classList.remove('confirmar');
      }, 4000);
      return;
    }
    clearTimeout(tConfirmar);
    fim(-1, 'desistiu');
  }

  function fim(quem, motivo) {
    if (acabou) return;
    acabou = true;
    aJogar = false;
    fase = 'fim';
    clearTimeout(tConfirmar);
    btnDesistir.textContent = '🏳️ Desistir';
    btnDesistir.classList.remove('confirmar');
    btnDesistir.disabled = true;
    // No fim mostra-se o mar do computador, com os barcos todos à vista. Se a pessoa perdeu, primeiro
    // deixa-se ver o último barco dela a ir ao fundo.
    if (quem === -1 && !motivo && modo === 'um') j.depois(() => { vista = 'dele'; desenhar(); }, 1600);
    else vista = 'dele';
    desenhar();
    btnVer.style.display = 'none';
    const tiros = deleMar.tiros;
    const pontaria = tiros ? Math.round((100 * deleMar.acertos) / tiros) : 0;
    let estrelas;
    let titulo;
    let rec = null;
    if (quem === 1) {
      estrelas = 3;
      titulo = 'Ganhou a batalha! 🎉';
      contar('batalha', 'ganhos');
      rec = verRecorde(`batalha-${nivel}`, tiros, true);
      som.vitoria();
      festa(['🚢', '🌊', '⭐', '🎉', '✨']);
      j.avisoFinal(`${elogio()} Afundou a frota toda!`);
      j.dizer('bom', `🏆 Ganhou! Afundou a frota toda com ${tiros} tiros.`, true);
    } else {
      estrelas = motivo !== 'desistiu' && deleMar.afundados * 2 >= total ? 2 : 1;
      titulo = motivo === 'desistiu' ? 'Desistiu desta vez' : 'Desta vez ganhou o computador';
      contar('batalha', 'perdidos');
      som.quase();
      j.avisoFinal(`${consolo()} Para a próxima é que é!`, motivo === 'desistiu' ? 1800 : FIM + 900);
      j.dizer('quase', motivo === 'desistiu'
        ? 'Desistiu. Veja onde estavam os barcos do computador.'
        : 'Ganhou o computador. Veja onde estavam os barcos dele.', true);
    }
    const r = registo('batalha');
    j.depois(() => aoTerminar({
      estrelas,
      titulo,
      numeros: [
        { valor: `${deleMar.afundados} de ${total}`, rotulo: 'barcos que afundou' },
        { valor: String(tiros), rotulo: tiros === 1 ? 'tiro' : 'tiros' },
        { valor: `${pontaria}%`, rotulo: 'pontaria (tiros certeiros)' },
        { valor: `${r.ganhos} – ${r.perdidos}`, rotulo: 'vitórias suas – do computador' },
      ],
      recorde: Boolean(rec && rec.bateu && !rec.primeiro),
    }), motivo === 'desistiu' ? 2600 : FIM + 900);
  }

  /* ---------- Início ---------- */
  dica.textContent = `A sua frota: ${listaBarcos(cfg.barcos, false)}.`;
  j.acoes.append(btnMudar, btnComecar);
  j.dizer('info', 'Os barcos nunca se tocam. Pode baralhá-los ou começar já.');
  desenhar(); // primeiro os textos, para medir o espaço que sobra para o mar
  j.ajustar();
  return () => j.fechar();
}
