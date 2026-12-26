# Caderno de REVISÃO de Estatística no site: um assunto por página, só conceitos e fórmulas, sem questões.
# Uso: py -X utf8 tools/caderno-site/revisao_estatistica.py <tmp>
#      node tools/caderno-site/rodar.mjs <tmp>/revisao.html <tmp>/vazio.json <tmp>/revisao.json
#      node tools/caderno-site/subir.mjs <tmp>/revisao.json 6696230e-40f2-472d-b557-9172e43f01d9
# Marcação: **negrito**, ^{2}, _{h}, √{...}, [[em cima // embaixo]] para fração e ⟦conta que não quebra de linha⟧.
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
                ("Escala", "Ordena?", "Zero real?", "Exemplo"),
                ("Nominal", "não", "não", "bairro"),
                ("Ordinal", "sim", "não", "satisfação"),
                ("Intervalar", "sim", "não", "°C, ano"),
                ("Razão", "sim", "**sim**", "peso, renda"),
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
            ("Frequência relativa", "fr = [[f // n]]", "Fica entre 0 e 1. Todas somam 1 (100%)."),
            ("Frequência acumulada", "F = soma das f até ali", "A última é o total n. Só vale para variável com ordem."),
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
            "**Análise exploratória (AED)** é o primeiro olhar nos dados e pode ser refeita.",
        ],
        "cuidado": [
            "**Outlier não é erro** e não se apaga automaticamente: investigue.",
            "Boxplot **não** serve para variável categórica.",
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
            ]),
        ],
        "decore": [
            "**Moda** = o valor mais frequente. Pode não existir (amodal) ou haver mais de uma (bimodal, multimodal).",
            "**Q1** é a mediana da metade de baixo. **Q3** é a mediana da metade de cima.",
            "**Classe modal** = a de maior frequência. **Classe mediana** = onde a acumulada chega a n ÷ 2.",
            "A **média** é puxada pelos extremos. **Mediana** e **moda** são robustas.",
        ],
        "cuidado": [
            "Em tabela, não faça a média só dos valores diferentes: use as frequências.",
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
            "Mediana perto de Q1 e bigode direito mais longo: assimetria **positiva**.",
        ],
        "cuidado": [
            "Fora da **caixa** não é outlier. Outlier está fora das **cercas**.",
            "Média = mediana **não prova** simetria.",
            "Curtose **não** é dispersão e **não** diz o lado da cauda.",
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
        ],
        "tabelas": [
            ("Vocabulário", [
                ("Termo", "Significado"),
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
        ],
        "tabelas": [],
        "decore": [
            "Avisam que é condicional: “**dado que**”, “**sabendo que**”, “**entre os que**”, “**considerando apenas**”.",
            "**Sem reposição:** o total diminui a cada retirada. Ex.: [[6 // 50]] × [[5 // 49]].",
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
            ("Pelo menos um dos dois", "1 − (1 − P(A)) × (1 − P(B))", "Só se A e B forem independentes."),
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
        ],
        "cuidado": [
            "**Cotas** parece estratificada, mas não tem sorteio: é **não probabilística**.",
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
        ],
        "cuidado": [
            "Na de Neyman, se a questão der a **variância**, tire a raiz antes.",
        ],
    },
    {
        "titulo": "Erro padrão e tamanho da amostra", "curto": "Erro e tamanho da amostra", "topico": AMOSTRAGEM,
        "formulas": [
            ("Erro padrão da média", "EP = [[σ // √{n}]]", "Sem o σ, use o s da amostra."),
            ("Erro padrão da proporção", "EP = √{[[p × (1 − p) // n]]}", "Maior quando p = 0,5."),
            ("Tamanho da amostra", "n_{0} = [[z^{2} × p × (1 − p) // E^{2}]]", "95% de confiança: z = 1,96. Sem saber p, use 0,5."),
            ("Atalho (95% e p = 0,5)", "n_{0} = [[1 // E^{2}]]", "E em decimal: 5% = 0,05."),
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
        ],
        "cuidado": [
            "**Desvio padrão** mede a variação dos dados. **Erro padrão** mede a variação da média.",
        ],
    },
]

# exemplo resolvido que abre no (!) do cartão: (página, nome da fórmula) → dados, passos (texto ou (texto, tabela)),
# resposta e, se ajudar, como ler o resultado
FURTOS = "Uma delegacia registrou, em 5 dias, **3, 5, 6, 7 e 9** furtos."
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
}


def f(t):
    """Marcação → HTML, com as mesmas classes do caderno (.fr = fração, .rad = raiz)."""
    t = re.sub(r"P\([^()]*\)", lambda m: m[0].replace(" ", "\u00a0"), t)  # P(A ∩ B) nunca quebra no meio
    t = t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    t = re.sub(r"\^\{([^{}]*)\}", r"<sup>\1</sup>", t)
    t = re.sub(r"_\{([^{}]*)\}", r"<sub>\1</sub>", t)
    t = re.sub(r"√\{(\[\[.*?\]\]|[^{}]*)\}", r'<span class="rad">√<span class="rd">\1</span></span>', t)
    t = re.sub(r"\[\[(.*?) // (.*?)\]\]", r'<span class="fr"><span>\1</span><span>\2</span></span>', t)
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
    botao = f'<button type="button" class="rf-i" data-nt aria-expanded="false" aria-label="Exemplo resolvido: {nome}" title="Ver um exemplo resolvido"></button>'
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

tmp = Path(sys.argv[1])
partes = [{"topico_id": p["topico"], "titulo": p["curto"], "pg": i, "fim": i, "revisao": None} for i, p in enumerate(PAGINAS, 1)]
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
