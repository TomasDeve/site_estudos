// Junta vídeo H.264 e voz AAC, já codificados, num MP4 com o índice na frente (começa a tocar antes de baixar tudo).
const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const caixa = (tipo, ...partes) => { const c = Buffer.concat(partes); return Buffer.concat([u32(c.length + 8), Buffer.from(tipo, "latin1"), c]); };
const zeros = (n) => Buffer.alloc(n);
const MATRIZ = Buffer.concat([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));
const lista = (l) => { const b = Buffer.alloc(l.length * 4); l.forEach((n, i) => b.writeUInt32BE(n, i * 4)); return b; };

/** tamV/tamA = tamanho de cada quadro; chave = 1 nos quadros inteiros. O som entra adiantado do atraso do codificador. */
export function montarMp4({ fps, largura, altura, avcC, video, tamV, chave, asc, audio, tamA, hz = 48000, atraso = 1024 }) {
  const ESC = 90000, passo = ESC / fps, MIL = 1000, durV = Math.round((tamV.length / fps) * MIL), durA = Math.round(((tamA.length * 1024 - atraso) / hz) * MIL), dur = Math.max(durV, durA);
  // um segundo de vídeo, um segundo de voz, e assim por diante
  const blocos = [];
  let iv = 0, ia = 0, pv = 0, pa = 0;
  while (iv < tamV.length || ia < tamA.length) {
    const nv = Math.min(fps, tamV.length - iv), bv = tamV.slice(iv, iv + nv).reduce((s, x) => s + x, 0);
    if (nv) blocos.push({ v: true, n: nv, dados: video.subarray(pv, pv + bv) });
    iv += nv; pv += bv;
    const ate = iv >= tamV.length ? tamA.length : Math.min(tamA.length, Math.ceil((iv / fps) * (hz / 1024))), na = ate - ia, ba = tamA.slice(ia, ate).reduce((s, x) => s + x, 0);
    if (na > 0) blocos.push({ v: false, n: na, dados: audio.subarray(pa, pa + ba) });
    ia = ate; pa += ba;
  }
  const ftyp = caixa("ftyp", Buffer.from("isom"), u32(512), Buffer.from("isomiso2avc1mp41"));
  const stsc = (q) => { const s = []; let ult = -1, k = 0; for (const b of blocos) if (b.v === q) { k++; if (b.n !== ult) { s.push(k, b.n, 1); ult = b.n; } } return caixa("stsc", u32(0), u32(s.length / 3), lista(s)); };
  const moov = (ini) => {
    const desl = { true: [], false: [] };
    let p = ini;
    for (const b of blocos) { desl[b.v].push(p); p += b.dados.length; }
    const trilha = (id, v, entrada, escala, duracao, tam, delta, extra, corte) => {
      const stbl = caixa("stbl", caixa("stsd", u32(0), u32(1), entrada), caixa("stts", u32(0), u32(1), u32(tam.length), u32(delta)), ...extra, stsc(v), caixa("stsz", u32(0), u32(0), u32(tam.length), lista(tam)), caixa("stco", u32(0), u32(desl[v].length), lista(desl[v])));
      const minf = caixa("minf", v ? caixa("vmhd", u32(1), zeros(8)) : caixa("smhd", zeros(8)), caixa("dinf", caixa("dref", u32(0), u32(1), caixa("url ", u32(1)))), stbl);
      const mdia = caixa("mdia", caixa("mdhd", zeros(12), u32(escala), u32(duracao), u16(0x4275), u16(0)), caixa("hdlr", zeros(8), Buffer.from(v ? "vide" : "soun"), zeros(12), Buffer.from(v ? "Video\0" : "Voz\0")), minf);
      const ms = Math.round(((duracao - corte) / escala) * MIL);
      return caixa("trak", caixa("tkhd", u32(7), zeros(8), u32(id), zeros(4), u32(ms), zeros(8), u16(0), u16(0), u16(v ? 0 : 0x100), u16(0), MATRIZ, u32(v ? largura * 65536 : 0), u32(v ? altura * 65536 : 0)), caixa("edts", caixa("elst", u32(0), u32(1), u32(ms), u32(corte), u32(0x10000))), mdia);
    };
    const cor = caixa("colr", Buffer.from("nclx"), u16(1), u16(1), u16(1), Buffer.from([0]));
    const avc1 = caixa("avc1", zeros(6), u16(1), zeros(16), u16(largura), u16(altura), u32(0x480000), u32(0x480000), u32(0), u16(1), zeros(32), u16(24), u16(0xffff), caixa("avcC", Buffer.from(avcC)), cor);
    const d = (tag, corpo) => Buffer.concat([Buffer.from([tag, corpo.length]), corpo]);
    const esds = caixa("esds", u32(0), d(3, Buffer.concat([u16(2), Buffer.from([0]), d(4, Buffer.concat([Buffer.from([0x40, 0x15, 0, 0, 0]), u32(96000), u32(96000), d(5, Buffer.from(asc))])), d(6, Buffer.from([2]))])));
    const mp4a = caixa("mp4a", zeros(6), u16(1), zeros(8), u16(1), u16(16), zeros(4), u32(hz * 65536), esds);
    const inteiros = chave.flatMap((k, i) => (k ? [i + 1] : []));
    return caixa("moov", caixa("mvhd", zeros(12), u32(MIL), u32(dur), u32(0x10000), u16(0x100), zeros(10), MATRIZ, zeros(24), u32(3)),
      trilha(1, true, avc1, ESC, tamV.length * passo, tamV, passo, [caixa("stss", u32(0), u32(inteiros.length), lista(inteiros))], 0),
      trilha(2, false, mp4a, hz, tamA.length * 1024, tamA, 1024, [], atraso));
  };
  const dados = Buffer.concat(blocos.map((b) => b.dados)), tam = moov(0).length;
  return Buffer.concat([ftyp, moov(ftyp.length + tam + 8), u32(dados.length + 8), Buffer.from("mdat"), dados]);
}
