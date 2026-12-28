/**
 * Corpo do "Comentário" da questão: uma linha por parágrafo (quebras `\n` do
 * banco) e o rótulo inicial de cada linha em destaque — "Certo." / "Errado.",
 * "Letra C.", "As erradas:", "B:", "II certo:" etc. Uma linha só com
 * "[imagem: URL]" vira a imagem de fato (ex.: a tabela da improbidade).
 */
const ROTULO =
  /^(?:Certo|Errado|CERTO|ERRADO|Correto|CORRETO|Falso|Item (?:certo|errado|correto)|Letra [A-E]|Gabarito:? (?:letra )?[A-E]|Certa a (?:letra )?[A-E]|A letra [A-E]|As erradas|As demais|As outras|Erros|[A-E]|[IVX]{1,4} (?:certo|errado|correto|incorreto))[.:)]/;

const IMAGEM = /^\[imagem:\s*(\S+?)\s*\]$/;

function Linha({ texto }: { texto: string }) {
  const img = texto.match(IMAGEM);
  if (img) {
    return (
      <img
        src={img[1]}
        alt="Imagem do comentário"
        loading="lazy"
        className="my-2 w-full max-w-[430px] rounded-lg"
      />
    );
  }
  const m = texto.match(ROTULO);
  if (!m) return <p>{texto}</p>;
  const rotulo = m[0];
  const cor = /^(Certo|CERTO|Correto|CORRETO|Item c)/.test(rotulo)
    ? "text-green"
    : /^(Errado|ERRADO|Falso|Item errado)/.test(rotulo)
      ? "text-red"
      : "text-txt";
  return (
    <p>
      <span className={`font-semibold ${cor}`}>{rotulo}</span>
      {texto.slice(rotulo.length)}
    </p>
  );
}

export function ComentarioTexto({ texto }: { texto: string }) {
  const linhas = texto
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  return (
    <div className="space-y-1 text-xs leading-relaxed text-dim">
      {linhas.map((l, i) => (
        <Linha key={i} texto={l} />
      ))}
    </div>
  );
}
