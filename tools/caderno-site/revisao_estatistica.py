# Caderno de REVISÃO de Estatística no site: um assunto por página, só conceitos e fórmulas, sem questões.
# Uso: py -X utf8 tools/caderno-site/revisao_estatistica.py <tmp>
#      node tools/caderno-site/rodar.mjs <tmp>/revisao.html <tmp>/vazio.json <tmp>/revisao.json
#      node tools/caderno-site/subir.mjs <tmp>/revisao.json 6696230e-40f2-472d-b557-9172e43f01d9
# Marcação: **negrito**, ^{2}, _{h}, √{...}, [[em cima // embaixo]] para fração ⟦conta que não quebra de linha⟧ e ⦅fração entre parênteses grandes⦆.
# Os "partes" (atalhos dentro de cada assunto da matéria) entram no revisao.json pelo passo "partes" (ver o fim).
import json
import re
import sys
from pathlib import Path

DESCRITIVA = "bc0a14bb-e4ad-43b8-b6cf-377e83afed21"
MEDIDAS = "65f1e7f6-2500-49ce-bad8-10407ada6f8f"
PROB = "da06d6e4-d3d8-4363-a4ab-f51232520ad5"
AMOSTRAGEM = "b8d7b6f9-bf3a-4a52-9eb6-842b6112060f"

