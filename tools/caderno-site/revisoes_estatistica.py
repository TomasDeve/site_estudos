# Revisão final de cada assunto de Estatística: só as fórmulas e o que decorar.
# Marcação do livro: **negrito**, ^{2}, _{x}, √{...} e [[em cima // embaixo]] para fração.
DESCRITIVAS = "65f1e7f6-2500-49ce-bad8-10407ada6f8f"  # Medidas descritivas: posição, dispersão, assimetria e curtose
TOPICO = {"3": DESCRITIVAS, "4": DESCRITIVAS, "5": DESCRITIVAS}

REV = {
    "4": {
        "sub": "Medidas de dispersão em uma página: o que decorar antes da prova.",
        "formulas": [
            ("Amplitude", "máximo − mínimo", "Só olha os dois extremos: um valor muito alto ou baixo muda tudo.", "8, 9, 12, 15, 21 → 21 − 8 = **13**"),
            ("Variância da população", "σ^{2} = [[Σ (x − μ)^{2} // N]]", "Média dos **quadrados dos desvios**. Fica na unidade **ao quadrado**.", "2, 4, 6 → (4 + 0 + 4) ÷ 3 ≈ **2,67**"),
            ("Variância da amostra", "s^{2} = [[Σ (x − x̄)^{2} // n − 1]]", "Mesma conta, mas divide por **n − 1**.", "2, 4, 6 → (4 + 0 + 4) ÷ 2 = **4**"),
            ("Variância, fórmula curta", "σ^{2} = [[Σ x^{2} // N]] − (x̄)^{2}", "Média dos quadrados **menos** o quadrado da média (população).", "2, 4, 6 → 56 ÷ 3 − 16 ≈ **2,67**"),
            ("Desvio padrão", "√{variância}", "Volta para a **unidade dos dados**. Nunca é negativo; só é zero se todos os valores forem iguais.", "variância 4 min² → desvio padrão **2 min**"),
            ("Intervalo interquartil (IIQ)", "Q3 − Q1", "Espalhamento dos **50% centrais**. Os extremos não mexem nele.", "Q1 = 48 e Q3 = 62 → **14**"),
            ("Coeficiente de variação (CV)", "[[desvio padrão // média]] × 100%", "Sem unidade. Compara grupos com médias ou unidades diferentes: maior CV = mais heterogêneo.", "média 50 e DP 10 → **20%** · média 200 e DP 20 → **10%**"),
            ("Escore padronizado (z)", "z = [[valor − média // desvio padrão]]", "Quantos desvios padrão o valor está acima (+) ou abaixo (−) da média.", "(7.600 − 6.000) ÷ 800 = **2**"),
        ],
        "passos": ("A conta da variância em 5 passos", [
            "Ache a **média**.",
            "Faça **valor − média** para cada dado (a soma dos desvios dá sempre zero: use para conferir).",
            "Eleve cada desvio **ao quadrado**.",
            "**Some** os quadrados.",
            "**Divida** por N ou por n − 1. Para o desvio padrão, tire a **raiz**.",
        ]),
        "tabelas": [
            {"titulo": "Divide por N ou por n − 1?", "linhas": [
                ("O que o texto diz", "Divida por"),
                ("“amostra”, “amostral”", "**n − 1**"),
                ("“populacional” ou todos os casos", "**N**"),
            ]},
            {"titulo": "Mexeu em todos os dados: o que muda?", "linhas": [
                ("Conta", "Média", "DP", "Variância"),
                ("**somar** k", "+ k", "**não muda**", "**não muda**"),
                ("**multiplicar** por k", "× k", "× k (sem o sinal)", "× k^{2}"),
            ]},
            {"titulo": "Posição ou dispersão?", "linhas": [
                ("Posição", "Dispersão"),
                ("média, mediana, moda", "amplitude, IIQ"),
                ("Q1, Q3, percentis", "variância, desvio padrão"),
                ("mínimo e máximo", "coeficiente de variação"),
            ]},
        ],
        "atalhos": [
            "**“DP menor que k?”** é o mesmo que **“variância menor que k²?”**. Assim você não tira raiz.",
            "O desvio padrão populacional **nunca passa da metade da amplitude**. Dados de 45 a 80: DP de no máximo 17,5.",
            "Se a variância é maior que 1, o desvio padrão também é. Se é menor que 1, o desvio padrão também é.",
        ],
        "pegadinhas": [
            ("A variância fica na mesma unidade dos dados.", "ERRADO", "Fica na unidade **ao quadrado**. Quem volta à unidade é o desvio padrão."),
            ("Se todos os valores dobram, a variância fica quatro vezes maior.", "CERTO", "Variância × k^{2}: 2^{2} = **4**."),
            ("Somar R$ 500 a todos os salários aumenta o desvio padrão.", "ERRADO", "Só a **média** sobe. A distância entre os salários é a mesma."),
            ("Q1 e Q3, sozinhos, são medidas de dispersão.", "ERRADO", "Sozinhos são **posição**. A diferença Q3 − Q1 é dispersão."),
            ("O desvio padrão de um conjunto de dados pode ser zero.", "CERTO", "Quando **todos os valores são iguais**."),
            ("O grupo com maior desvio padrão tem sempre a maior variabilidade relativa.", "ERRADO", "Variabilidade relativa é o **CV**, que também depende da média."),
            ("Se nem todos os valores são iguais, a variância amostral é maior que a populacional.", "CERTO", "Mesma soma, dividida por um número menor (**n − 1**)."),
        ],
        "fonte": "Revisão escrita pelo Claude (IA) a partir deste assunto do caderno. As frases de certo ou errado são inéditas.",
    },
}
