// Emenda de áudio Opus sem recodificar: tira os pacotes dos Ogg do Google e monta um MP4 só (.m4a),
// com o índice na frente, para o navegador pular para qualquer segundo sem baixar tudo.

/** Pacotes de áudio de um Ogg Opus (sem os dois cabeçalhos). */
export function pacotesOgg(b) {
  const out = [];
  let p = 0, resto = [], preskip = 312;
  while (p < b.length) {
    if (b.toString("latin1", p, p + 4) !== "OggS") throw new Error(`Ogg quebrado no byte ${p}`);
    const n = b[p + 26];
    let q = p + 27 + n, ini = q;
    for (let i = 0; i < n; i++) {
      const s = b[p + 27 + i];
      q += s;
      if (s < 255) {
        out.push(Buffer.concat([...resto, b.subarray(ini, q)]));
        resto = [];
        ini = q;
      }
    }
    if (ini < q) resto.push(b.subarray(ini, q));
    p = q;
  }
  preskip = out[0].readUInt16LE(10);
  const pac = out.slice(2);
  // tudo tem de vir igual (mono, 20 ms, um quadro por pacote): é o que permite emendar
  for (const k of pac) if ((k[0] & 7) !== 0 || !QUADRO_20MS.has(k[0] >> 3)) throw new Error(`Pacote Opus fora do padrão: ${k[0]}`);
  return { pac, preskip };
}
const QUADRO_20MS = new Set([1, 5, 9, 13, 15, 19, 23, 27, 31]);
export const SEGUNDOS_POR_PACOTE = 0.02;
/** 20 ms de silêncio (CELT, mono). */
export const SILENCIO = Buffer.from([0xd8, 0xff, 0xfe]);

const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const caixa = (tipo, ...partes) => {
  const c = Buffer.concat(partes);
  return Buffer.concat([u32(c.length + 8), Buffer.from(tipo, "latin1"), c]);
};
const zeros = (n) => Buffer.alloc(n);
const MATRIZ = Buffer.concat([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));

export function montarM4a(pac, preskip) {
  const N = pac.length, dur = N * 960, POR_BLOCO = 50;
  const ftyp = caixa("ftyp", Buffer.from("isom"), u32(512), Buffer.from("isomiso2mp41"));
  const blocos = Math.ceil(N / POR_BLOCO), resto = N % POR_BLOCO;
  const moov = (ini) => {
    const desl = [];
    let p = ini;
    pac.forEach((k, i) => { if (i % POR_BLOCO === 0) desl.push(p); p += k.length; });
    const stsc = resto && blocos > 1 ? [[1, POR_BLOCO], [blocos, resto]] : [[1, resto || POR_BLOCO]];
    const dOps = caixa("dOps", Buffer.from([0, 1]), u16(preskip), u32(24000), u16(0), Buffer.from([0]));
    const stsd = caixa("stsd", u32(0), u32(1), caixa("Opus", zeros(6), u16(1), zeros(8), u16(1), u16(16), zeros(4), u32(48000 * 65536), dOps));
    const stbl = caixa(
      "stbl", stsd,
      caixa("stts", u32(0), u32(1), u32(N), u32(960)),
      caixa("stsc", u32(0), u32(stsc.length), ...stsc.map(([c, n]) => Buffer.concat([u32(c), u32(n), u32(1)]))),
      caixa("stsz", u32(0), u32(0), u32(N), ...pac.map((k) => u32(k.length))),
      caixa("stco", u32(0), u32(desl.length), ...desl.map(u32))
    );
    const minf = caixa("minf", caixa("smhd", zeros(8)), caixa("dinf", caixa("dref", u32(0), u32(1), caixa("url ", u32(1)))), stbl);
    const mdia = caixa("mdia", caixa("mdhd", zeros(12), u32(48000), u32(dur), u16(0x4275), u16(0)), caixa("hdlr", zeros(8), Buffer.from("soun"), zeros(12), Buffer.from("Voz\0")), minf);
    const trak = caixa("trak", caixa("tkhd", u32(7), zeros(8), u32(1), zeros(4), u32(dur), zeros(8), u16(0), u16(0), u16(0x100), u16(0), MATRIZ, zeros(8)), mdia);
    return caixa("moov", caixa("mvhd", zeros(12), u32(48000), u32(dur), u32(0x10000), u16(0x100), zeros(10), MATRIZ, zeros(24), u32(2)), trak);
  };
  const tam = moov(0).length;
  return Buffer.concat([ftyp, moov(ftyp.length + tam + 8), u32(pac.reduce((s, k) => s + k.length, 8)), Buffer.from("mdat"), ...pac]);
}