# cada página: titulo, curto (nome do atalho), topico, formulas (nome, fórmula, linha curta), tabelas (título, linhas),
# decore e cuidado
PAGINAS = [
    {
        "titulo": "Conceitos e variáveis", "curto": "Variáveis", "topico": DESCRITIVA,
        "formulas": [],
        "tabelas": [
            ("População e amostra", [
                ("", "População (parâmetro)", "Amostra (estatística)"),
                ("tamanho", "N", "n"),
                ("média", "μ", "x̄"),
                ("desvio padrão", "σ", "s"),
                ("variância", "σ^{2}", "s^{2}"),
                ("proporção", "p", "p̂"),
            ]),
            ("Tipos de variável", [
                ("Tipo", "Exemplos", "Aceita"),
                ("**Nominal**: categoria sem ordem", "sexo, bairro, CPF", "só moda"),
                ("**Ordinal**: categoria com ordem", "escolaridade, patente, faixa salarial", "moda e mediana"),
                ("**Discreta**: vem de contar", "nº de filhos, idade em anos", "moda, mediana e média"),
                ("**Contínua**: vem de medir", "peso, tempo, valor em R$", "moda, mediana e média"),
            ]),
            ("Escalas de medida", [
                ("Escala", "Ordena?", "Subtrai?", "Zero real?"),
                ("**Nominal**: bairro", "não", "não", "não"),
                ("**Ordinal**: satisfação", "**sim**", "não", "não"),
                ("**Intervalar**: °C, ano", "sim", "**sim**", "não"),
                ("**Razão**: peso, renda", "sim", "sim", "**sim**"),
            ]),
        ],
        "decore": [
            "**Descritiva** organiza e resume os dados. **Inferencial** usa a amostra para concluir sobre a população.",
            "**População** = todos. **Amostra** = uma parte. **Censo** = observar todos.",
        ],
        "cuidado": [
            "CPF, CEP, telefone, placa e matrícula são **nominais**: o número é só um código.",
            "**Faixa** salarial ou etária é **ordinal**. Idade em anos é **quantitativa**.",
            "Sim/não é **qualitativa**, mesmo codificada como 0 e 1.",
        ],
    },
    {
        "titulo": "Tabelas e gráficos", "curto": "Gráficos", "topico": DESCRITIVA,
        "formulas": [
            ("Frequência relativa", "fr = [[f // n]]", "Fica entre 0 e 1. Todas somam 1 (100%): a que falta é 1 menos as outras."),
            ("Frequência acumulada", "F = soma das f até ali", "A última é o total n. Só vale para variável com ordem."),
            ("Da acumulada para a simples", "f = F − F anterior", "A primeira acumulada já é a frequência do primeiro valor."),
            ("Ponto médio da classe", "[[limite inf. + limite sup. // 2]]", "Representa a classe nas contas."),
            ("Amplitude da classe", "limite sup. − limite inf.", "Em 18 ⊢ 25, o 18 entra e o 25 não."),
        ],
        "tabelas": [
            ("Qual gráfico usar", [
                ("Gráfico", "Serve para"),
                ("**Barras ou colunas**", "comparar categorias"),
                ("**Setores (pizza)**", "partes de um todo, com poucas fatias"),
                ("**Linhas**", "evolução no tempo"),
                ("**Histograma**", "uma variável numérica em classes (barras coladas)"),
                ("**Dispersão**", "relação entre duas variáveis numéricas"),
                ("**Boxplot**", "mediana, quartis e outliers; comparar grupos"),
                ("**Ramo e folhas**", "a forma dos dados, sem perder os valores"),
                ("**Pareto**", "causas mais frequentes, em ordem decrescente"),
            ]),
        ],
        "decore": [
            "**Menos classes** = mais informação perdida.",
            "No histograma com classes de larguras **diferentes**, a frequência está na **área** da coluna, não na altura.",
            "**Análise exploratória (AED)** é o primeiro olhar nos dados e pode ser refeita.",
        ],
        "cuidado": [
            "**Outlier não é erro** e não se apaga automaticamente: investigue. Já idade −3 é erro de digitação.",
            "Boxplot **não** serve para variável categórica nem mostra dois picos (bimodal). Para isso, **histograma**.",
            "Eixo que não começa no zero **exagera** as diferenças entre as barras.",
        ],
    },
    {
        "titulo": "Medidas de posição", "curto": "Média, mediana e moda", "topico": MEDIDAS,
        "formulas": [
            ("Média", "x̄ = [[Σ x // n]]", "Logo, **soma = n × média**."),
            ("Média ponderada (tabela)", "x̄ = [[Σ (valor × f) // Σ f]]", "Em classes, o valor é o **ponto médio**."),
            ("Mediana, n ímpar", "posição [[n + 1 // 2]]", "**Ordene antes.** Em tabela, use a acumulada."),
            ("Mediana, n par", "posições [[n // 2]] e [[n // 2]] + 1", "É a **média** dos dois valores do meio."),
            ("Variação percentual", "[[novo − antigo // antigo]]", "Divide pelo valor **antigo**."),
        ],
        "tabelas": [
            ("Quartis e percentis", [
                ("Medida", "Igual a", "Abaixo dela"),
                ("**Q1**", "P25", "25%"),
                ("**Q2**", "P50, D5 e **mediana**", "50%"),
                ("**Q3**", "P75", "75%"),
                ("**P90**", "D9", "90%"),
            ]),
        ],
        "decore": [
            "**Moda** = o valor mais frequente. Pode não existir (amodal) ou haver mais de uma (bimodal, multimodal).",
            "**Q1** é a mediana da metade de baixo. **Q3** é a mediana da metade de cima. Com n ímpar, a mediana fica fora das duas metades.",
            "**Classe modal** = a de maior frequência. **Classe mediana** = onde a acumulada chega a n ÷ 2.",
            "A **média** é puxada pelos extremos. **Mediana** e **moda** são robustas.",
            "Entrou um valor **acima** da média, ela sobe. **Abaixo**, desce. **Igual**, não muda.",
            "A soma dos desvios em relação à média é sempre **zero**.",
            "Médias de períodos seguidos (janelas): compare só o ano que **sai** com o que **entra**.",
        ],
        "cuidado": [
            "Em tabela, não faça a média só dos valores diferentes: use as frequências.",
            "Ao juntar dois grupos, **não** faça a média das médias: pondere pelo tamanho de cada um.",
            "A moda é o **valor**, não a quantidade de vezes, nem o maior valor.",
            "Média 7,5 **não** diz que metade ficou acima de 7,5. Isso é a mediana.",
        ],
    },
    {
        "titulo": "Medidas de dispersão", "curto": "Variância e desvio padrão", "topico": MEDIDAS,
        "formulas": [
            ("Amplitude", "máximo − mínimo", "Só olha os dois extremos."),
            ("Variância da população", "σ^{2} = [[Σ (x − μ)^{2} // N]]", "Fica na unidade **ao quadrado**."),
            ("Variância da amostra", "s^{2} = [[Σ (x − x̄)^{2} // n − 1]]", "Mesma soma, dividida por **n − 1**."),
            ("Variância, fórmula curta", "σ^{2} = [[Σ x^{2} // N]] − (média)^{2}", "Média dos quadrados menos o quadrado da média."),
            ("Desvio padrão", "√{variância}", "Volta para a unidade dos dados."),
            ("Intervalo interquartil", "IIQ = Q3 − Q1", "Espalhamento dos 50% centrais."),
            ("Coeficiente de variação", "CV = [[desvio padrão // média]]", "Sem unidade. Maior CV = mais heterogêneo."),
            ("Escore padronizado", "z = [[valor − média // desvio padrão]]", "Quantos desvios acima (+) ou abaixo (−) da média."),
        ],
        "tabelas": [
            ("Mexeu em todos os dados", [
                ("Conta", "Média", "DP", "Variância"),
                ("**somar** k", "+ k", "não muda", "não muda"),
                ("**multiplicar** por k", "× k", "× k (sem o sinal)", "× k^{2}"),
            ]),
            ("Posição ou dispersão?", [
                ("Posição", "Dispersão"),
                ("média, mediana, moda", "amplitude, IIQ"),
                ("Q1, Q3, percentis", "variância, desvio padrão"),
                ("mínimo e máximo", "coeficiente de variação"),
            ]),
        ],
        "decore": [
            "**“DP menor que k?”** é o mesmo que **“variância menor que k^{2}?”**.",
            "O desvio padrão populacional nunca passa da **metade da amplitude**.",
            "Desvio padrão **zero** = todos os valores iguais. Nunca é negativo.",
            "**Somar** k muda o CV (a média muda, o desvio padrão não). **Multiplicar** por k positivo não muda o CV.",
            "O **IIQ** não sofre com extremos. Amplitude, variância e desvio padrão sofrem.",
            "Maior **z** = mais bem colocado dentro do próprio grupo.",
        ],
        "cuidado": [
            "Falou em **amostra**, divida por **n − 1**. Populacional, por **N**.",
            "Maior desvio padrão **não** garante maior variabilidade relativa: compare o **CV**.",
        ],
    },
    {
        "titulo": "Boxplot, assimetria e curtose", "curto": "Boxplot, assimetria e curtose", "topico": MEDIDAS,
        "formulas": [
            ("Cerca inferior", "Q1 − 1,5 × IIQ", "Abaixo dela, é outlier."),
            ("Cerca superior", "Q3 + 1,5 × IIQ", "Acima dela, é outlier."),
            ("Assimetria de Pearson", "[[média − moda // desvio padrão]]", "> 0 positiva · = 0 simétrica · < 0 negativa."),
            ("Assimetria de Bowley", "[[Q3 + Q1 − 2 × mediana // Q3 − Q1]]", "Mediana no meio de Q1 e Q3: dá 0."),
            ("Curtose pelos percentis", "K = [[Q3 − Q1 // 2 × (P90 − P10)]]", "Normal: 0,263. Menor que isso: lepto. Maior: plati."),
        ],
        "tabelas": [
            ("Partes do boxplot", [
                ("Parte", "O que é"),
                ("**Caixa**", "de Q1 a Q3 (50% centrais)"),
                ("**Linha na caixa**", "mediana"),
                ("**Bigodes**", "até o último valor dentro das cercas"),
                ("**Pontos isolados**", "outliers"),
            ]),
            ("Assimetria", [
                ("Forma", "Cauda", "Ordem"),
                ("**Positiva**", "direita", "moda < mediana < média"),
                ("**Simétrica**", "igual dos dois lados", "média = mediana = moda"),
                ("**Negativa**", "esquerda", "média < mediana < moda"),
            ]),
            ("Curtose", [
                ("Tipo", "Forma", "Coeficiente", "Excesso"),
                ("**Lepto**", "pico alto, caudas pesadas", "> 3", "positivo"),
                ("**Meso**", "igual à normal", "= 3", "zero"),
                ("**Plati**", "achatada", "< 3", "negativo"),
            ]),
        ],
        "decore": [
            "**A média corre para o lado da cauda.** O nome da assimetria é o lado da cauda.",
            "Mediana perto de **Q1**: assimetria **positiva**. Perto de **Q3**: **negativa**.",
            "Assimetria e curtose são medidas de **forma**: não são de posição nem de dispersão.",
        ],
        "cuidado": [
            "Fora da **caixa** não é outlier. Outlier está fora das **cercas**.",
            "Média = mediana **não prova** simetria.",
            "Curtose **não** é dispersão e **não** diz o lado da cauda.",
            "Curtose **negativa** no enunciado: a questão usa o **excesso**, e a curva é **platicúrtica**.",
        ],
    },
    {
        "titulo": "Probabilidade: o básico", "curto": "Básico", "topico": PROB,
        "formulas": [
            ("Probabilidade", "P(A) = [[casos favoráveis // casos possíveis]]", "Em tabela, é a frequência relativa."),
            ("Complementar", "P(não A) = 1 − P(A)", ""),
            ("Pelo menos um", "1 − P(nenhum)", ""),
            ("União (“ou”)", "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)", "Tire a interseção, contada duas vezes."),
            ("União de excludentes", "P(A ∪ B) = P(A) + P(B)", "Não há interseção para tirar."),
            ("Nem A nem B", "1 − P(A ∪ B)", "Vale sempre, com ou sem independência."),
        ],
        "tabelas": [
            ("Vocabulário", [
                ("Termo", "Significado"),
                ("**Experimento aleatório**", "nas mesmas condições, o resultado pode mudar"),
                ("**Espaço amostral (Ω)**", "todos os resultados possíveis"),
                ("**Evento**", "uma parte do espaço amostral"),
                ("**A ∪ B**", "A, ou B, ou os dois"),
                ("**A ∩ B**", "os dois ao mesmo tempo"),
                ("**Excludentes**", "não ocorrem juntos: A ∩ B = ∅"),
                ("**Evento certo**", "probabilidade 1"),
                ("**Evento impossível**", "probabilidade 0"),
            ]),
        ],
        "decore": [
            "**Axiomas:** P(A) ≥ 0 · P(Ω) = 1 · em eventos excludentes, as probabilidades se somam.",
            "Toda probabilidade fica **entre 0 e 1**.",
        ],
        "cuidado": [
            "Em tabela, “A e B” = célula do cruzamento ÷ **total geral**.",
            "Em tabela, “A ou B” = some as células **sem contar ninguém duas vezes**.",
            "Em variável **contínua**, um valor exato tem probabilidade zero: P(X ≥ 1) = P(X > 1).",
        ],
    },
    {
        "titulo": "Probabilidade condicional", "curto": "Condicional", "topico": PROB,
        "formulas": [
            ("Condicional", "P(A | B) = [[P(A ∩ B) // P(B)]]", "O universo encolhe para B."),
            ("Regra do produto", "P(A ∩ B) = P(B) × P(A | B)", ""),
            ("Probabilidade total", "P(E) = Σ P(grupo) × P(E | grupo)", "Multiplique no galho e some os galhos."),
            ("Bayes", "P(grupo | E) = [[galho do grupo // P(E)]]", "Inverte a condicional."),
            ("Arranjo", "n × (n − 1) × … (k fatores)", "A ordem **importa**: cargos, senhas."),
            ("Combinação", "C(n, k) = [[n × (n − 1) × … // k!]]", "k fatores em cima. A ordem **não importa**: comissão, grupo."),
            ("Sorteio sem ordem", "[[grupos que servem // C(n, k)]]", "“Um de cada tipo”: multiplique as quantidades."),
        ],
        "tabelas": [],
        "decore": [
            "Avisam que é condicional: “**dado que**”, “**sabendo que**”, “**entre os que**”, “**considerando apenas**”.",
            "**Sem reposição:** o total diminui a cada retirada. Ex.: [[6 // 50]] × [[5 // 49]].",
            "**Com reposição:** as chances não mudam. Ex.: [[6 // 50]] × [[6 // 50]].",
            "“Exatamente 1 em 3 retiradas”: multiplique as frações e também pelas **3 ordens** possíveis.",
            "**Teste rápido:** falso positivo = deu positivo em quem não tem. Falso negativo = deu negativo em quem tem. Eficiência = acertos ÷ total.",
            "C(n, 2) = [[n × (n − 1) // 2]]",
        ],
        "cuidado": [
            "P(A | B) **não é** P(B | A).",
            "Divida pelo grupo do “dado que”, não pelo total geral.",
        ],
    },
    {
        "titulo": "Independência", "curto": "Independência", "topico": PROB,
        "formulas": [
            ("Independentes", "P(A ∩ B) = P(A) × P(B)", "Vários: multiplique todos."),
            ("Teste", "P(A | B) = P(A)", "Igual: independentes. Diferente: dependentes."),
            ("Nenhum dos dois", "(1 − P(A)) × (1 − P(B))", "Só se A e B forem independentes."),
            ("Pelo menos um dos dois", "1 − (1 − P(A)) × (1 − P(B))", "É a união, P(A ∪ B). Só se A e B forem independentes."),
        ],
        "tabelas": [
            ("Independentes ou excludentes? (probabilidades maiores que zero)", [
                ("", "Independentes", "Excludentes"),
                ("Ocorrem juntos?", "podem", "**nunca**"),
                ("P(A ∩ B)", "P(A) × P(B)", "0"),
                ("P(A | B)", "P(A)", "0"),
                ("Um afeta o outro?", "não", "**sim**"),
            ]),
        ],
        "decore": [
            "Se A e B são independentes, os **complementares** também são.",
        ],
        "cuidado": [
            "Excludentes com probabilidade maior que zero são sempre **dependentes**.",
            "Covariância zero **não prova** independência.",
        ],
    },
    {
        "titulo": "Técnicas de amostragem", "curto": "Técnicas", "topico": AMOSTRAGEM,
        "formulas": [
            ("Aleatória simples: chance de entrar", "[[n // N]]", "1/N é só a chance de ser o primeiro sorteado."),
            ("Sistemática: salto", "k = [[N // n]]", "Início r sorteado entre 1 e k."),
            ("Sistemática: m-ésimo sorteado", "r + (m − 1) × k", ""),
        ],
        "tabelas": [
            ("Como reconhecer", [
                ("Técnica", "No enunciado"),
                ("**Aleatória simples**", "sorteio entre todos, com a mesma chance"),
                ("**Sistemática**", "“a cada 10”, “um a cada k”"),
                ("**Estratificada**", "todos os grupos entram; sorteio dentro de cada um"),
                ("**Conglomerados**", "sorteia grupos e pesquisa todos dentro deles"),
                ("**Não probabilística**", "conveniência, voluntária, julgamento, cotas, a esmo, bola de neve"),
            ]),
            ("Estratificada ou conglomerados?", [
                ("", "Estratificada", "Conglomerados"),
                ("Grupos que entram", "**todos**", "alguns, sorteados"),
                ("Dentro do grupo", "sorteia uma parte", "**todos** (1 estágio)"),
                ("Grupos por dentro", "homogêneos", "heterogêneos"),
                ("Vantagem", "precisão", "custo menor"),
            ]),
        ],
        "decore": [
            "**Probabilística** = há sorteio, com chance conhecida e maior que zero. Permite generalizar e medir o erro.",
            "**Dois estágios:** sorteia os grupos e, depois, elementos dentro deles.",
            "Na **aleatória simples**, qualquer grupo de n elementos tem a mesma chance de ser a amostra.",
        ],
        "cuidado": [
            "**Cotas** parece estratificada, mas não tem sorteio: é **não probabilística**.",
            "Sorteou **domicílios** e ouviu **todos os moradores**: é por **conglomerados**.",
            "Uma regra que deixa alguém **sem chance** de entrar: já não é aleatória simples.",
            "Amostra grande **não corrige viés**.",
            "Na sistemática, lista com padrão que se repete a cada k pode gerar viés.",
        ],
    },
    {
        "titulo": "Quantos sortear em cada estrato", "curto": "Alocação nos estratos", "topico": AMOSTRAGEM,
        "formulas": [
            ("Uniforme", "n_{h} = [[n // número de estratos]]", "A mesma quantidade em todos."),
            ("Proporcional", "n_{h} = n × [[N_{h} // N]]", "A mesma **porcentagem** em todos."),
            ("Ótima de Neyman", "n_{h} = n × [[N_{h} × S_{h} // Σ (N_{h} × S_{h})]]", "Tamanho × **desvio padrão**. O maior produto recebe mais."),
            ("Estimativa da população", "[[Σ (N_{h} × resultado do estrato) // N]]", "Média ponderada pelo tamanho do estrato."),
        ],
        "tabelas": [
            ("Para a mesma precisão da aleatória simples", [
                ("Técnica", "Tamanho da amostra"),
                ("**Estratificada**", "menor ou igual"),
                ("**Conglomerados**", "maior"),
            ]),
        ],
        "decore": [
            "n_{h} = amostra do estrato · N_{h} = tamanho do estrato · S_{h} = desvio padrão do estrato.",
            "Com alocação **proporcional**, essa média ponderada é igual à média simples de todas as respostas.",
        ],
        "cuidado": [
            "Na de Neyman, se a questão der a **variância**, tire a raiz antes.",
        ],
    },
    {
        "titulo": "Erro padrão e tamanho da amostra", "curto": "Erro e tamanho da amostra", "topico": AMOSTRAGEM,
        "formulas": [
            ("Erro padrão da média", "EP = [[σ // √{n}]]", "Sem o σ, use o s da amostra."),
            ("Amostra a partir do erro padrão", "n = ⦅[[σ // EP]]⦆^{2}", "Vem de EP = σ ÷ √{n}, isolando o n."),
            ("Erro padrão da proporção", "EP = √{[[p × (1 − p) // n]]}", "Maior quando p = 0,5."),
            ("Tamanho da amostra para proporção", "n_{0} = [[z^{2} × p × (1 − p) // E^{2}]]", "95% de confiança: z = 1,96. Sem saber p, use 0,5."),
            ("Tamanho da amostra para média", "n_{0} = ⦅[[z × σ // E]]⦆^{2}", "**E** na mesma unidade dos dados."),
            ("Atalho (95% e p = 0,5)", "n_{0} = [[1 // E^{2}]]", "**E** em decimal: 5% = 0,05."),
            ("População finita", "n = [[N × n_{0} // N + n_{0}]]", "Corrige o n_{0}."),
            ("Yamane", "n = [[N // 1 + N × E^{2}]]", "É o atalho já corrigido."),
        ],
        "tabelas": [
            ("Erro máximo e amostra (atalho)", [
                ("Erro", "10%", "5%", "4%", "2%", "1%"),
                ("n_{0}", "100", "**400**", "625", "2.500", "10.000"),
            ]),
            ("Para diminuir o erro", [
                ("O erro cai para", "Amostra"),
                ("a metade", "× 4"),
                ("um terço", "× 9"),
                ("um décimo", "× 100"),
            ]),
        ],
        "decore": [
            "**Amostra maior** = erro menor.",
            "**Erro amostral** = diferença entre a amostra e a população. Não é engano, e só se mede em amostra **probabilística**.",
            "**Variância** da proporção = [[p × (1 − p) // n]]: é o erro padrão ao quadrado.",
        ],
        "cuidado": [
            "**Desvio padrão** mede a variação dos dados. **Erro padrão** mede a variação da média.",
        ],
    },
]

