import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router";
import { LoginPage } from "@/auth/LoginPage";
import { RequireAuth } from "@/auth/RequireAuth";
import { ConcursoLayout } from "@/layouts/ConcursoLayout";
import { SecaoTelaCheia } from "@/layouts/SecaoTelaCheia";
import { EntryRedirect } from "@/features/home/EntryRedirect";
import { ErroDaTela } from "@/components/ErroDaTela";
import { FullScreenSpinner } from "@/components/Spinner";
import { carregarTela } from "@/lib/carregarTela";

// páginas em chunks separados: recharts (Painel) só baixa quando abre
const HomePage = lazy(() => carregarTela(() => import("@/features/home/HomePage")).then((m) => ({ default: m.HomePage })));
const DashboardPage = lazy(() => carregarTela(() => import("@/features/dashboard/DashboardPage")).then((m) => ({ default: m.DashboardPage })));
const ConteudosPage = lazy(() => carregarTela(() => import("@/features/conteudos/ConteudosPage")).then((m) => ({ default: m.ConteudosPage })));
const MateriaPage = lazy(() => carregarTela(() => import("@/features/conteudos/MateriaPage")).then((m) => ({ default: m.MateriaPage })));
const TextoLeiPage = lazy(() => carregarTela(() => import("@/features/conteudos/TextoLeiPage")).then((m) => ({ default: m.TextoLeiPage })));
const QuestoesPage = lazy(() => carregarTela(() => import("@/features/conteudos/QuestoesPage")).then((m) => ({ default: m.QuestoesPage })));
const QuestoesMistasPage = lazy(() => carregarTela(() => import("@/features/conteudos/QuestoesMistasPage")).then((m) => ({ default: m.QuestoesMistasPage })));
const InformacoesPage = lazy(() => carregarTela(() => import("@/features/informacoes/InformacoesPage")).then((m) => ({ default: m.InformacoesPage })));
const ImpressaoPage = lazy(() => carregarTela(() => import("@/features/impressao/ImpressaoPage")).then((m) => ({ default: m.ImpressaoPage })));
const BateriasPage = lazy(() => carregarTela(() => import("@/features/baterias/BateriasPage")).then((m) => ({ default: m.BateriasPage })));
const TodasSimulados = lazy(() => carregarTela(() => import("@/features/baterias/TodasSimulados")).then((m) => ({ default: m.TodasSimulados })));
const ParagrafosPage = lazy(() => carregarTela(() => import("@/features/paragrafos/ParagrafosPage")).then((m) => ({ default: m.ParagrafosPage })));
const CadernosPage = lazy(() => carregarTela(() => import("@/features/cadernos/CadernosPage")).then((m) => ({ default: m.CadernosPage })));
const CadernoLeitorPage = lazy(() =>
  carregarTela(() => import("@/features/cadernos/CadernoLeitorPage")).then((m) => ({ default: m.CadernoLeitorPage }))
);
const LeiSecaPage = lazy(() => carregarTela(() => import("@/features/lei/LeiSecaPage")).then((m) => ({ default: m.LeiSecaPage })));
const LeiLeitorPage = lazy(() => carregarTela(() => import("@/features/lei/LeiLeitorPage")).then((m) => ({ default: m.LeiLeitorPage })));
const AudioPage = lazy(() => carregarTela(() => import("@/features/audio/AudioPage")).then((m) => ({ default: m.AudioPage })));
const FingerbotPage = lazy(() => carregarTela(() => import("@/features/fingerbot/FingerbotPage")).then((m) => ({ default: m.FingerbotPage })));

function pagina(node: ReactNode) {
  return <Suspense fallback={<FullScreenSpinner />}>{node}</Suspense>;
}

/** Tela que não abrir mostra o aviso no lugar dela, e o menu continua. */
const comAviso = (children: RouteObject[]): RouteObject[] => [{ errorElement: <ErroDaTela />, children }];

