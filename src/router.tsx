import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { LoginPage } from "@/auth/LoginPage";
import { RequireAuth } from "@/auth/RequireAuth";
import { ConcursoLayout } from "@/layouts/ConcursoLayout";
import { EntryRedirect } from "@/features/home/EntryRedirect";
import { FullScreenSpinner } from "@/components/Spinner";

// páginas em chunks separados: recharts (Painel) só baixa quando abre
const HomePage = lazy(() => import("@/features/home/HomePage").then((m) => ({ default: m.HomePage })));
const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const ConteudosPage = lazy(() => import("@/features/conteudos/ConteudosPage").then((m) => ({ default: m.ConteudosPage })));
const MateriaPage = lazy(() => import("@/features/conteudos/MateriaPage").then((m) => ({ default: m.MateriaPage })));
const TextoLeiPage = lazy(() => import("@/features/conteudos/TextoLeiPage").then((m) => ({ default: m.TextoLeiPage })));
const QuestoesPage = lazy(() => import("@/features/conteudos/QuestoesPage").then((m) => ({ default: m.QuestoesPage })));
const QuestoesMistasPage = lazy(() => import("@/features/conteudos/QuestoesMistasPage").then((m) => ({ default: m.QuestoesMistasPage })));
const InformacoesPage = lazy(() => import("@/features/informacoes/InformacoesPage").then((m) => ({ default: m.InformacoesPage })));
const ImpressaoPage = lazy(() => import("@/features/impressao/ImpressaoPage").then((m) => ({ default: m.ImpressaoPage })));
const BateriasPage = lazy(() => import("@/features/baterias/BateriasPage").then((m) => ({ default: m.BateriasPage })));
const TodasSimulados = lazy(() => import("@/features/baterias/TodasSimulados").then((m) => ({ default: m.TodasSimulados })));
const RevisaoSemanalPage = lazy(() => import("@/features/revisao/RevisaoSemanalPage").then((m) => ({ default: m.RevisaoSemanalPage })));
const ResumoPage = lazy(() => import("@/features/resumo/ResumoPage").then((m) => ({ default: m.ResumoPage })));
const ParagrafosPage = lazy(() => import("@/features/paragrafos/ParagrafosPage").then((m) => ({ default: m.ParagrafosPage })));
const AulasPage = lazy(() => import("@/features/aulas/AulasPage").then((m) => ({ default: m.AulasPage })));
const CadernosPage = lazy(() => import("@/features/cadernos/CadernosPage").then((m) => ({ default: m.CadernosPage })));
const CadernoLeitorPage = lazy(() =>
  import("@/features/cadernos/CadernoLeitorPage").then((m) => ({ default: m.CadernoLeitorPage }))
);
const LeiSecaPage = lazy(() => import("@/features/lei/LeiSecaPage").then((m) => ({ default: m.LeiSecaPage })));
const LeiLeitorPage = lazy(() => import("@/features/lei/LeiLeitorPage").then((m) => ({ default: m.LeiLeitorPage })));
const FingerbotPage = lazy(() => import("@/features/fingerbot/FingerbotPage").then((m) => ({ default: m.FingerbotPage })));
const ContabilidadePage = lazy(() => import("@/features/contabilidade/ContabilidadePage").then((m) => ({ default: m.ContabilidadePage })));

function pagina(node: ReactNode) {
  return <Suspense fallback={<FullScreenSpinner />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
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
      // baterias: provas separadas para resolver de uma vez e corrigir pelo número (aba própria)
      { path: "baterias", element: pagina(<BateriasPage />) },
      { path: "baterias/:bateriaId", element: pagina(<BateriasPage />) },
      // simulados (prova inteira): mesma tela das baterias, em seção própria (aba própria)
      { path: "simulados", element: pagina(<BateriasPage tipo="simulado" />) },
      // as questões de todos os simulados juntas, com filtro e desempenho por matéria
      { path: "simulados/todas", element: pagina(<TodasSimulados />) },
      { path: "simulados/:bateriaId", element: pagina(<BateriasPage tipo="simulado" />) },
      // revisão ativa da semana: premissas Certo/Errado sobre o que errou ou ficou em dúvida
      // nos cadernos, por matéria (aba própria)
      { path: "revisao-semanal", element: pagina(<RevisaoSemanalPage />) },
      { path: "revisao-semanal/:semana/:materiaId", element: pagina(<RevisaoSemanalPage />) },
      // o "Adicionar ao resumo" em quadradinhos: o que já foi e o que falta ir pro Anki (aba própria)
      { path: "resumo", element: pagina(<ResumoPage />) },
      // treino de redação no padrão Cebraspe: um parágrafo por vez, tema sorteado, correção da IA,
      // parágrafo modelo e repertório (aba própria). O link antigo /paragrafos cai aqui.
      { path: "redacao", element: pagina(<ParagrafosPage />) },
      { path: "paragrafos", element: <Navigate to="/redacao" replace /> },
      // aulas para assistir no tempo livre: links por matéria, onde parou e concluída (aba própria)
      { path: "aulas", element: pagina(<AulasPage />) },
      // horários do Fingerbot (cubo que aperta o botão via celular A50 + MacroDroid) e "Apertar agora"
      { path: "fingerbot", element: pagina(<FingerbotPage />) },
      // laboratório de lançamentos (Mercadinho da Fátima): lança e vê o efeito no balanço,
      // no balancete de 2/4/6/8 colunas, na DRE e nos razonetes; tudo no navegador (aba própria)
      { path: "contabilidade", element: pagina(<ContabilidadePage />) },
      // tudo abaixo vive dentro do concurso ativo
      {
        path: "concurso/:concursoId",
        element: <ConcursoLayout />,
        children: [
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
          // seções removidas (Metas virou o plano do Painel; Ciclo, Métricas, Áudios e Rotina saíram): link salvo cai no Painel
          { path: "metas", element: <Navigate to=".." replace /> },
          { path: "ciclo", element: <Navigate to=".." replace /> },
          { path: "metricas/*", element: <Navigate to=".." replace /> },
          { path: "audios", element: <Navigate to=".." replace /> },
          { path: "rotina", element: <Navigate to=".." replace /> },
          // ficha do edital: vagas, datas, divisão da prova, TAF, requisitos
          { path: "informacoes", element: pagina(<InformacoesPage />) },
        ],
      },
    ],
  },
]);