# exemplo resolvido que abre no (!) do cartão, numa caixinha por cima da página (toda fórmula tem o seu): (página, nome da fórmula) → dados, passos (texto ou (texto, tabela)),
# resposta e, se ajudar, como ler o resultado
FURTOS = "Uma delegacia registrou, em 5 dias, **3, 5, 6, 7 e 9** furtos."
ESTRATOS = "São **1.000** servidores: **500** na Capital, **300** no Agreste e **200** no Sertão."
EXEMPLOS = {
    (4, "Amplitude"): {
        "dados": FURTOS,
        "passos": ["Maior valor: **9**. Menor valor: **3**.", "9 − 3 = **6**"],
        "resposta": "Amplitude = 6 furtos",
    },
    (4, "Variância da população"): {
        "dados": FURTOS + " São todos os dias que interessam: **N = 5**.",
        "passos": [
            "Some os valores: ⟦3 + 5 + 6 + 7 + 9 = **30**⟧",
            "Média: ⟦μ = [[30 // 5]] = **6**⟧",
            ("Desvio de cada valor, ao quadrado:", [
                ("x", "x − μ", "(x − μ)^{2}"),
                ("3", "−3", "9"), ("5", "−1", "1"), ("6", "0", "0"), ("7", "1", "1"), ("9", "3", "9"),
                ("**Soma**", "0", "**20**"),
            ]),
            "Divida por N: σ^{2} = [[20 // 5]] = **4**",
        ],
        "resposta": "Variância = 4 furtos^{2}",
    },
    (4, "Variância da amostra"): {
        "dados": FURTOS + " Agora eles são uma **amostra** do ano: **n = 5**.",
        "passos": [
            "Média: x̄ = [[30 // 5]] = **6**",
            "Soma dos desvios ao quadrado: (−3)^{2} + (−1)^{2} + 0^{2} + 1^{2} + 3^{2} = 9 + 1 + 0 + 1 + 9 = **20**",
            "Divida por n − 1: ⟦s^{2} = [[20 // 5 − 1]] = [[20 // 4]] = **5**⟧",
        ],
        "resposta": "Variância amostral = 5 furtos^{2}",
        "leia": "Se fosse a população, seria 20 ÷ 5 = 4.",
    },
    (4, "Variância, fórmula curta"): {
        "dados": FURTOS + " A média é **6**.",
        "passos": [
            "Eleve cada valor ao quadrado e some: 9 + 25 + 36 + 49 + 81 = **200**",
            "Média dos quadrados: [[200 // 5]] = **40**",
            "Quadrado da média: 6^{2} = **36**",
            "Subtraia: 40 − 36 = **4**",
        ],
        "resposta": "Variância = 4 furtos^{2}",
        "leia": "Mesmo resultado da fórmula longa, sem calcular desvio por desvio.",
    },
    (4, "Desvio padrão"): {
        "dados": "Os furtos por dia de uma delegacia têm variância de **4 furtos^{2}**.",
        "passos": ["Tire a raiz da variância: √{4} = **2**"],
        "resposta": "Desvio padrão = 2 furtos",
        "leia": "A unidade voltou de furtos^{2} para furtos.",
    },
    (4, "Intervalo interquartil"): {
        "dados": "Tempo de 8 atendimentos, em minutos: **8, 3, 15, 2, 10, 6, 5 e 12**.",
        "passos": [
            "Ordene: 2, 3, 5, 6, 8, 10, 12, 15",
            "Metade de baixo (2, 3, 5, 6): ⟦Q1 = [[3 + 5 // 2]] = **4**⟧",
            "Metade de cima (8, 10, 12, 15): ⟦Q3 = [[10 + 12 // 2]] = **11**⟧",
            "Subtraia: 11 − 4 = **7**",
        ],
        "resposta": "IIQ = 7 minutos",
        "leia": "Os 50% centrais dos atendimentos ocupam um intervalo de 7 minutos.",
    },
    (4, "Coeficiente de variação"): {
        "dados": "Em qual delegacia os furtos por dia variam mais, em proporção? **A:** média 6 e desvio padrão 2. **B:** média 20 e desvio padrão 4.",
        "passos": [
            "Delegacia A: ⟦CV = [[2 // 6]] ≈ 0,33 = **33%**⟧",
            "Delegacia B: ⟦CV = [[4 // 20]] = 0,20 = **20%**⟧",
            "Compare: 33% é maior que 20%.",
        ],
        "resposta": "A delegacia A varia mais",
        "leia": "B tem o maior desvio padrão, mas o menor CV.",
    },
    (4, "Escore padronizado"): {
        "dados": "Média de **6** furtos por dia e desvio padrão de **2**. Um dia teve **9** furtos.",
        "passos": ["Valor menos média: 9 − 6 = **3**", "Divida pelo desvio padrão: ⟦z = [[3 // 2]] = **1,5**⟧"],
        "resposta": "z = 1,5",
        "leia": "O dia ficou 1,5 desvio padrão **acima** da média. Com 3 furtos, z = −1,5: **abaixo**.",
    },
    (2, "Frequência relativa"): {
        "dados": "De **40** ocorrências do mês, **10** foram no Centro.",
        "passos": ["Frequência do Centro: f = **10**. Total: n = **40**.", "Divida: ⟦fr = [[10 // 40]] = **0,25**⟧"],
        "resposta": "fr = 0,25 = 25%",
        "leia": "Um quarto das ocorrências foi no Centro.",
    },
    (2, "Frequência acumulada"): {
        "dados": "Ocorrências por plantão, em **20** plantões. Em quantos houve **no máximo 1** ocorrência?",
        "passos": [
            ("Vá somando as frequências, de cima para baixo:", [
                ("Ocorrências", "f", "F"),
                ("0", "5", "5"), ("1", "8", "5 + 8 = **13**"), ("2", "4", "13 + 4 = 17"), ("3", "3", "17 + 3 = 20"),
            ]),
            "“No máximo 1” é a acumulada até o 1: **13**",
        ],
        "resposta": "13 plantões",
        "leia": "A última acumulada deu 20, que é o total: a conta fechou.",
    },
    (2, "Da acumulada para a simples"): {
        "dados": "Frequência acumulada de **20** plantões, pelo nº de ocorrências: **0 → 5**, **1 → 13**, **2 → 17** e **3 → 20**. Em quantos plantões houve **exatamente 2** ocorrências?",
        "passos": ["Acumulada até o 2: **17**", "Acumulada anterior (até o 1): **13**", "Subtraia: 17 − 13 = **4**"],
        "resposta": "4 plantões",
        "leia": "Vale também para a acumulada relativa. A mediana é o primeiro valor em que ela chega a 50%.",
    },
    (2, "Ponto médio da classe"): {
        "dados": "Idade dos presos em flagrante, na classe **18 ⊢ 25**.",
        "passos": ["Some os limites: 18 + 25 = **43**", "Divida por 2: ⟦[[43 // 2]] = **21,5**⟧"],
        "resposta": "Ponto médio = 21,5 anos",
        "leia": "Nas contas, todos dessa classe valem 21,5.",
    },
    (2, "Amplitude da classe"): {
        "dados": "Idade dos presos em flagrante, na classe **18 ⊢ 25**.",
        "passos": ["Limite superior: **25**. Limite inferior: **18**.", "25 − 18 = **7**"],
        "resposta": "Amplitude da classe = 7 anos",
        "leia": "Quem tem 25 anos já vai para a classe seguinte.",
    },
    (3, "Média"): {
        "dados": FURTOS,
        "passos": ["Some os valores: ⟦3 + 5 + 6 + 7 + 9 = **30**⟧", "Divida pela quantidade: ⟦x̄ = [[30 // 5]] = **6**⟧"],
        "resposta": "Média = 6 furtos por dia",
        "leia": "Voltando: 5 dias × 6 = 30 furtos no total.",
    },
    (3, "Média ponderada (tabela)"): {
        "dados": "Ocorrências por plantão, em **20** plantões.",
        "passos": [
            ("Multiplique cada valor pela frequência:", [
                ("Valor", "f", "valor × f"),
                ("0", "5", "0"), ("1", "8", "8"), ("2", "4", "8"), ("3", "3", "9"),
                ("**Soma**", "**20**", "**25**"),
            ]),
            "Divida as somas: ⟦x̄ = [[25 // 20]] = **1,25**⟧",
        ],
        "resposta": "Média = 1,25 ocorrência por plantão",
        "leia": "O erro comum é ignorar as frequências: (0 + 1 + 2 + 3) ÷ 4 = 1,5.",
    },
    (3, "Mediana, n ímpar"): {
        "dados": "Furtos em 5 dias, fora de ordem: **9, 3, 7, 5 e 6**.",
        "passos": ["Ordene: 3, 5, 6, 7, 9", "Posição do meio: ⟦[[5 + 1 // 2]] = **3ª**⟧", "O 3º valor é o **6**"],
        "resposta": "Mediana = 6 furtos",
        "leia": "Sem ordenar, o do meio seria o 7: errado.",
    },
    (3, "Mediana, n par"): {
        "dados": "Tempo de 8 atendimentos, em minutos, já em ordem: **2, 3, 5, 6, 8, 10, 12 e 15**.",
        "passos": [
            "Posições do meio: ⟦[[8 // 2]] = **4ª**⟧ e 4 + 1 = **5ª**",
            "O 4º valor é **6** e o 5º é **8**",
            "Média dos dois: ⟦[[6 + 8 // 2]] = **7**⟧",
        ],
        "resposta": "Mediana = 7 minutos",
        "leia": "A mediana pode ser um valor que não aparece nos dados.",
    },
    (3, "Variação percentual"): {
        "dados": "Os roubos caíram de **80** para **60** por mês.",
        "passos": ["Novo menos antigo: 60 − 80 = **−20**", "Divida pelo antigo: ⟦[[−20 // 80]] = **−0,25**⟧"],
        "resposta": "Queda de 25%",
        "leia": "Sinal negativo é queda. Dividir pelo novo (20 ÷ 60 ≈ 33%) é o erro comum.",
    },
    (5, "Cerca inferior"): {
        "dados": "Tempo de atendimento: **Q1 = 40** e **Q3 = 60** minutos. Um atendimento de **8** minutos é outlier?",
        "passos": ["IIQ = 60 − 40 = **20**", "1,5 × 20 = **30**", "Cerca: 40 − 30 = **10**", "8 é menor que 10: ficou abaixo da cerca."],
        "resposta": "Cerca inferior = 10. O 8 é outlier",
    },
    (5, "Cerca superior"): {
        "dados": "Tempo de atendimento: **Q1 = 40** e **Q3 = 60** minutos. Um atendimento de **85** minutos é outlier?",
        "passos": ["IIQ = 60 − 40 = **20**", "1,5 × 20 = **30**", "Cerca: 60 + 30 = **90**", "85 é menor que 90: ficou dentro da cerca."],
        "resposta": "Cerca superior = 90. O 85 não é outlier",
        "leia": "O 85 está fora da caixa (acima de Q3), mas isso não basta para ser outlier.",
    },
    (5, "Assimetria de Pearson"): {
        "dados": "Prisões por semana: média **8**, moda **5** e desvio padrão **2**.",
        "passos": ["Média menos moda: 8 − 5 = **3**", "Divida pelo desvio padrão: ⟦[[3 // 2]] = **1,5**⟧"],
        "resposta": "1,5: assimetria positiva",
        "leia": "A média ficou acima da moda: a cauda está à direita.",
    },
    (5, "Assimetria de Bowley"): {
        "dados": "Tempo de atendimento: **Q1 = 40**, mediana **45** e **Q3 = 60** minutos.",
        "passos": [
            "Em cima: 60 + 40 − 2 × 45 = 100 − 90 = **10**",
            "Embaixo: 60 − 40 = **20**",
            "Divida: ⟦[[10 // 20]] = **0,5**⟧",
        ],
        "resposta": "0,5: assimetria positiva",
        "leia": "A mediana está mais perto de Q1 (5 minutos) do que de Q3 (15 minutos).",
    },
    (5, "Curtose pelos percentis"): {
        "dados": "Tempo de atendimento: **Q1 = 40**, **Q3 = 60**, **P10 = 20** e **P90 = 70** minutos.",
        "passos": [
            "Em cima: 60 − 40 = **20**",
            "Embaixo: 2 × (70 − 20) = 2 × 50 = **100**",
            "Divida: ⟦K = [[20 // 100]] = **0,2**⟧",
            "Compare com a normal: 0,2 é menor que 0,263.",
        ],
        "resposta": "K = 0,2: leptocúrtica",
        "leia": "P10 é o 1º decil e P90 é o 9º. Aqui a régua é 0,263, não 3.",
    },
    (6, "Probabilidade"): {
        "dados": "Uma delegacia tem **50** agentes, e **20** são mulheres. Um agente é sorteado. Qual a chance de ser mulher?",
        "passos": ["Casos favoráveis: **20**. Casos possíveis: **50**.", "Divida: ⟦[[20 // 50]] = **0,4**⟧"],
        "resposta": "P = 0,4 = 40%",
    },
    (6, "Complementar"): {
        "dados": "A chance de um inquérito terminar no prazo é **0,85**. Qual a chance de **não** terminar no prazo?",
        "passos": ["1 − 0,85 = **0,15**"],
        "resposta": "P = 0,15 = 15%",
        "leia": "As duas chances somam 1: 0,85 + 0,15.",
    },
    (6, "Pelo menos um"): {
        "dados": "Uma moeda é lançada **3** vezes. Qual a chance de sair **pelo menos uma** cara?",
        "passos": [
            "Nenhuma cara = coroa nas três: ⟦[[1 // 2]] × [[1 // 2]] × [[1 // 2]] = [[1 // 8]]⟧",
            "Tire de 1: ⟦1 − [[1 // 8]] = [[7 // 8]]⟧",
        ],
        "resposta": "P = 7/8 = 87,5%",
        "leia": "É mais rápido que somar os casos de 1, 2 e 3 caras.",
    },
    (6, "União (“ou”)"): {
        "dados": "De **100** ocorrências, **40** foram à noite, **30** foram com arma e **10** foram à noite **e** com arma. Qual a chance de ser à noite **ou** com arma?",
        "passos": ["Some as duas: 0,40 + 0,30 = **0,70**", "Tire as que são as duas coisas: 0,70 − 0,10 = **0,60**"],
        "resposta": "P = 0,60 = 60%",
        "leia": "As 10 entraram nas 40 e nas 30: sem tirar, seriam contadas duas vezes.",
    },
    (6, "Nem A nem B"): {
        "dados": "De **100** ocorrências, **40** foram à noite, **30** foram com arma e **10** foram à noite **e** com arma. Qual a chance de **não** ser à noite **nem** com arma?",
        "passos": ["Noite ou arma: 0,40 + 0,30 − 0,10 = **0,60**", "Tire de 1: 1 − 0,60 = **0,40**"],
        "resposta": "P = 0,40 = 40%",
        "leia": "Ao contrário: se “nem A nem B” é 0,40, a união é 0,60.",
    },
    (6, "União de excludentes"): {
        "dados": "Um dado é lançado uma vez. Qual a chance de sair **2 ou 5**?",
        "passos": ["O dado não mostra 2 e 5 ao mesmo tempo: são excludentes.", "Some: ⟦[[1 // 6]] + [[1 // 6]] = [[2 // 6]] = [[1 // 3]]⟧"],
        "resposta": "P = 1/3 ≈ 33%",
    },
    (7, "Condicional"): {
        "dados": "De **100** ocorrências, **40** foram à noite, e **10** foram à noite **e** com arma. **Sabendo que** foi à noite, qual a chance de ter arma?",
        "passos": [
            "Arma **e** noite: ⟦[[10 // 100]] = **0,10**⟧",
            "Noite: ⟦[[40 // 100]] = **0,40**⟧",
            "Divida: ⟦[[0,10 // 0,40]] = **0,25**⟧",
        ],
        "resposta": "P(arma | noite) = 25%",
        "leia": "Atalho: o universo encolheu para as 40 da noite, então é 10 ÷ 40.",
    },
    (7, "Regra do produto"): {
        "dados": "De **10** coletes, **3** estão vencidos. Dois são retirados, **sem reposição**. Qual a chance de os dois estarem vencidos?",
        "passos": [
            "1º vencido: [[3 // 10]]",
            "2º vencido, dado que o 1º era: [[2 // 9]] (sobraram 9 coletes, 2 vencidos)",
            "Multiplique: ⟦[[3 // 10]] × [[2 // 9]] = [[6 // 90]] = [[1 // 15]]⟧",
        ],
        "resposta": "P = 1/15 ≈ 6,7%",
    },
    (7, "Probabilidade total"): {
        "dados": "A equipe 1 atende **60%** das ocorrências e resolve **50%** delas. A equipe 2 atende **40%** e resolve **75%**. Qual a chance de uma ocorrência ser resolvida?",
        "passos": [
            "Galho da equipe 1: 0,60 × 0,50 = **0,30**",
            "Galho da equipe 2: 0,40 × 0,75 = **0,30**",
            "Some os galhos: 0,30 + 0,30 = **0,60**",
        ],
        "resposta": "P(resolvida) = 60%",
    },
    (7, "Bayes"): {
        "dados": "As mesmas equipes: a 1 atende **60%** e resolve **50%**; a 2 atende **40%** e resolve **75%**. Uma ocorrência **foi resolvida**. Qual a chance de ter sido da equipe 1?",
        "passos": [
            "Galho da equipe 1: 0,60 × 0,50 = **0,30**",
            "Total resolvido: 0,30 + 0,40 × 0,75 = **0,60**",
            "Divida o galho pelo total: ⟦[[0,30 // 0,60]] = **0,50**⟧",
        ],
        "resposta": "P(equipe 1 | resolvida) = 50%",
        "leia": "Antes de saber que foi resolvida, a chance da equipe 1 era de 60%.",
    },
    (7, "Arranjo"): {
        "dados": "Entre **5** agentes, serão escolhidos um **chefe** e um **subchefe**. De quantas formas?",
        "passos": ["São 2 vagas diferentes: **2 fatores**.", "Comece no 5 e vá descendo: 5 × 4 = **20**"],
        "resposta": "20 formas",
        "leia": "Ana chefe e Beto subchefe é diferente de Beto chefe e Ana subchefe.",
    },
    (7, "Combinação"): {
        "dados": "Entre **5** agentes, será escolhida uma **dupla** para a ronda. De quantas formas?",
        "passos": ["2 fatores em cima: 5 × 4 = **20**", "Embaixo: 2! = 2 × 1 = **2**", "Divida: ⟦C(5, 2) = [[20 // 2]] = **10**⟧"],
        "resposta": "10 duplas",
        "leia": "Ana e Beto é a mesma dupla que Beto e Ana, por isso é metade do arranjo.",
    },
    (7, "Sorteio sem ordem"): {
        "dados": "Um depósito tem **5** revólveres, **3** pistolas e **2** espingardas. Três armas são sorteadas, sem reposição. Qual a chance de sair **uma de cada tipo**?",
        "passos": [
            "Grupos que servem: 5 × 3 × 2 = **30**",
            "Todos os grupos: ⟦C(10, 3) = [[10 × 9 × 8 // 3 × 2 × 1]] = **120**⟧",
            "Divida: ⟦[[30 // 120]] = [[1 // 4]]⟧",
        ],
        "resposta": "P = 1/4 = 25%",
        "leia": "Em sequência seria 5/10 × 3/9 × 2/8, e ainda × 6, porque os 3 tipos podem sair em 6 ordens.",
    },
    (8, "Independentes"): {
        "dados": "Dois alarmes independentes: em uma invasão, o A toca com chance **0,9** e o B, com **0,8**. Qual a chance de **os dois** tocarem?",
        "passos": ["Multiplique: 0,9 × 0,8 = **0,72**"],
        "resposta": "P = 0,72 = 72%",
    },
    (8, "Teste"): {
        "dados": "De **100** ocorrências, **40** foram à noite, **30** foram com arma e **10** foram à noite **e** com arma. “Arma” e “noite” são independentes?",
        "passos": [
            "Chance de arma no geral: ⟦[[30 // 100]] = **0,30**⟧",
            "Chance de arma, sabendo que foi à noite: ⟦[[10 // 40]] = **0,25**⟧",
            "Compare: 0,25 é diferente de 0,30.",
        ],
        "resposta": "São dependentes",
        "leia": "Seriam independentes com 12 casos à noite e com arma: 12 ÷ 40 = 0,30.",
    },
    (8, "Nenhum dos dois"): {
        "dados": "Dois alarmes independentes: em uma invasão, o A toca com chance **0,9** e o B, com **0,8**. Qual a chance de **nenhum** tocar?",
        "passos": ["A não toca: 1 − 0,9 = **0,1**", "B não toca: 1 − 0,8 = **0,2**", "Multiplique: 0,1 × 0,2 = **0,02**"],
        "resposta": "P = 0,02 = 2%",
    },
    (8, "Pelo menos um dos dois"): {
        "dados": "Dois alarmes independentes: em uma invasão, o A toca com chance **0,9** e o B, com **0,8**. Qual a chance de **pelo menos um** tocar?",
        "passos": ["Nenhum toca: 0,1 × 0,2 = **0,02**", "Tire de 1: 1 − 0,02 = **0,98**"],
        "resposta": "P = 0,98 = 98%",
        "leia": "Só somar daria 0,9 + 0,8 = 1,7, e probabilidade não passa de 1.",
    },
    (9, "Aleatória simples: chance de entrar"): {
        "dados": "De **200** servidores, **50** serão sorteados para uma pesquisa. Qual a chance de um deles entrar na amostra?",
        "passos": ["Amostra: n = **50**. População: N = **200**.", "Divida: ⟦[[50 // 200]] = **0,25**⟧"],
        "resposta": "Chance = 25%",
        "leia": "1/200 seria só a chance de ele ser o primeiro sorteado.",
    },
    (9, "Sistemática: salto"): {
        "dados": "De **1.000** fichas numeradas, serão escolhidas **50**.",
        "passos": ["Divida a população pela amostra: ⟦k = [[1.000 // 50]] = **20**⟧"],
        "resposta": "Salto de 20 em 20",
        "leia": "O início é sorteado entre 1 e 20; depois, some 20 a cada vez.",
    },
    (9, "Sistemática: m-ésimo sorteado"): {
        "dados": "Salto **k = 20** e início sorteado **r = 7**. Qual é a **4ª** ficha da amostra?",
        "passos": ["Saltos até a 4ª ficha: 4 − 1 = **3**", "Some ao início: 7 + 3 × 20 = 7 + 60 = **67**"],
        "resposta": "Ficha 67",
        "leia": "Conferindo: 7, 27, 47, **67**.",
    },
    (10, "Uniforme"): {
        "dados": ESTRATOS + " A amostra terá **60**.",
        "passos": ["São **3** estratos.", "Divida: ⟦[[60 // 3]] = **20**⟧"],
        "resposta": "20 de cada região",
        "leia": "O tamanho da região não entra na conta.",
    },
    (10, "Proporcional"): {
        "dados": ESTRATOS + " A amostra terá **60**.",
        "passos": [
            "Capital: ⟦60 × [[500 // 1.000]] = **30**⟧",
            "Agreste: ⟦60 × [[300 // 1.000]] = **18**⟧",
            "Sertão: ⟦60 × [[200 // 1.000]] = **12**⟧",
        ],
        "resposta": "30, 18 e 12",
        "leia": "Confira a soma: 30 + 18 + 12 = 60. Em todas, entrou 6% da região.",
    },
    (10, "Ótima de Neyman"): {
        "dados": ESTRATOS + " A amostra terá **60**. Desvios padrão: **6**, **10** e **20**, nessa ordem.",
        "passos": [
            ("Multiplique tamanho por desvio padrão:", [
                ("Região", "N_{h} × S_{h}", "Produto"),
                ("Capital", "500 × 6", "3.000"), ("Agreste", "300 × 10", "3.000"), ("Sertão", "200 × 20", "4.000"),
                ("**Soma**", "", "**10.000**"),
            ]),
            "Capital: ⟦60 × [[3.000 // 10.000]] = **18**⟧",
            "Agreste: ⟦60 × [[3.000 // 10.000]] = **18**⟧",
            "Sertão: ⟦60 × [[4.000 // 10.000]] = **24**⟧",
        ],
        "resposta": "18, 18 e 24",
        "leia": "O Sertão é a menor região, mas recebe mais, porque varia mais.",
    },
    (10, "Estimativa da população"): {
        "dados": ESTRATOS + " Média de plantões por mês em cada uma: **8**, **5** e **3**, nessa ordem.",
        "passos": [
            "Multiplique e some: 500 × 8 + 300 × 5 + 200 × 3 = 4.000 + 1.500 + 600 = **6.100**",
            "Divida pela população: ⟦[[6.100 // 1.000]] = **6,1**⟧",
        ],
        "resposta": "Média geral = 6,1 plantões",
        "leia": "A média simples, (8 + 5 + 3) ÷ 3 ≈ 5,3, ignora o tamanho das regiões.",
    },
    (11, "Erro padrão da média"): {
        "dados": "Tempo de atendimento com desvio padrão **12** minutos e amostra de **36** atendimentos.",
        "passos": ["Raiz do tamanho: √{36} = **6**", "Divida: ⟦EP = [[12 // 6]] = **2**⟧"],
        "resposta": "Erro padrão = 2 minutos",
        "leia": "Com 144 atendimentos (4 vezes mais), seria 12 ÷ 12 = 1: a metade.",
    },
    (11, "Amostra a partir do erro padrão"): {
        "dados": "Tempo de atendimento com desvio padrão **30** minutos. O erro padrão da média deve ser de, no máximo, **5** minutos. Quantos atendimentos são necessários?",
        "passos": ["Divida o desvio pelo erro: ⟦[[30 // 5]] = **6**⟧", "Eleve ao quadrado: 6^{2} = **36**"],
        "resposta": "36 atendimentos",
        "leia": "Erro dado em % do desvio padrão: use σ = 1. Para 5%, 1 ÷ 0,05 = 20 e 20^{2} = 400.",
    },
    (11, "Erro padrão da proporção"): {
        "dados": "Em uma amostra de **400** moradores, **20%** já foram vítimas de furto.",
        "passos": [
            "p × (1 − p) = 0,2 × 0,8 = **0,16**",
            "Divida por n: ⟦[[0,16 // 400]] = **0,0004**⟧",
            "Tire a raiz: √{0,0004} = **0,02**",
        ],
        "resposta": "Erro padrão = 0,02 (2 pontos percentuais)",
    },
    (11, "Tamanho da amostra para proporção"): {
        "dados": "Pesquisa com **95%** de confiança e erro máximo de **5%**, sem nenhuma ideia de p.",
        "passos": [
            "Use z = **1,96**, p = **0,5** e E = **0,05**",
            "Em cima: 1,96^{2} × 0,5 × 0,5 = 3,8416 × 0,25 = **0,9604**",
            "Embaixo: 0,05^{2} = **0,0025**",
            "Divida: ⟦[[0,9604 // 0,0025]] = **384,16**⟧",
        ],
        "resposta": "385 pessoas",
        "leia": "Tamanho de amostra se arredonda sempre **para cima**.",
    },
    (11, "Tamanho da amostra para média"): {
        "dados": "Tempo médio de atendimento, com **95%** de confiança, desvio padrão **20** minutos e erro máximo de **4** minutos.",
        "passos": [
            "Em cima: 1,96 × 20 = **39,2**",
            "Divida pelo erro: ⟦[[39,2 // 4]] = **9,8**⟧",
            "Eleve ao quadrado: 9,8^{2} = **96,04**",
        ],
        "resposta": "97 atendimentos",
        "leia": "Arredonde para cima. Aqui o erro está em minutos, não em porcentagem.",
    },
    (11, "Atalho (95% e p = 0,5)"): {
        "dados": "A mesma pesquisa: **95%** de confiança e erro máximo de **5%**.",
        "passos": ["Eleve o erro ao quadrado: 0,05^{2} = **0,0025**", "Divida: ⟦[[1 // 0,0025]] = **400**⟧"],
        "resposta": "400 pessoas",
        "leia": "Passa um pouco dos 385 da fórmula completa, porque o atalho arredonda o z para 2.",
    },
    (11, "População finita"): {
        "dados": "O cálculo deu n_{0} = **400**, mas a cidade tem só **1.200** servidores.",
        "passos": [
            "Em cima: 1.200 × 400 = **480.000**",
            "Embaixo: 1.200 + 400 = **1.600**",
            "Divida: ⟦[[480.000 // 1.600]] = **300**⟧",
        ],
        "resposta": "300 servidores",
        "leia": "Em população pequena, a amostra necessária diminui.",
    },
    (11, "Yamane"): {
        "dados": "População de **1.200** servidores e erro máximo de **5%**.",
        "passos": [
            "Embaixo: 1 + 1.200 × 0,05^{2} = 1 + 1.200 × 0,0025 = 1 + 3 = **4**",
            "Divida: ⟦[[1.200 // 4]] = **300**⟧",
        ],
        "resposta": "300 servidores",
        "leia": "Deu o mesmo que calcular 400 no atalho e depois corrigir.",
    },
}