export const router = createBrowserRouter(comAviso([
  { path: "/login", element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      // "/" manda direto para o concurso em estudo (experiência imersiva)
      { index: true, element: <EntryRedirect /> },
      // hub de gerenciamento (escolher/criar/arquivar)
      { path: "concursos", element: pagina(<HomePage />) },
      // leitura imersiva de um texto/resumo (abre em aba própria, sem sidebar)
      { path: "texto/:textoId", element: pagina(<TextoLeiPage />) },
      // todas as questões do site misturadas (abre em aba própria, sem sidebar)
      { path: "questoes", element: pagina(<QuestoesMistasPage />) },
      // questões de uma matéria inteira misturadas (aba própria, sem sidebar)
      { path: "questoes/materia/:materiaId", element: pagina(<QuestoesMistasPage />) },
      // caderno de questões por IA de um assunto (abre em aba própria, sem sidebar)
      { path: "questoes/:topicoId", element: pagina(<QuestoesPage />) },
      // o Banco de questões saiu (a importação do QConcursos grava direto no caderno): link salvo vai para o estudo
      { path: "banco", element: <Navigate to="/" replace /> },
      // questões marcadas para impressão: folha pronta + correção (aba própria, sem sidebar)
      { path: "impressao", element: pagina(<ImpressaoPage />) },
      // baterias, simulados e redação agora abrem dentro do concurso: o link antigo leva para lá
      { path: "baterias/*", element: <EntryRedirect mesmaSecao /> },
      { path: "simulados/*", element: <EntryRedirect mesmaSecao /> },
      { path: "redacao", element: <EntryRedirect mesmaSecao /> },
      { path: "paragrafos", element: <Navigate to="/redacao" replace /> },
      // seções que saíram em 26/12/2026 (os dados continuam no banco): link salvo vai para o Painel
      { path: "revisao-semanal/*", element: <Navigate to="/" replace /> },
      { path: "resumo", element: <Navigate to="/" replace /> },
      { path: "aulas", element: <Navigate to="/" replace /> },
      { path: "contabilidade", element: <Navigate to="/" replace /> },
      // horários do Fingerbot (cubo que aperta o botão via celular A50 + MacroDroid) e "Apertar agora"
      { path: "fingerbot", element: pagina(<FingerbotPage />) },
      // tudo abaixo vive dentro do concurso ativo
      {
        path: "concurso/:concursoId",
        element: <ConcursoLayout />,
        children: comAviso([
          { index: true, element: pagina(<DashboardPage />) },
          { path: "conteudos", element: pagina(<ConteudosPage />) },
          { path: "conteudos/:materiaId", element: pagina(<MateriaPage />) },
          // cadernos impressos: porcentagem por matéria e capítulos vistos / em andamento / que faltam
          { path: "cadernos", element: pagina(<CadernosPage />) },
          // o caderno para ler, grifar e responder no site
          { path: "cadernos/:cadernoId", element: pagina(<CadernoLeitorPage />) },
          // lei seca: os textos de lei do edital por matéria, para ler, grifar e acompanhar a leitura
          { path: "lei-seca", element: pagina(<LeiSecaPage />) },
          { path: "lei-seca/:blocoId", element: pagina(<LeiLeitorPage />) },
          // áudio do dia: a revisão falada com o que ele errou
          { path: "audios", element: pagina(<AudioPage />) },
          // seções de largura inteira, com o botão de tela cheia no topo
          {
            element: <SecaoTelaCheia />,
            handle: { larguraToda: true },
            children: [
              // baterias: provas separadas para resolver de uma vez e corrigir pelo número
              { path: "baterias", element: pagina(<BateriasPage />) },
              { path: "baterias/:bateriaId", element: pagina(<BateriasPage />) },
              // simulados (prova inteira): mesma tela das baterias, em seção própria
              { path: "simulados", element: pagina(<BateriasPage tipo="simulado" />) },
              // as questões de todos os simulados juntas, com filtro e desempenho por matéria
              { path: "simulados/todas", element: pagina(<TodasSimulados />) },
              { path: "simulados/:bateriaId", element: pagina(<BateriasPage tipo="simulado" />) },
              // treino de redação no padrão Cebraspe: um parágrafo por vez, tema sorteado,
              // correção da IA, parágrafo modelo e repertório
              { path: "redacao", element: pagina(<ParagrafosPage />) },
            ],
          },
          // seções removidas (Metas virou o plano do Painel; Ciclo, Métricas e Rotina saíram): link salvo cai no Painel
          { path: "metas", element: <Navigate to=".." replace /> },
          { path: "ciclo", element: <Navigate to=".." replace /> },
          { path: "metricas/*", element: <Navigate to=".." replace /> },
          { path: "rotina", element: <Navigate to=".." replace /> },
          // ficha do edital: vagas, datas, divisão da prova, TAF, requisitos
          { path: "informacoes", element: pagina(<InformacoesPage />) },
        ]),
      },
    ],
  },
]));