def f(t):
    """Marcação → HTML, com as mesmas classes do caderno (.fr = fração, .rad = raiz)."""
    # P(A ∩ B) nunca quebra no meio (depois da barra do P(A | B) nem o espaço fixo segura: vai no ⟦⟧)
    t = re.sub(r"P\([^()]*\)", lambda m: f"⟦{m[0]}⟧" if "|" in m[0] else m[0].replace(" ", "\u00a0"), t)
    t = t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    t = re.sub(r"\^\{([^{}]*)\}", r"<sup>\1</sup>", t)
    t = re.sub(r"_\{([^{}]*)\}", r"<sub>\1</sub>", t)
    t = re.sub(r"√\{(\[\[.*?\]\]|[^{}]*)\}", r'<span class="rad">√<span class="rd">\1</span></span>', t)
    t = re.sub(r"\[\[(.*?) // (.*?)\]\]", r'<span class="fr"><span>\1</span><span>\2</span></span>', t)
    t = re.sub("[⦅⦆]", lambda m: f'<span class="gp">{"()"[m[0] == "⦆"]}</span>', t)
    t = t.replace("⟦", '<span class="nq">').replace("⟧", "</span>")
    t = re.sub("[∩∪]", r'<span class="op">\g<0></span>', t)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)


def tabela(cab, linhas):
    return ('<table class="curtas"><thead><tr>' + "".join(f"<th>{f(c)}</th>" for c in cab) + "</tr></thead><tbody>"
            + "".join("<tr>" + "".join(f"<td>{f(c)}</td>" for c in l) + "</tr>" for l in linhas) + "</tbody></table>")


def exemplo(i, nome):
    e = EXEMPLOS.get((i, nome))
    if not e:
        return "", ""
    passos = "".join(f"<li>{f(x)}</li>" if isinstance(x, str) else f"<li><div>{f(x[0])}</div>{tabela(x[1][0], x[1][1:])}</li>" for x in e["passos"])
    botao = f'<button type="button" class="rf-i" data-nt aria-haspopup="dialog" aria-label="Exemplo resolvido: {nome}" title="Ver um exemplo resolvido"></button>'
    return botao, (f'<div class="rf-ex"><div class="ex-t">Exemplo resolvido</div><p>{f(e["dados"])}</p><ol>{passos}</ol>'
                   f'<div class="ex-r">{f(e["resposta"])}</div>' + (f'<p class="ex-l">{f(e["leia"])}</p>' if e.get("leia") else "") + "</div><!--/ex-->")


def cartao(i, n, x, d):
    botao, ex = exemplo(i, n)
    return f'<div class="rf"><div class="rf-n">{f(n)}</div>{botao}<div class="fx">{f(x)}</div>' + (f"<p>{f(d)}</p>" if d else "") + ex + "</div>"


def pagina(i, p):
    h = f'<section class="bloco"><div class="rev" data-marca="{i}">'
    if i == 1:
        linhas = "".join(f'<div class="sl"><span class="t">{n}. {f(q["titulo"])}</span><span class="pgn">{n}</span></div>' for n, q in enumerate(PAGINAS, 1))
        h += f'<div class="rev-t">Revisão: conceitos e fórmulas</div><div class="indice">{linhas}</div>'
    h += f'<div class="rev-t">{i}. {f(p["titulo"])}</div>'
    if p["formulas"]:
        h += '<h3>Fórmulas</h3><div class="rfs">' + "".join(
            cartao(i, n, x, d) for n, x, d in p["formulas"]) + "</div>"
    for titulo, (cab, *linhas) in p["tabelas"]:
        h += f"<h3>{f(titulo)}</h3>" + tabela(cab, linhas)
    h += "<h3>Decore</h3><ul>" + "".join(f"<li>{f(x)}</li>" for x in p["decore"]) + "</ul>"
    h += '<div class="box pega"><div class="bt">⚠ Cuidado</div><ul>' + "".join(f"<li>{f(x)}</li>" for x in p["cuidado"]) + "</ul></div>"
    if i == len(PAGINAS):
        h += '<p class="art">Revisão montada pelo Claude (IA) a partir do caderno de Estatística. Os exemplos resolvidos são inéditos.</p>'
    return h + "</div></section>"


for p in PAGINAS:
    for titulo, linhas in p["tabelas"]:
        assert len({len(l) for l in linhas}) == 1, f"tabela torta: {titulo}"
assert set(EXEMPLOS) == {(i, n) for i, p in enumerate(PAGINAS, 1) for n, _, _ in p["formulas"]}, "fórmula sem exemplo (ou exemplo sem fórmula)"

tmp = Path(sys.argv[1])
partes = [{"topico_id": p["topico"], "titulo": p["curto"], "nome": p["titulo"], "pg": i, "fim": i, "revisao": None} for i, p in enumerate(PAGINAS, 1)]
if (tmp / "revisao.json").exists() and "partes" in sys.argv:
    d = json.loads((tmp / "revisao.json").read_text(encoding="utf8"))
    # numeração própria (900000+): não se mistura com os grifos do caderno com questões
    # os exemplos têm outra faixa, fixa por cartão: incluir um exemplo novo não desloca os grifos do resto
    ordem = [f"{i}|{n}" for i, p in enumerate(PAGINAS, 1) for n, _, _ in p["formulas"]]
    chaves = iter([ordem.index(f"{i}|{n}") for i, p in enumerate(PAGINAS, 1) for n, _, _ in p["formulas"] if (i, n) in EXEMPLOS])
    texto = iter(range(900000, 950000))
    trechos = re.split(r'(<div class="rf-ex">.*?<!--/ex-->)', d["html"], flags=re.S)
    assert len(trechos) // 2 == len(EXEMPLOS), "exemplo sem cartão"
    for k, t in enumerate(trechos):
        conta = iter(range(950000 + next(chaves) * 100, 990000)) if k % 2 else texto
        trechos[k] = re.sub(r'data-b="\d+"', lambda _: f'data-b="{next(conta)}"', t)
    d["html"] = "".join(trechos)
    ids = re.findall(r'data-b="(\d+)"', d["html"])
    assert len(ids) == len(set(ids)), "data-b repetido"
    assert re.findall(r'class="pgm" data-pg="(\d+)"', d["html"]) == [str(i) for i in range(1, len(PAGINAS) + 1)], "marcas de página"
    assert not re.search(r"\*\*|\[\[|\]\]|[\^_]\{", d["html"]), "marcação sem converter"
    d["partes"] = partes
    d["rel"] = {}
    (tmp / "revisao.json").write_text(json.dumps(d, ensure_ascii=False), encoding="utf8")
    print(f"{len(PAGINAS)} páginas, {len(d['html'])} letras, {len(partes)} atalhos")
else:
    corpo = "".join(pagina(i, p) for i, p in enumerate(PAGINAS, 1))
    (tmp / "revisao.html").write_text(f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"></head><body>{corpo}</body></html>', encoding="utf8")
    (tmp / "vazio.json").write_text("[]", encoding="utf8")
    print("revisao.html montado")
