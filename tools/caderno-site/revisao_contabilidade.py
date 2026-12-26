# Caderno de REVISÃO de Contabilidade no site (o desenho das páginas e o passo a passo estão em revisao.py).
# Caderno: 1f815271-7b24-48a0-99aa-07638d1ec8a3
from revisao import gerar

CONCEITOS = "650b2289-2ca2-482e-b19a-1309de7f0460"
PATRIMONIO = "6ac2ab81-0893-418d-b864-138e3d9952a8"
FATOS = "e908823a-6f12-40df-b600-48bf7afb760b"
CONTAS = "095046c1-ab35-42ac-be8d-e9a45eef5be5"
ESCRITURACAO = "983939df-e822-4664-bfdc-64abbb19ca4d"
BALANCETE = "c1c2a7ef-8d24-4095-b498-56b240c6ba67"
BALANCO_DRE = "f5cb0922-bd59-4828-b20a-a89f72e36a97"
NORMAS = "5b66f180-bef9-47f9-a64e-7accc8ac1189"

# cada página: titulo, curto (nome do atalho), topico, formulas (nome, fórmula, linha curta), tabelas (título, linhas),
# lancamentos (nome, contas a débito e a crédito, linha curta), decore e cuidado
PAGINAS = [
    {
        "titulo": "Conceitos e princípios", "curto": "Conceitos e princípios", "topico": CONCEITOS,
        "tabelas": [
            ("O que a banca pergunta", [
                ("Pergunta", "Resposta"),
                ("**O que é?**", "ciência **social** aplicada"),
                ("**Objeto**", "o **patrimônio** das entidades"),
                ("**Finalidade**", "dar **informação útil** para a tomada de decisão"),
                ("**Onde se aplica**", "entidades (aziendas), com ou sem fins de lucro, até pessoa física"),
            ]),
            ("Técnicas contábeis", [
                ("Técnica", "O que faz"),
                ("**Escrituração**", "registra os fatos"),
                ("**Demonstrações**", "apresentam a situação (balanço, DRE)"),
                ("**Análise**", "interpreta as demonstrações com índices"),
                ("**Auditoria**", "confere se as informações estão corretas"),
            ]),
            ("Princípios", [
                ("Princípio", "Ideia"),
                ("**Entidade**", "o patrimônio da empresa não se mistura com o do sócio"),
                ("**Continuidade**", "a empresa vai continuar funcionando"),
                ("**Oportunidade**", "informação completa e no tempo certo"),
                ("**Valor original**", "registra pelo preço da transação (custo histórico)"),
                ("**Competência**", "registra quando acontece, não quando paga"),
                ("**Prudência**", "na dúvida, ativo menor e passivo maior"),
            ]),
        ],
        "decore": [
            "**Três funções:** registrar, controlar e analisar o patrimônio.",
            "**Usuários internos:** gestores e administradores. **Externos:** investidores, bancos, fornecedores e governo.",
            "**Entidade** e **continuidade** são os pilares dos outros princípios.",
            "A resolução dos princípios (CFC 750/1993) foi revogada em 2016, mas as ideias continuam caindo.",
        ],
        "cuidado": [
            "**Controlar** o patrimônio não é a finalidade principal. A finalidade é **informar**.",
            "O objeto é o **patrimônio**, não o lucro, o caixa ou os tributos.",
            "Usa números, mas **não** é ciência exata.",
            "Prudência só vale entre duas estimativas **igualmente válidas**.",
        ],
    },
    {
        "titulo": "Patrimônio e situação líquida", "curto": "Patrimônio e situação líquida", "topico": PATRIMONIO,
        "formulas": [
            ("Equação fundamental", "Ativo = Passivo + PL", "Aplicações = origens."),
            ("Situação líquida (PL)", "bens + direitos − obrigações", "É o mesmo que Ativo − Passivo."),
            ("Passivo a partir do PL", "Passivo = Ativo − PL", "Com PL negativo, o passivo é **maior** que o ativo."),
        ],
        "tabelas": [
            ("Os três grupos", [
                ("Grupo", "O que é", "Outros nomes"),
                ("**Ativo**", "bens e direitos", "aplicações de recursos"),
                ("**Passivo**", "obrigações", "capital de terceiros, passivo exigível"),
                ("**PL**", "o que sobra para os sócios", "capital próprio, situação líquida"),
            ]),
            ("Situação líquida", [
                ("Situação", "Quando"),
                ("**Positiva** (superavitária)", "Ativo > Passivo"),
                ("**Nula** (equilibrada)", "Ativo = Passivo"),
                ("**Negativa** (deficitária, **passivo a descoberto**)", "Ativo < Passivo"),
            ]),
            ("Tipos de bem", [
                ("Bem", "Exemplos"),
                ("**Numerário**", "dinheiro em caixa e no banco"),
                ("**De venda**", "estoques"),
                ("**De renda**", "imóvel para alugar"),
                ("**De uso**", "veículos, máquinas, móveis"),
                ("**Intangível**", "marca, patente, software"),
            ]),
        ],
        "decore": [
            "**Patrimônio** = bens + direitos + obrigações que dá para medir em dinheiro.",
            "**Passivo + PL** = capital total à disposição da empresa.",
            "**Adiantamento a fornecedor** é direito (ativo). **Adiantamento de cliente** é obrigação (passivo).",
        ],
        "cuidado": [
            "**Patrimônio** é o conjunto. **Patrimônio líquido** é a diferença.",
            "Depreciação acumulada **diminui o ativo**. Não some no passivo.",
            "Empréstimo de **longo prazo** também é passivo.",
            "PL negativo tem saldo **devedor**.",
        ],
    },
    {
        "titulo": "Atos e fatos administrativos", "curto": "Atos e fatos", "topico": FATOS,
        "tabelas": [
            ("Ato ou fato?", [
                ("", "Ato", "Fato"),
                ("Mexe no patrimônio?", "**não**", "**sim**"),
                ("Exemplos", "assinar contrato, contratar empregado, autorizar compra", "comprar, vender, pagar, lançar a folha do mês"),
            ]),
            ("Os três tipos de fato", [
                ("Tipo", "O PL muda?", "O que acontece"),
                ("**Permutativo**", "**não**", "troca de mesmo valor"),
                ("**Modificativo**", "**sim**", "o PL sobe ou desce, **sem** troca"),
                ("**Misto**", "**sim**", "troca, **e** o PL sobe ou desce"),
            ]),
            ("Exemplos que mais caem", [
                ("Tipo", "Exemplos"),
                ("**Permutativo**", "comprar à vista ou a prazo, pagar fornecedor, receber de cliente, pegar empréstimo, reter IR do salário, formar reserva de lucros"),
                ("**Modificativo aumentativo**", "prestar serviço, receber doação, aporte dos sócios"),
                ("**Modificativo diminutivo**", "salários do mês, conta de luz, dividendos a pagar"),
                ("**Misto aumentativo**", "vender com lucro, pagar com desconto, receber com juros"),
                ("**Misto diminutivo**", "vender com prejuízo, pagar com juros, receber com desconto"),
            ]),
        ],
        "lancamentos": [
            ("Permutativo", [("D", "Estoques"), ("C", "Caixa")], "Sai dinheiro, entra mercadoria."),
            ("Modificativo diminutivo", [("D", "Despesa com energia"), ("C", "Contas a pagar")], "Nasce uma dívida sem nada em troca."),
            ("Modificativo aumentativo", [("D", "Clientes"), ("C", "Receita de serviços")], "Nasce um direito sem nada em troca."),
            ("Misto diminutivo", [("D", "Fornecedores"), ("D", "Juros passivos"), ("C", "Bancos")], "Paga a dívida (troca) e perde os juros."),
            ("Misto aumentativo", [("D", "Bancos"), ("C", "Terrenos"), ("C", "Ganho na venda")], "Troca o bem por dinheiro e ganha a diferença."),
        ],
        "decore": [
            "**O PL mudou?** Não: permutativo. Mudou sem troca: modificativo. Mudou com troca: misto.",
            "O misto usa **no mínimo 3 contas**: nunca é lançamento de 1ª fórmula.",
            "Toda receita ou despesa muda o PL. Mas **nem toda mudança do PL** é receita ou despesa: aporte, dividendos e recompra das próprias ações mexem direto nele.",
        ],
        "cuidado": [
            "Contratar é **ato**. A folha do mês trabalhado é **fato**.",
            "Pagar o salário do **mês passado** é permutativo: a despesa já foi lançada.",
            "Pagar título com juros é **misto**. Mas a Cebraspe já deu como certo chamar de “modificativo”, num item que destacava a despesa (PCDF 2021).",
        ],
    },
    {
        "titulo": "Contas e plano de contas", "curto": "Contas e plano de contas", "topico": CONTAS,
        "formulas": [
            ("Saldo da conta", "débitos − créditos", "Positivo: saldo **devedor**. Negativo: saldo **credor**."),
        ],
        "tabelas": [
            ("Natureza das contas", [
                ("Grupo", "Natureza", "Aumenta", "Diminui"),
                ("**Ativo**", "devedora", "débito", "crédito"),
                ("**Despesa e custo**", "devedora", "débito", "crédito"),
                ("**Passivo**", "credora", "crédito", "débito"),
                ("**PL**", "credora", "crédito", "débito"),
                ("**Receita**", "credora", "crédito", "débito"),
            ]),
            ("Redutoras: natureza contrária à do grupo", [
                ("Reduz", "Contas", "Natureza"),
                ("**Ativo**", "depreciação e amortização acumuladas, perdas estimadas com clientes", "credora"),
                ("**Passivo**", "juros (encargos) a transcorrer", "devedora"),
                ("**PL**", "capital a integralizar, ações em tesouraria, prejuízos acumulados", "devedora"),
            ]),
            ("Contas que confundem", [
                ("Conta", "É"),
                ("Despesas antecipadas", "**ativo**"),
                ("Adiantamento a fornecedor ou a empregado", "**ativo**"),
                ("ICMS a recuperar", "**ativo**"),
                ("Adiantamento de cliente", "**passivo**"),
                ("Receita antecipada", "**passivo**"),
                ("Duplicatas descontadas", "**passivo**"),
                ("ICMS a recolher", "**passivo**"),
                ("Depreciação acumulada", "redutora do **ativo**"),
                ("Despesa com depreciação", "**resultado**"),
            ]),
            ("Teorias das contas", [
                ("Teoria", "Divide em"),
                ("**Patrimonialista** (a usada hoje)", "patrimoniais (ativo, passivo, PL) e de resultado (receitas, despesas)"),
                ("**Personalista**", "proprietário (PL, receitas, despesas), consignatários (bens) e correspondentes (direitos, obrigações)"),
                ("**Materialista**", "integrais (ativo, passivo) e diferenciais (PL, receitas, despesas)"),
            ]),
        ],
        "decore": [
            "**Devedoras:** ativo e despesa (aplicações). **Credoras:** passivo, PL e receita (origens).",
            "**Sintética** agrupa e não recebe lançamento. **Analítica** recebe o lançamento e fica no último nível.",
            "**Plano de contas** = elenco + função + funcionamento + manual. O **elenco** é só a lista.",
            "Cada empresa monta o seu plano, com no mínimo **4 níveis**, e pode incluir ou tirar contas.",
            "No fim do exercício, receitas e despesas são **zeradas**. As contas patrimoniais continuam.",
        ],
        "cuidado": [
            "“Devedora” não quer dizer dívida: é onde o recurso foi **aplicado**.",
            "**Caixa** nunca tem saldo credor. **Banco** no negativo é dívida: vai para o passivo.",
            "Ações da **própria** empresa (em tesouraria) reduzem o PL. Ações de **outra** empresa são ativo.",
        ],
    },
    {
        "titulo": "Lançamentos, livros e correções", "curto": "Lançamentos e livros", "topico": ESCRITURACAO,
        "formulas": [
            ("Partidas dobradas", "⟦total dos débitos⟧ = ⟦total dos créditos⟧", "Não existe débito sem crédito."),
        ],
        "tabelas": [
            ("Fórmulas de lançamento", [
                ("Fórmula", "Contas a débito", "Contas a crédito"),
                ("**1ª**", "1", "1"),
                ("**2ª**", "1", "várias"),
                ("**3ª**", "várias", "1"),
                ("**4ª**", "várias", "várias"),
            ]),
            ("Qual correção usar", [
                ("O que está errado", "Correção"),
                ("o lançamento **inteiro**", "**estorno**"),
                ("só a **conta** (valor certo)", "**transferência**"),
                ("só o **valor** (contas certas)", "**complementação**"),
            ]),
            ("Livros", [
                ("Livro", "Organiza por", "Tipo"),
                ("**Diário**", "**data**, com todos os fatos", "principal e obrigatório"),
                ("**Razão**", "**conta**, com o saldo de cada uma", "principal"),
                ("**Caixa**", "entradas e saídas de dinheiro", "auxiliar"),
            ]),
            ("Formalidades do livro", [
                ("Extrínsecas (por fora)", "Intrínsecas (por dentro)"),
                ("folhas numeradas e encadernadas", "idioma e moeda nacionais"),
                ("termos de abertura e de encerramento", "ordem de data, sem rasura nem espaço em branco"),
                ("assinaturas e autenticação", "base em documentos"),
            ], "pares"),
        ],
        "lancamentos": [
            ("Estorno", [("D", "Caixa"), ("C", "Estoques")], "O inverso do que foi lançado por engano."),
            ("Transferência", [("D", "Conta certa"), ("C", "Conta errada")], "Quando o engano foi no débito. No crédito, inverta."),
            ("Complementação", [("D", "Bancos"), ("C", "Clientes")], "As mesmas contas, só com a diferença."),
        ],
        "decore": [
            "**Partes do lançamento:** data, conta debitada, conta creditada, histórico e valor.",
            "O **balancete** sai do **Razão**.",
            "Pela norma do CFC (ITG 2000), **Diário e Razão** são obrigatórios. O Código Civil só exige o **Diário**.",
            "O Código Civil dispensa da escrituração o **pequeno empresário** (MEI).",
        ],
        "cuidado": [
            "Na fórmula, conte as **contas**, não os valores. Caixa e Veículos contra Capital Social: **3ª** fórmula.",
            "Às vezes a Cebraspe junta a 2ª e a 3ª e fala em **só três fórmulas**. Siga o enunciado.",
            "Só a **conta** está errada: é transferência, não estorno.",
        ],
    },
    {
        "titulo": "Competência e caixa", "curto": "Competência e caixa", "topico": ESCRITURACAO,
        "formulas": [
            ("Parte que vai para o resultado", "total × [[meses já passados // meses do contrato]]", "O resto fica no **ativo** (paguei antes) ou no **passivo** (recebi antes)."),
        ],
        "tabelas": [
            ("Os dois regimes", [
                ("", "Competência", "Caixa"),
                ("Registra quando", "o fato **acontece**", "o dinheiro **entra ou sai**"),
                ("Onde se usa", "balanço, DRE e as demais", "só na **DFC**"),
            ]),
            ("Em que mês entra?", [
                ("Situação", "Competência", "Caixa"),
                ("salário de março, pago em abril", "**março**", "abril"),
                ("luz de março, paga em abril", "**março**", "abril"),
                ("curso pago em março, feito em maio", "**maio**", "março"),
                ("venda entregue em março, recebida em junho", "**março**", "junho"),
                ("sinal recebido em março, entrega em maio", "**maio**", "março"),
            ]),
        ],
        "lancamentos": [
            ("Paguei antes de usar", [("D", "Aluguel a apropriar (ativo)"), ("C", "Bancos")], "**Despesa antecipada:** vira despesa mês a mês."),
            ("Usei e ainda não paguei", [("D", "Despesa com salários"), ("C", "Salários a pagar (passivo)")], "A despesa já é deste mês."),
            ("Recebi antes de entregar", [("D", "Bancos"), ("C", "Receita a apropriar (passivo)")], "**Receita antecipada:** a empresa deve o serviço."),
            ("Entreguei e ainda não recebi", [("D", "Clientes (ativo)"), ("C", "Receita de serviços")], "A receita já é deste mês."),
        ],
        "decore": [
            "“**A apropriar**”, “**a transcorrer**”, “**a vencer**” e “**antecipada**”: ainda **não** é resultado.",
            "A receita nasce quando o cliente passa a ter o **controle** do bem ou recebe o serviço, mesmo sem pagar.",
            "Competência é **obrigatória** nas demonstrações. A exceção é a **DFC**.",
        ],
        "cuidado": [
            "Pagar dívida antiga **não** é despesa: ela foi lançada quando a dívida nasceu.",
            "Pagou 12 meses adiantado em outubro: até dezembro, só **3** são despesa.",
            "De 1º de outubro a 31 de dezembro são **3** meses, não 2.",
        ],
    },
    {
        "titulo": "Juros, descontos e câmbio", "curto": "Juros, descontos e câmbio", "topico": CONTAS,
        "formulas": [
            ("Variação cambial", "valor na moeda × ⟦(cotação nova − antiga)⟧", "**Dívida** que sobe: despesa. **Direito** que sobe: receita."),
        ],
        "tabelas": [
            ("“Ativo” e “passivo” no nome da conta", [
                ("Conta", "A empresa", "É"),
                ("**Juros ativos**", "recebe", "receita"),
                ("**Juros passivos**", "paga", "despesa"),
                ("**Aluguel ativo**", "aluga para alguém", "receita"),
                ("**Aluguel passivo**", "é a inquilina", "despesa"),
                ("**Desconto obtido**", "paga menos", "receita"),
                ("**Desconto concedido**", "recebe menos", "despesa"),
            ]),
            ("Desconto comercial ou financeiro?", [
                ("", "Comercial", "Financeiro"),
                ("Quando", "na própria venda, sem condição", "por pagar antes do prazo"),
                ("Outro nome", "incondicional", "condicional"),
                ("Para quem vende", "diminui a **receita bruta**", "é **despesa** financeira"),
            ]),
        ],
        "lancamentos": [
            ("Pagar dívida com juros", [("D", "Fornecedores"), ("D", "Juros passivos"), ("C", "Bancos")], "Só os juros são despesa."),
            ("Receber com juros", [("D", "Bancos"), ("C", "Clientes"), ("C", "Juros ativos")], "Só os juros são receita."),
            ("Pagar com desconto", [("D", "Fornecedores"), ("C", "Bancos"), ("C", "Descontos obtidos")], "A dívida sai **inteira**."),
            ("Receber com desconto", [("D", "Bancos"), ("D", "Descontos concedidos"), ("C", "Clientes")], "O direito sai **inteiro**."),
            ("Empréstimo com juros embutidos", [("D", "Bancos"), ("D", "Juros a transcorrer"), ("C", "Empréstimos a pagar")], "Juros a transcorrer **reduzem o passivo** e viram despesa com o tempo."),
            ("Duplicata descontada no banco", [("D", "Bancos"), ("D", "Encargos a transcorrer"), ("C", "Duplicatas descontadas")], "Funciona como empréstimo: a duplicata continua no ativo."),
            ("Dívida em dólar que subiu", [("D", "Variação cambial passiva"), ("C", "Fornecedores do exterior")], "Despesa, mesmo sem pagar nada."),
        ],
        "decore": [
            "**Juros** viram despesa com o **tempo**. **Tarifa** do banco é despesa no dia.",
            "A variação cambial entra no resultado quando a **cotação muda**, não quando se paga.",
            "**Variação monetária** (índice como o IPCA): a lógica é a mesma da cambial.",
        ],
        "cuidado": [
            "“Juros **a transcorrer**” ainda não é despesa.",
            "Se o cliente não pagar a duplicata descontada, o banco cobra **da empresa**. Por isso ela é passivo.",
            "Se o enunciado disser que a diferença do desconto de duplicatas **é despesa**, o PL cai nesse valor.",
        ],
    },
    {
        "titulo": "Compras, vendas e tributos", "curto": "Compras, vendas e tributos", "topico": CONTAS,
        "formulas": [
            ("Custo da compra", "preço − ICMS recuperável ⟦+ frete + seguro⟧", "Some também o tributo que **não** se recupera."),
            ("CMV", "⟦estoque inicial⟧ + compras ⟦− estoque final⟧", "Custo da mercadoria **vendida**."),
            ("ICMS a pagar no mês", "⟦ICMS das vendas⟧ ⟦− ICMS das compras⟧", "Deu negativo: sobra crédito (ativo)."),
            ("Valor realizável líquido (VRL)", "preço de venda − gastos ⟦para terminar e vender⟧", "O estoque fica pelo **menor**: custo ou VRL."),
        ],
        "tabelas": [
            ("Na compra, o tributo entra no custo?", [
                ("Tributo", "Na nota", "Entra no custo?"),
                ("**ICMS**", "dentro do preço", "não: recupera"),
                ("**IPI** no comércio", "somado ao preço", "**sim**"),
                ("**IPI** na indústria", "somado ao preço", "não: recupera"),
                ("**PIS e COFINS** não cumulativos", "dentro do preço", "não: recupera"),
            ]),
            ("Frete", [
                ("Frete", "Vai para"),
                ("na **compra**", "o custo do estoque"),
                ("na **venda**", "despesa com vendas"),
            ]),
        ],
        "lancamentos": [
            ("Compra com ICMS", [("D", "Estoques"), ("D", "ICMS a recuperar"), ("C", "Fornecedores")], "O estoque entra **sem** o ICMS."),
            ("Venda, 1º: a receita", [("D", "Clientes ou Caixa"), ("C", "Receita de vendas")], "Pelo preço cheio, com o ICMS dentro."),
            ("Venda, 2º: o estoque", [("D", "CMV"), ("C", "Estoques")], "Pelo **custo**, não pelo preço de venda."),
            ("Venda, 3º: os tributos", [("D", "ICMS sobre vendas"), ("C", "ICMS a recolher")], "Diminui a receita bruta."),
        ],
        "decore": [
            "Toda venda, nesta ordem: **R**eceita, **E**stoque, **I**mpostos (**REI**).",
            "**A recuperar** = ativo (veio da compra). **A recolher** = passivo (veio da venda).",
            "Desconto comercial, abatimento e devolução na **compra** diminuem o custo.",
        ],
        "cuidado": [
            "O ICMS já está **dentro** do preço: não some de novo.",
            "Vendeu só **uma parte** do estoque: só essa parte vai para o CMV.",
            "Mercadoria comprada não é despesa. Só vira custo quando é **vendida**.",
        ],
    },
    {
        "titulo": "Folha, provisões e perdas estimadas", "curto": "Folha e provisões", "topico": CONTAS,
        "formulas": [
            ("Salário líquido a pagar", "bruto − INSS − IR − adiantamentos", "E os outros descontos do empregado."),
            ("Despesa do mês com a folha", "bruto + INSS patronal + FGTS", "O que se desconta do empregado já está no bruto."),
            ("Férias por mês", "[[salário + 1/3 do salário // 12]]", ""),
            ("13º por mês", "[[salário // 12]]", ""),
            ("Ajuste da perda estimada", "perda esperada ⟦− estimativa que já existe⟧", "Lance só o que falta."),
        ],
        "tabelas": [
            ("De quem sai?", [
                ("Valor", "Sai do bolso", "Despesa nova?"),
                ("INSS do empregado, IR, sindicato", "do **empregado**: a empresa só repassa", "não"),
                ("INSS patronal (20%) e FGTS (8%)", "da **empresa**", "**sim**"),
            ]),
            ("Provisão ou só nota? (CPC 25)", [
                ("Chance de perder", "O que fazer"),
                ("**Provável**", "**provisão** no passivo"),
                ("**Possível**", "só **nota explicativa** (passivo contingente)"),
                ("**Remota**", "nada"),
            ]),
        ],
        "lancamentos": [
            ("Folha do mês", [("D", "Despesa com salários"), ("C", "Salários a pagar")], "Pelo valor **bruto**."),
            ("Descontos do empregado", [("D", "Salários a pagar"), ("C", "INSS a recolher"), ("C", "IR a recolher")], "A dívida só muda de dono."),
            ("Encargos da empresa", [("D", "Despesa com INSS e FGTS"), ("C", "INSS a recolher"), ("C", "FGTS a recolher")], "Despesa além do salário."),
            ("Provisão", [("D", "Despesa com provisão"), ("C", "Provisão (passivo)")], "Perda provável e com valor estimado."),
            ("Perda estimada com clientes", [("D", "Despesa com perdas estimadas"), ("C", "Perdas estimadas (redutora do ativo)")], "É a antiga provisão para devedores duvidosos."),
            ("Cliente que não pagou", [("D", "Perdas estimadas"), ("C", "Clientes")], "Usa a estimativa: não há despesa nova."),
        ],
        "decore": [
            "**Provisão** = passivo de **prazo ou valor incertos**.",
            "Exige os três: obrigação **presente**, saída **provável** e valor estimado com **confiança**. Sem valor confiável, só nota.",
            "**Férias e 13º** entram um pouco a cada mês, com os encargos.",
            "Provisão que deixou de ser necessária é **revertida**: volta como receita.",
        ],
        "cuidado": [
            "O **adiantamento** já pago não diminui a despesa: ela é o salário **bruto**.",
            "“Quanto a folha aumentou o passivo?” Líquido + descontos a recolher. O adiantamento já pago fica fora.",
            "Prejuízo **futuro** esperado não gera provisão.",
        ],
    },
    {
        "titulo": "Depreciação e venda de bens", "curto": "Depreciação e venda de bens", "topico": CONTAS,
        "formulas": [
            ("Custo do bem", "preço + frete + instalação", "Tudo o que o deixa **pronto para uso**, sem o tributo recuperável."),
            ("Depreciação por ano", "[[custo − valor residual // vida útil]]", "Por mês: divida por 12."),
            ("Depreciação acumulada", "depreciação do mês × meses", "Conte os meses desde que ficou pronto para uso."),
            ("Valor contábil", "custo ⟦− depreciação acumulada⟧", "Quanto o bem vale no balanço."),
            ("Ganho ou perda na venda", "preço de venda ⟦− valor contábil⟧", "Positivo: ganho. Negativo: perda."),
        ],
        "tabelas": [
            ("Um nome para cada tipo de bem", [
                ("Nome", "Vale para"),
                ("**Depreciação**", "bens físicos: máquinas, veículos, prédios"),
                ("**Amortização**", "intangíveis: software, patente"),
                ("**Exaustão**", "recursos naturais: mina, floresta"),
            ]),
            ("Vida útil mais usada", [
                ("Bem", "Anos", "Por ano"),
                ("Veículos e computadores", "5", "20%"),
                ("Máquinas e móveis", "10", "10%"),
                ("Prédios", "25", "4%"),
            ]),
        ],
        "lancamentos": [
            ("Depreciação do mês", [("D", "Despesa com depreciação"), ("C", "Depreciação acumulada")], "Despesa sem saída de dinheiro."),
            ("Venda com ganho", [("D", "Bancos"), ("D", "Depreciação acumulada"), ("C", "Máquinas"), ("C", "Ganho na venda")], "O bem sai pelo **custo**, e a depreciação sai junto."),
            ("Venda com perda", [("D", "Bancos"), ("D", "Depreciação acumulada"), ("D", "Perda na venda"), ("C", "Máquinas")], "A perda completa o débito."),
        ],
        "decore": [
            "Começa quando o bem está **disponível para uso**, mesmo parado.",
            "**Valor depreciável** = custo − valor residual. Residual menor, depreciação maior.",
            "**Terreno** não deprecia.",
            "**Soma dos dígitos**, em 5 anos: 5/15, 4/15, 3/15, 2/15 e 1/15 do valor depreciável.",
        ],
        "cuidado": [
            "**Despesa com** depreciação é resultado. Depreciação **acumulada** é redutora do ativo.",
            "Pronto em 1º de abril: até dezembro são **9** meses.",
            "O ganho se mede pelo **valor contábil**, não pelo custo.",
            "Intangível de vida útil **indefinida** não amortiza: o valor é testado todo ano.",
        ],
    },
    {
        "titulo": "Balancete de verificação", "curto": "Balancete", "topico": BALANCETE,
        "formulas": [
            ("Igualdade do balancete", "saldos devedores = ⟦saldos credores⟧", "Ativo e despesa de um lado; passivo, PL e receita do outro."),
            ("Saldo final, conta devedora", "inicial + débitos − créditos", ""),
            ("Saldo final, conta credora", "inicial + créditos − débitos", ""),
            ("Resultado pelo balancete", "receitas − custos − despesas", "No encerramento, vai para o PL."),
        ],
        "tabelas": [
            ("O balancete acusa o erro?", [
                ("Erro", "Acusa?"),
                ("débito de 500 e crédito de 50", "**sim**"),
                ("só um lado lançado", "**sim**"),
                ("conta errada, valor certo", "não"),
                ("lançamento esquecido", "não"),
                ("lançamento em dobro", "não"),
                ("débito e crédito trocados entre si", "não"),
            ]),
            ("Modelos", [
                ("Colunas", "O que traz"),
                ("**2**", "saldo devedor e saldo credor"),
                ("**4**", "saldo inicial, débitos, créditos e saldo final"),
                ("**6**", "como o de 4, com os saldos divididos em devedor e credor"),
                ("**8**", "o de 6 e mais o **saldo do movimento**"),
            ]),
            ("Aberto ou fechado?", [
                ("", "Aberto", "Fechado"),
                ("Quando", "antes de apurar o resultado", "depois de apurar"),
                ("Contas", "patrimoniais **e** de resultado", "só patrimoniais"),
            ]),
        ],
        "decore": [
            "Sai do **Razão** e confere a soma dos dois lados.",
            "**Não é** demonstração contábil, e a lei não obriga a empresa privada a fazer.",
            "Uso **interno**, a **qualquer tempo**, e base para as demonstrações.",
        ],
        "cuidado": [
            "Fechar **não prova** que está certo: só acusa quando débito e crédito são **diferentes**.",
            "Ache as redutoras antes de somar: **depreciação acumulada** é credora; **ações em tesouraria** e **prejuízos acumulados** são devedoras.",
            "“Movimento do período, seguido dos saldos”: a Cebraspe respondeu **só no de 8 colunas** (PC PB 2022).",
        ],
    },
    {
        "titulo": "Balanço patrimonial", "curto": "Balanço patrimonial", "topico": BALANCO_DRE,
        "formulas": [
            ("Ativo total", "circulante + não circulante", "Tem de dar igual a Passivo + PL."),
            ("Dívida parcelada: parte no circulante", "valor da parcela × 12", "Só as que vencem em até 12 meses. O resto é não circulante."),
            ("Equivalência patrimonial", "⟦% da participação⟧ × ⟦lucro da investida⟧", "O investimento sobe, e o valor é **receita** na DRE."),
        ],
        "tabelas": [
            ("Ativo", [
                ("Grupo", "O que entra"),
                ("**Circulante**", "caixa, clientes, estoques, despesas antecipadas (até 12 meses)"),
                ("**Realizável a longo prazo**", "direitos para depois de 12 meses"),
                ("**Investimentos**", "participação em coligada, imóvel para alugar, obra de arte"),
                ("**Imobilizado**", "bens físicos **em uso**: máquinas, veículos, prédios"),
                ("**Intangível**", "marca, patente, software"),
            ]),
            ("Passivo e PL", [
                ("Grupo", "O que entra"),
                ("**Passivo circulante**", "fornecedores, salários, tributos e parcelas até 12 meses"),
                ("**Passivo não circulante**", "dívidas para depois de 12 meses"),
                ("**PL**", "capital social, reservas de capital, ajustes de avaliação patrimonial, reservas de lucros, (−) ações em tesouraria e (−) prejuízos acumulados"),
            ]),
            ("Reserva de capital ou de lucros?", [
                ("De capital", "De lucros"),
                ("vem de fora e **não passa** pela DRE", "é **lucro** guardado"),
                ("ágio na emissão de ações, venda de partes beneficiárias e de bônus de subscrição", "legal, estatutária, para contingências, retenção de lucros"),
            ], "pares"),
        ],
        "decore": [
            "**Foto** de uma data: só contas patrimoniais.",
            "**Não circulante** = realizável a longo prazo, investimentos, imobilizado e intangível.",
            "Ativo em ordem **decrescente de liquidez**.",
            "Ciclo operacional maior que 12 meses: vale o **ciclo**.",
        ],
        "cuidado": [
            "Empréstimo a **sócio, diretor ou coligada** vai para o longo prazo, mesmo que vença logo (se não for negócio usual).",
            "Carro à venda na concessionária é **estoque**. Carro em uso na empresa é **imobilizado**.",
            "“Permanente” e “diferido” **não existem mais** como grupos do ativo.",
            "Na S.A., o balanço **não fecha com lucros acumulados**: só com prejuízos.",
            "Marca criada pela própria empresa e gasto com **pesquisa** não viram ativo.",
            "**Tributo diferido** nunca vai para o circulante.",
        ],
    },
    {
        "titulo": "Demonstração do resultado (DRE)", "curto": "DRE", "topico": BALANCO_DRE,
        "formulas": [
            ("Receita líquida", "receita bruta − deduções", "**Deduções:** devoluções, abatimentos, descontos comerciais e tributos sobre vendas."),
            ("Lucro bruto", "receita líquida − CMV", ""),
            ("Lucro antes do IR", "lucro bruto − despesas ⟦+ outras receitas⟧", "Inclui as receitas e despesas financeiras."),
            ("Lucro líquido", "lucro antes do IR ⟦− IR e CSLL⟧ ⟦− participações⟧", ""),
        ],
        "tabelas": [
            ("A DRE, linha por linha", [
                ("", "Linha"),
                ("", "receita bruta"),
                ("−", "devoluções, abatimentos, descontos comerciais e tributos sobre vendas"),
                ("=", "**receita líquida**"),
                ("−", "CMV"),
                ("=", "**lucro bruto**"),
                ("−", "despesas com vendas e administrativas"),
                ("±", "outras receitas e despesas: equivalência patrimonial, venda de imobilizado"),
                ("±", "receitas e despesas financeiras"),
                ("=", "**lucro antes do IR**"),
                ("−", "IR e CSLL"),
                ("−", "participações no lucro"),
                ("=", "**lucro líquido**"),
            ]),
            ("Passa pela DRE?", [
                ("Item", "Passa?"),
                ("Custo do que foi **vendido**", "**sim**"),
                ("Equivalência patrimonial", "**sim**"),
                ("Participação dos empregados no lucro", "**sim**, antes do lucro líquido"),
                ("Reversão de provisão", "**sim**, como receita"),
                ("Custo do que ainda está no estoque", "não: é ativo"),
                ("Dividendos", "não: é destino do lucro"),
                ("Recompra das próprias ações", "não: reduz o PL"),
                ("Aporte dos sócios", "não: vai para o capital"),
                ("Ajuste de avaliação patrimonial", "não: vai direto ao PL"),
            ]),
            ("Custo ou despesa?", [
                ("Custo", "Despesa"),
                ("para **produzir** ou comprar o que se vende", "para **vender** e **administrar**"),
                ("matéria-prima, mão de obra da fábrica", "comissão, propaganda, aluguel do escritório"),
            ], "pares"),
        ],
        "decore": [
            "**Filme** do período: receitas, custos e despesas, pela competência.",
            "**Participações, nesta ordem:** debêntures, empregados, administradores e partes beneficiárias.",
            "Perda estimada com clientes é **despesa com vendas**.",
            "Operação **descontinuada** aparece em linha separada.",
        ],
        "cuidado": [
            "Desconto **comercial** é dedução da receita. Desconto **financeiro** é despesa financeira.",
            "Compras não são CMV: ajuste pelo estoque inicial e pelo final.",
            "É proibido chamar item da DRE de **“extraordinário”** (CPC 26).",
            "**Pró-labore** é despesa administrativa, não participação.",
        ],
    },
    {
        "titulo": "Normas: CPC 00 e Lei 6.404", "curto": "CPC 00 e Lei 6.404", "topico": NORMAS,
        "formulas": [
            ("Reserva legal", "lucro líquido × 5%", "Até a reserva chegar a **20% do capital social**."),
        ],
        "tabelas": [
            ("Os elementos (CPC 00)", [
                ("Elemento", "Definição"),
                ("**Ativo**", "recurso econômico **presente**, **controlado** pela entidade, vindo de eventos passados"),
                ("**Passivo**", "obrigação **presente** de transferir recurso econômico, vinda de eventos passados"),
                ("**PL**", "o que **sobra** dos ativos depois dos passivos"),
                ("**Receita**", "ativo sobe ou passivo desce, e o PL aumenta (aporte dos sócios não conta)"),
                ("**Despesa**", "ativo desce ou passivo sobe, e o PL diminui (distribuição aos sócios não conta)"),
            ]),
            ("Características da informação útil", [
                ("Fundamentais", "De melhoria"),
                ("**relevância**: faz diferença na decisão", "comparabilidade e verificabilidade"),
                ("**representação fidedigna**: completa, neutra e livre de erros", "tempestividade e compreensibilidade"),
            ], "pares"),
            ("O que cada demonstração mostra", [
                ("Demonstração", "Mostra"),
                ("**Balanço**", "a situação numa data"),
                ("**DRE**", "o lucro ou prejuízo do período"),
                ("**DLPA**", "o que mudou nos lucros ou prejuízos acumulados"),
                ("**DMPL**", "o que mudou em **todo** o PL"),
                ("**DFC**", "o dinheiro que entrou e saiu"),
                ("**DVA**", "a riqueza criada e para quem foi"),
            ]),
            ("Bases de mensuração", [
                ("Base", "Quanto"),
                ("**Custo histórico**", "foi pago na compra"),
                ("**Valor justo**", "se receberia vendendo hoje no mercado"),
                ("**Valor em uso**", "o ativo ainda vai gerar, a valor presente"),
                ("**Custo corrente**", "custaria comprar um igual hoje"),
            ]),
        ],
        "decore": [
            "Fundamentais = **RE-RE**: **RE**levância e **RE**presentação fidedigna.",
            "**Materialidade**, valor **preditivo** e valor **confirmatório** fazem parte da relevância.",
            "**Usuários principais** (CPC 00): investidores, credores por empréstimos e outros credores.",
            "A Lei 6.404 exige balanço, DLPA, DRE e DFC. A **DVA**, só da companhia **aberta**.",
            "Companhia fechada com PL menor que **R$ 2 milhões** não precisa da DFC.",
        ],
        "cuidado": [
            "Ativo exige **controle**, não propriedade: bem arrendado pode ser ativo.",
            "“Livre de erros” **não** é exato: uma estimativa pode ser fidedigna.",
            "Nem tudo o que cabe na definição é **reconhecido** no balanço.",
            "**Goodwill** (ágio por rentabilidade futura) não amortiza: é testado todo ano.",
        ],
    },
]

# exemplo resolvido que abre no (!) do cartão: (página, nome) → dados, passos (texto, ou (texto, tabela), ou (texto, lançamento com valores)),
# resposta e, se ajudar, como ler o resultado
COMPRA = "Mercadorias para revenda por **80.000**, com **14.400** de ICMS dentro do preço."
VENDA = "Venda a prazo por **150.000**, com **27.000** de ICMS no preço. A mercadoria custou **68.000**."
MAQUINA = "Máquina de **100.000**, valor residual de **10.000** e vida útil de **10 anos**."
LOJA = "Receita bruta de **200.000**, devoluções de **5.000**, descontos comerciais de **3.000** e ICMS sobre vendas de **32.000**."
EXEMPLOS = {
    (2, "Equação fundamental"): {
        "dados": "Uma loja tem caixa de **10.000**, estoques de **30.000** e um veículo de **40.000**. Deve **50.000** a fornecedores.",
        "passos": ["Ativo: 10.000 + 30.000 + 40.000 = **80.000**", "Passivo: **50.000**", "O PL é o que falta para igualar: 80.000 − 50.000 = **30.000**"],
        "resposta": "80.000 = 50.000 + 30.000",
        "leia": "Toda operação mantém essa igualdade.",
    },
    (2, "Situação líquida (PL)"): {
        "dados": "Caixa **10.000**, clientes **25.000**, máquina **50.000**, depreciação acumulada **5.000**, fornecedores **30.000** e empréstimo de longo prazo **60.000**.",
        "passos": ["Bens e direitos: 10.000 + 25.000 + 50.000 − 5.000 = **80.000**", "Obrigações: 30.000 + 60.000 = **90.000**", "80.000 − 90.000 = **−10.000**"],
        "resposta": "PL = −10.000: passivo a descoberto",
        "leia": "A depreciação diminuiu o ativo, e o empréstimo de longo prazo entrou como obrigação.",
    },
    (2, "Passivo a partir do PL"): {
        "dados": "O ativo é de **500.000**, e o PL é **negativo** em **20.000**.",
        "passos": ["Ativo − PL: 500.000 − (−20.000)", "Menos com menos dá mais: 500.000 + 20.000 = **520.000**"],
        "resposta": "Passivo = 520.000",
        "leia": "A dívida passa do ativo em 20.000: é o passivo a descoberto.",
    },
    (3, "Permutativo"): {
        "dados": "Compra de mercadorias à vista, por **5.000**.",
        "passos": [("Lançamento:", [("D", "Estoques", "5.000"), ("C", "Caixa", "5.000")]), "Trocou dinheiro por mercadoria de mesmo valor.", "O PL mudou? **Não.**"],
        "resposta": "Fato permutativo",
        "leia": "A prazo também seria: ativo e passivo subiriam juntos.",
    },
    (3, "Modificativo diminutivo"): {
        "dados": "Chegou a conta de luz do mês, de **800**, para pagar no mês seguinte.",
        "passos": [("Lançamento:", [("D", "Despesa com energia", "800"), ("C", "Contas a pagar", "800")]), "O passivo subiu, e nada entrou no ativo.", "O PL mudou? **Sim**, caiu 800."],
        "resposta": "Fato modificativo diminutivo",
        "leia": "O pagamento, no mês seguinte, é permutativo: a despesa já foi lançada.",
    },
    (3, "Modificativo aumentativo"): {
        "dados": "Serviço prestado por **3.000**, para receber em 30 dias.",
        "passos": [("Lançamento:", [("D", "Clientes", "3.000"), ("C", "Receita de serviços", "3.000")]), "O ativo subiu, sem nenhuma saída.", "O PL mudou? **Sim**, subiu 3.000."],
        "resposta": "Fato modificativo aumentativo",
        "leia": "Quando o cliente pagar, é só troca (Caixa por Clientes): permutativo.",
    },
    (3, "Misto diminutivo"): {
        "dados": "Dívida de **10.000** com fornecedor, paga com **500** de juros.",
        "passos": [
            ("Lançamento:", [("D", "Fornecedores", "10.000"), ("D", "Juros passivos", "500"), ("C", "Bancos", "10.500")]),
            "Troca: 10.000 do banco pela dívida de 10.000.",
            "Perda: os 500 de juros. O PL caiu 500.",
        ],
        "resposta": "Fato misto diminutivo",
        "leia": "Três contas, uma delas de resultado: é a marca do fato misto.",
    },
    (3, "Misto aumentativo"): {
        "dados": "Terreno registrado por **40.000** e vendido à vista por **50.000**.",
        "passos": [
            ("Lançamento:", [("D", "Bancos", "50.000"), ("C", "Terrenos", "40.000"), ("C", "Ganho na venda", "10.000")]),
            "Troca: o terreno de 40.000 por dinheiro.",
            "Ganho: 50.000 − 40.000 = **10.000**. O PL subiu 10.000.",
        ],
        "resposta": "Fato misto aumentativo",
        "leia": "Vendido por exatos 40.000, seria permutativo.",
    },
    (4, "Saldo da conta"): {
        "dados": "A conta Caixa recebeu **12.000** e **3.000** e pagou **9.000**.",
        "passos": ["Débitos (entradas): 12.000 + 3.000 = **15.000**", "Créditos (saídas): **9.000**", "15.000 − 9.000 = **6.000**"],
        "resposta": "Saldo devedor de 6.000",
        "leia": "Numa conta do passivo, o normal é sobrar crédito: saldo credor.",
    },
    (5, "Partidas dobradas"): {
        "dados": "Veículo de **60.000**: **20.000** à vista e **40.000** financiados.",
        "passos": [
            ("Lançamento:", [("D", "Veículos", "60.000"), ("C", "Bancos", "20.000"), ("C", "Financiamentos a pagar", "40.000")]),
            "Confira a soma: 20.000 + 40.000 = **60.000**",
            "Conte as contas: **1** a débito e **2** a crédito.",
        ],
        "resposta": "Os dois lados fecham: 2ª fórmula",
    },
    (5, "Estorno"): {
        "dados": "Uma compra de **2.000** à vista foi lançada, mas nunca aconteceu.",
        "passos": [
            ("Lançamento errado:", [("D", "Estoques", "2.000"), ("C", "Caixa", "2.000")]),
            ("Estorno, ao contrário:", [("D", "Caixa", "2.000"), ("C", "Estoques", "2.000")]),
        ],
        "resposta": "As duas contas voltam ao que eram",
    },
    (5, "Transferência"): {
        "dados": "A compra de um computador de **4.000** foi lançada em **Veículos**.",
        "passos": [
            ("Lançamento errado:", [("D", "Veículos", "4.000"), ("C", "Bancos", "4.000")]),
            ("Transferência:", [("D", "Computadores", "4.000"), ("C", "Veículos", "4.000")]),
        ],
        "resposta": "O valor sai de Veículos e vai para Computadores",
        "leia": "Bancos estava certo: não se mexe nele.",
    },
    (5, "Complementação"): {
        "dados": "Um cliente pagou **10.000**, mas foram lançados só **8.000**.",
        "passos": ["Diferença: 10.000 − 8.000 = **2.000**", ("Lance só o que falta:", [("D", "Bancos", "2.000"), ("C", "Clientes", "2.000")])],
        "resposta": "8.000 + 2.000 = 10.000",
        "leia": "Se tivesse sido lançado a maior, a diferença entraria ao contrário, para reduzir.",
    },
    (6, "Parte que vai para o resultado"): {
        "dados": "Em **1º de outubro**, a empresa pagou **18.000** por um seguro de **12 meses**. Quanto é despesa até 31 de dezembro?",
        "passos": ["Por mês: ⟦[[18.000 // 12]] = **1.500**⟧", "Meses já passados: outubro, novembro e dezembro = **3**", "1.500 × 3 = **4.500**"],
        "resposta": "Despesa do ano = 4.500",
        "leia": "Os outros 13.500 ficam no ativo, como despesa antecipada.",
    },
    (6, "Paguei antes de usar"): {
        "dados": "Aluguel de **6 meses** pago adiantado: **12.000**.",
        "passos": [
            ("No pagamento:", [("D", "Aluguel a apropriar", "12.000"), ("C", "Bancos", "12.000")]),
            ("A cada mês (12.000 ÷ 6 = 2.000):", [("D", "Despesa com aluguel", "2.000"), ("C", "Aluguel a apropriar", "2.000")]),
        ],
        "resposta": "Despesa de 2.000 por mês",
        "leia": "No dia do pagamento houve só troca: o PL não mudou.",
    },
    (6, "Usei e ainda não paguei"): {
        "dados": "Salários de março, de **30.000**, pagos em 5 de abril.",
        "passos": [
            ("Em 31 de março:", [("D", "Despesa com salários", "30.000"), ("C", "Salários a pagar", "30.000")]),
            ("Em 5 de abril:", [("D", "Salários a pagar", "30.000"), ("C", "Bancos", "30.000")]),
        ],
        "resposta": "A despesa é de março",
        "leia": "Em abril, a empresa só paga a dívida.",
    },
    (6, "Recebi antes de entregar"): {
        "dados": "Em 1º de outubro, a empresa recebeu adiantado **30.000** por **6 meses** de aluguel de uma sala.",
        "passos": [
            ("No recebimento:", [("D", "Bancos", "30.000"), ("C", "Aluguel a apropriar (passivo)", "30.000")]),
            ("A cada mês (30.000 ÷ 6 = 5.000):", [("D", "Aluguel a apropriar", "5.000"), ("C", "Receita de aluguel", "5.000")]),
            "Até dezembro: 5.000 × 3 = **15.000**",
        ],
        "resposta": "Receita do ano = 15.000",
        "leia": "Os outros 15.000 continuam no passivo.",
    },
    (6, "Entreguei e ainda não recebi"): {
        "dados": "Serviço de **5.000**, feito em março e recebido em maio.",
        "passos": [
            ("Em março:", [("D", "Clientes", "5.000"), ("C", "Receita de serviços", "5.000")]),
            ("Em maio:", [("D", "Bancos", "5.000"), ("C", "Clientes", "5.000")]),
        ],
        "resposta": "A receita é de março",
        "leia": "Pelo regime de caixa, seria de maio.",
    },
    (7, "Variação cambial"): {
        "dados": "Máquina comprada a prazo por **US$ 10 mil**, com o dólar a **R$ 5**. No balanço, nada foi pago, e o dólar está a **R$ 6**.",
        "passos": ["Diferença da cotação: 6 − 5 = **1**", "10.000 × 1 = **10.000**", "É **dívida**, e subiu: a empresa perdeu."],
        "resposta": "Despesa de R$ 10.000",
        "leia": "Se um cliente do exterior devesse US$ 10 mil à empresa, os mesmos 10.000 seriam receita.",
    },
    (7, "Pagar dívida com juros"): {
        "dados": "Dívida de **40.000**, paga com **1.200** de juros.",
        "passos": ["Sai do banco: 40.000 + 1.200 = **41.200**", ("Lançamento:", [("D", "Fornecedores", "40.000"), ("D", "Juros passivos", "1.200"), ("C", "Bancos", "41.200")])],
        "resposta": "O PL cai 1.200, só os juros",
    },
    (7, "Receber com juros"): {
        "dados": "Um cliente devia **8.000** e pagou com **200** de juros.",
        "passos": ["Entra no banco: 8.000 + 200 = **8.200**", ("Lançamento:", [("D", "Bancos", "8.200"), ("C", "Clientes", "8.000"), ("C", "Juros ativos", "200")])],
        "resposta": "O PL sobe 200, só os juros",
    },
    (7, "Pagar com desconto"): {
        "dados": "Dívida de **20.000**, paga antes do prazo por **17.000**.",
        "passos": ["Desconto: 20.000 − 17.000 = **3.000**", ("Lançamento:", [("D", "Fornecedores", "20.000"), ("C", "Bancos", "17.000"), ("C", "Descontos obtidos", "3.000")])],
        "resposta": "Receita financeira de 3.000",
        "leia": "A dívida some inteira, mesmo pagando menos.",
    },
    (7, "Receber com desconto"): {
        "dados": "Um cliente devia **10.000** e, por pagar antes do prazo, pagou **9.000**.",
        "passos": ["Desconto: 10.000 − 9.000 = **1.000**", ("Lançamento:", [("D", "Bancos", "9.000"), ("D", "Descontos concedidos", "1.000"), ("C", "Clientes", "10.000")])],
        "resposta": "Despesa financeira de 1.000",
    },
    (7, "Empréstimo com juros embutidos"): {
        "dados": "A empresa recebe **100.000** hoje e vai pagar **112.000** daqui a **12 meses**.",
        "passos": [
            ("Na contratação:", [("D", "Bancos", "100.000"), ("D", "Juros a transcorrer", "12.000"), ("C", "Empréstimos a pagar", "112.000")]),
            "Dívida no balanço: 112.000 − 12.000 = **100.000**",
            ("A cada mês (12.000 ÷ 12 = 1.000):", [("D", "Despesa com juros", "1.000"), ("C", "Juros a transcorrer", "1.000")]),
        ],
        "resposta": "No primeiro dia, nenhuma despesa",
        "leia": "Dividir os juros por igual entre os meses é a simplificação usada nas provas.",
    },
    (7, "Duplicata descontada no banco"): {
        "dados": "Duplicata de **20.000**, que vence em **2 meses**, descontada por **19.400**.",
        "passos": [
            ("No dia:", [("D", "Bancos", "19.400"), ("D", "Encargos a transcorrer", "600"), ("C", "Duplicatas descontadas", "20.000")]),
            ("A cada mês (600 ÷ 2 = 300):", [("D", "Despesa financeira", "300"), ("C", "Encargos a transcorrer", "300")]),
            ("Quando o cliente paga ao banco:", [("D", "Duplicatas descontadas", "20.000"), ("C", "Clientes", "20.000")]),
        ],
        "resposta": "Custo da operação = 600",
        "leia": "Até o cliente pagar, a duplicata continua no ativo e a obrigação, no passivo.",
    },
    (7, "Dívida em dólar que subiu"): {
        "dados": "Dívida de **US$ 20 mil**. O dólar foi de **R$ 5,00** para **R$ 5,50**.",
        "passos": [
            "Antes: 20.000 × 5 = **100.000**",
            "Agora: 20.000 × 5,50 = **110.000**",
            ("Lance a diferença:", [("D", "Variação cambial passiva", "10.000"), ("C", "Fornecedores do exterior", "10.000")]),
        ],
        "resposta": "Despesa de 10.000",
        "leia": "Se o dólar caísse, a dívida diminuiria: seria receita.",
    },
    (8, "Custo da compra"): {
        "dados": COMPRA + " O frete foi de **2.400**.",
        "passos": ["Tire o ICMS: 80.000 − 14.400 = **65.600**", "Some o frete: 65.600 + 2.400 = **68.000**"],
        "resposta": "Custo do estoque = 68.000",
        "leia": "O ICMS não sumiu: virou um direito (ICMS a recuperar).",
    },
    (8, "CMV"): {
        "dados": "Estoque inicial de **30.000**, compras de **60.000** e estoque final de **25.000**.",
        "passos": ["O que havia para vender: 30.000 + 60.000 = **90.000**", "Tire o que sobrou: 90.000 − 25.000 = **65.000**"],
        "resposta": "CMV = 65.000",
        "leia": "As compras entram já sem o ICMS recuperável e com o frete.",
    },
    (8, "ICMS a pagar no mês"): {
        "dados": "ICMS das compras: **14.400**. ICMS das vendas: **27.000**.",
        "passos": ["Vendas menos compras: 27.000 − 14.400 = **12.600**"],
        "resposta": "ICMS a recolher = 12.600",
        "leia": "Se o das compras fosse 30.000, sobrariam 3.000 de crédito para o mês seguinte.",
    },
    (8, "Valor realizável líquido (VRL)"): {
        "dados": "Um lote custou **50.000**. O preço de venda é **54.000**, com **3.000** para terminar e **4.000** para vender.",
        "passos": ["VRL: 54.000 − 3.000 − 4.000 = **47.000**", "Compare: 47.000 é menor que o custo, 50.000.", "Perda: 50.000 − 47.000 = **3.000**"],
        "resposta": "Estoque = 47.000, com perda de 3.000",
        "leia": "Se o VRL fosse maior que o custo, o estoque ficaria pelo custo.",
    },
    (8, "Compra com ICMS"): {
        "dados": COMPRA + " Tudo a prazo.",
        "passos": ["Sem o ICMS: 80.000 − 14.400 = **65.600**", ("Lançamento:", [("D", "Estoques", "65.600"), ("D", "ICMS a recuperar", "14.400"), ("C", "Fornecedores", "80.000")])],
        "resposta": "Estoque de 65.600 e dívida de 80.000",
        "leia": "É 3ª fórmula: duas contas a débito e uma a crédito.",
    },
    (8, "Venda, 1º: a receita"): {
        "dados": VENDA,
        "passos": [("Lance o preço cheio:", [("D", "Clientes", "150.000"), ("C", "Receita de vendas", "150.000")])],
        "resposta": "Receita bruta = 150.000",
        "leia": "O ICMS só sai no terceiro lançamento.",
    },
    (8, "Venda, 2º: o estoque"): {
        "dados": VENDA,
        "passos": [("Lance o custo:", [("D", "CMV", "68.000"), ("C", "Estoques", "68.000")])],
        "resposta": "CMV = 68.000",
        "leia": "Se só metade tivesse sido vendida, o CMV seria 34.000.",
    },
    (8, "Venda, 3º: os tributos"): {
        "dados": VENDA,
        "passos": [
            ("Lance o ICMS:", [("D", "ICMS sobre vendas", "27.000"), ("C", "ICMS a recolher", "27.000")]),
            "Receita líquida: 150.000 − 27.000 = **123.000**",
            "Lucro bruto: 123.000 − 68.000 = **55.000**",
        ],
        "resposta": "Lucro bruto da venda = 55.000",
    },
    (9, "Salário líquido a pagar"): {
        "dados": "Salário bruto de **4.000**, adiantamento já pago de **1.600**, INSS do empregado de **400** e IR de **100**.",
        "passos": ["Some os descontos: 1.600 + 400 + 100 = **2.100**", "4.000 − 2.100 = **1.900**"],
        "resposta": "Líquido a pagar = 1.900",
        "leia": "A folha aumentou o passivo em 1.900 + 400 + 100 = 2.400, ou 4.000 − 1.600.",
    },
    (9, "Despesa do mês com a folha"): {
        "dados": "Salário bruto de **4.000**, INSS patronal de **20%** e FGTS de **8%**. Do empregado foram descontados **500**.",
        "passos": ["INSS patronal: 4.000 × 0,20 = **800**", "FGTS: 4.000 × 0,08 = **320**", "4.000 + 800 + 320 = **5.120**"],
        "resposta": "Despesa = 5.120",
        "leia": "Os 500 descontados já estão dentro dos 4.000: não some nem tire.",
    },
    (9, "Férias por mês"): {
        "dados": "Salário de **3.600**.",
        "passos": ["Um terço: ⟦[[3.600 // 3]] = **1.200**⟧", "Salário mais um terço: 3.600 + 1.200 = **4.800**", "Divida por 12: ⟦[[4.800 // 12]] = **400**⟧"],
        "resposta": "400 por mês",
        "leia": "Com o FGTS (8%), são mais 32 por mês.",
    },
    (9, "13º por mês"): {
        "dados": "Salário de **3.600**.",
        "passos": ["Divida por 12: ⟦[[3.600 // 12]] = **300**⟧"],
        "resposta": "300 por mês",
        "leia": "Em junho, a empresa já deve 300 × 6 = 1.800.",
    },
    (9, "Ajuste da perda estimada"): {
        "dados": "Os clientes devem **200.000**, e a empresa espera perder **5%**. Já existe uma estimativa de **4.000**.",
        "passos": ["Perda esperada: 200.000 × 0,05 = **10.000**", "Falta lançar: 10.000 − 4.000 = **6.000**"],
        "resposta": "Nova despesa = 6.000",
        "leia": "Clientes no balanço: 200.000 − 10.000 = 190.000.",
    },
    (9, "Folha do mês"): {
        "dados": "Salários brutos do mês: **50.000**. Os empregados já tinham recebido **15.000** de adiantamento.",
        "passos": [
            ("Lance o bruto:", [("D", "Despesa com salários", "50.000"), ("C", "Salários a pagar", "50.000")]),
            ("Desconte o adiantamento:", [("D", "Salários a pagar", "15.000"), ("C", "Adiantamento a empregados", "15.000")]),
        ],
        "resposta": "Despesa = 50.000",
        "leia": "O adiantamento só diminui o que falta pagar: 50.000 − 15.000 = 35.000.",
    },
    (9, "Descontos do empregado"): {
        "dados": "De uma folha de **50.000**, foram descontados **5.000** de INSS e **2.000** de IR.",
        "passos": [
            ("Lançamento:", [("D", "Salários a pagar", "7.000"), ("C", "INSS a recolher", "5.000"), ("C", "IR a recolher", "2.000")]),
            "Sobra para os empregados: 50.000 − 7.000 = **43.000**",
        ],
        "resposta": "O passivo continua 50.000",
        "leia": "São 43.000 aos empregados e 7.000 ao governo. Fato permutativo, sem despesa nova.",
    },
    (9, "Encargos da empresa"): {
        "dados": "Folha de **50.000**, com INSS patronal de **20%** e FGTS de **8%**.",
        "passos": [
            "INSS patronal: 50.000 × 0,20 = **10.000**",
            "FGTS: 50.000 × 0,08 = **4.000**",
            ("Lançamento:", [("D", "Despesa com INSS e FGTS", "14.000"), ("C", "INSS a recolher", "10.000"), ("C", "FGTS a recolher", "4.000")]),
        ],
        "resposta": "Mais 14.000 de despesa",
        "leia": "Despesa total do mês: 50.000 + 14.000 = 64.000.",
    },
    (9, "Provisão"): {
        "dados": "Um ex-empregado processa a empresa. A perda é **provável**, e o valor foi estimado em **15.000**.",
        "passos": [
            "Obrigação presente, saída provável e valor estimado: tem os **três**.",
            ("Lançamento:", [("D", "Despesa com provisão", "15.000"), ("C", "Provisão trabalhista", "15.000")]),
        ],
        "resposta": "Provisão de 15.000 no passivo",
        "leia": "Se a perda fosse só **possível**, iria apenas para a nota explicativa.",
    },
    (9, "Perda estimada com clientes"): {
        "dados": "Os clientes devem **80.000**, e a empresa espera não receber **4.000**.",
        "passos": [
            ("Lançamento:", [("D", "Despesa com perdas estimadas", "4.000"), ("C", "Perdas estimadas", "4.000")]),
            "No balanço: 80.000 − 4.000 = **76.000**",
        ],
        "resposta": "Clientes, líquido = 76.000",
        "leia": "A conta Clientes continua com 80.000: a redutora aparece logo abaixo.",
    },
    (9, "Cliente que não pagou"): {
        "dados": "Clientes de **80.000** e perda estimada de **4.000**. Um cliente quebrou devendo **1.500**.",
        "passos": [
            ("Baixe o cliente contra a estimativa:", [("D", "Perdas estimadas", "1.500"), ("C", "Clientes", "1.500")]),
            "Clientes: 80.000 − 1.500 = **78.500**",
            "Estimativa: 4.000 − 1.500 = **2.500**",
            "Líquido: 78.500 − 2.500 = **76.000**",
        ],
        "resposta": "O líquido não muda: 76.000",
        "leia": "A despesa já tinha entrado quando a estimativa foi feita.",
    },
    (10, "Custo do bem"): {
        "dados": "Máquina de **90.000**, frete de **4.000**, instalação de **6.000** e treinamento da equipe de **3.000**.",
        "passos": ["Some o que a deixa pronta: 90.000 + 4.000 + 6.000 = **100.000**", "Treinamento é **despesa**: fica fora."],
        "resposta": "Custo da máquina = 100.000",
    },
    (10, "Depreciação por ano"): {
        "dados": MAQUINA,
        "passos": ["Valor depreciável: 100.000 − 10.000 = **90.000**", "Por ano: ⟦[[90.000 // 10]] = **9.000**⟧", "Por mês: ⟦[[9.000 // 12]] = **750**⟧"],
        "resposta": "9.000 por ano, ou 750 por mês",
    },
    (10, "Depreciação acumulada"): {
        "dados": "A máquina deprecia **750** por mês e ficou pronta para uso em **1º de abril**. Quanto acumulou até 31 de dezembro?",
        "passos": ["De abril a dezembro: **9** meses", "750 × 9 = **6.750**"],
        "resposta": "Depreciação acumulada = 6.750",
        "leia": "Usar o ano cheio (9.000) é o erro comum.",
    },
    (10, "Valor contábil"): {
        "dados": "Máquina de **100.000**, que deprecia **9.000** por ano, depois de **4 anos**.",
        "passos": ["Acumulada: 9.000 × 4 = **36.000**", "100.000 − 36.000 = **64.000**"],
        "resposta": "Valor contábil = 64.000",
        "leia": "Quando ele chega ao valor residual (10.000), a depreciação para.",
    },
    (10, "Ganho ou perda na venda"): {
        "dados": "Máquina com valor contábil de **64.000**, vendida por **70.000**.",
        "passos": ["70.000 − 64.000 = **6.000**"],
        "resposta": "Ganho de 6.000",
        "leia": "Comparar com o custo (100.000) mostraria uma perda que não existe.",
    },
    (10, "Depreciação do mês"): {
        "dados": "A máquina deprecia **750** por mês.",
        "passos": [("Lançamento:", [("D", "Despesa com depreciação", "750"), ("C", "Depreciação acumulada", "750")]), "A despesa diminui o lucro, e a acumulada diminui o ativo."],
        "resposta": "O PL cai 750, sem sair dinheiro",
    },
    (10, "Venda com ganho"): {
        "dados": "Máquina de **100.000**, com **36.000** de depreciação acumulada, vendida à vista por **70.000**.",
        "passos": [
            "Valor contábil: 100.000 − 36.000 = **64.000**",
            "Ganho: 70.000 − 64.000 = **6.000**",
            ("Lançamento:", [("D", "Bancos", "70.000"), ("D", "Depreciação acumulada", "36.000"), ("C", "Máquinas", "100.000"), ("C", "Ganho na venda", "6.000")]),
        ],
        "resposta": "Ganho de 6.000 na DRE",
    },
    (10, "Venda com perda"): {
        "dados": "A mesma máquina (**100.000**, com **36.000** de depreciação acumulada), vendida à vista por **60.000**.",
        "passos": [
            "Valor contábil: 100.000 − 36.000 = **64.000**",
            "Perda: 64.000 − 60.000 = **4.000**",
            ("Lançamento:", [("D", "Bancos", "60.000"), ("D", "Depreciação acumulada", "36.000"), ("D", "Perda na venda", "4.000"), ("C", "Máquinas", "100.000")]),
        ],
        "resposta": "Perda de 4.000 na DRE",
    },
    (11, "Igualdade do balancete"): {
        "dados": "Caixa **20.000**, estoques **30.000**, fornecedores **15.000**, capital **25.000**, receitas **40.000**, CMV **22.000** e despesas **8.000**.",
        "passos": ["Devedores (ativo, custo e despesa): 20.000 + 30.000 + 22.000 + 8.000 = **80.000**", "Credores (passivo, PL e receita): 15.000 + 25.000 + 40.000 = **80.000**"],
        "resposta": "Fechou: 80.000 dos dois lados",
    },
    (11, "Saldo final, conta devedora"): {
        "dados": "A conta Bancos começou o mês com **10.000**, recebeu **25.000** e pagou **18.000**.",
        "passos": ["Entradas são débitos; saídas são créditos.", "10.000 + 25.000 − 18.000 = **17.000**"],
        "resposta": "Saldo devedor de 17.000",
    },
    (11, "Saldo final, conta credora"): {
        "dados": "Fornecedores começou o mês com **12.000**. A empresa comprou **20.000** a prazo e pagou **14.000**.",
        "passos": ["Compra a prazo é crédito; pagamento é débito.", "12.000 + 20.000 − 14.000 = **18.000**"],
        "resposta": "Saldo credor de 18.000",
    },
    (11, "Resultado pelo balancete"): {
        "dados": "Receitas de **40.000**, CMV de **22.000** e despesas de **8.000**. O capital é de **25.000**.",
        "passos": ["Lucro: 40.000 − 22.000 − 8.000 = **10.000**", "PL depois do encerramento: 25.000 + 10.000 = **35.000**"],
        "resposta": "Lucro de 10.000",
        "leia": "No balancete aberto, esse lucro ainda está espalhado nas contas de resultado.",
    },
    (12, "Ativo total"): {
        "dados": "Caixa **10.000**, clientes **30.000**, perdas estimadas **2.000**, estoques **22.000**, participação em coligada **50.000**, veículos **60.000** e depreciação acumulada **20.000**.",
        "passos": ["Circulante: 10.000 + 30.000 − 2.000 + 22.000 = **60.000**", "Não circulante: 50.000 + 60.000 − 20.000 = **90.000**", "60.000 + 90.000 = **150.000**"],
        "resposta": "Ativo total = 150.000",
        "leia": "As duas redutoras entraram diminuindo, cada uma no seu grupo.",
    },
    (12, "Dívida parcelada: parte no circulante"): {
        "dados": "Financiamento de **120.000** em **60 parcelas** mensais iguais. A primeira vence daqui a um mês.",
        "passos": ["Cada parcela: ⟦[[120.000 // 60]] = **2.000**⟧", "Próximos 12 meses: 2.000 × 12 = **24.000**", "O resto: 120.000 − 24.000 = **96.000**"],
        "resposta": "24.000 no circulante e 96.000 no não circulante",
        "leia": "A mesma dívida aparece nos **dois** grupos.",
    },
    (12, "Equivalência patrimonial"): {
        "dados": "A empresa tem **30%** de uma coligada, que lucrou **100.000**.",
        "passos": [
            "Parte dela no lucro: 100.000 × 0,30 = **30.000**",
            ("Lançamento:", [("D", "Participação em coligada", "30.000"), ("C", "Receita de equivalência", "30.000")]),
        ],
        "resposta": "Receita de 30.000 na DRE",
        "leia": "Quando o dividendo chega, não é receita de novo: diminui o investimento.",
    },
    (13, "Receita líquida"): {
        "dados": LOJA,
        "passos": ["Deduções: 5.000 + 3.000 + 32.000 = **40.000**", "200.000 − 40.000 = **160.000**"],
        "resposta": "Receita líquida = 160.000",
    },
    (13, "Lucro bruto"): {
        "dados": "Receita líquida de **160.000**, estoque inicial de **20.000**, compras de **100.000** e estoque final de **30.000**.",
        "passos": ["CMV: 20.000 + 100.000 − 30.000 = **90.000**", "160.000 − 90.000 = **70.000**"],
        "resposta": "Lucro bruto = 70.000",
        "leia": "Usar as compras (100.000) no lugar do CMV é o erro comum.",
    },
    (13, "Lucro antes do IR"): {
        "dados": "Lucro bruto de **70.000**. Despesas: vendas **15.000**, administrativas **20.000** e financeiras **6.000**. Receitas: financeiras **2.000** e ganho na venda de um veículo **4.000**.",
        "passos": ["Despesas: 15.000 + 20.000 + 6.000 = **41.000**", "Outras receitas: 2.000 + 4.000 = **6.000**", "70.000 − 41.000 + 6.000 = **35.000**"],
        "resposta": "Lucro antes do IR = 35.000",
    },
    (13, "Lucro líquido"): {
        "dados": "Lucro antes do IR de **35.000**, IR e CSLL de **8.000**, participação dos empregados de **3.000** e dividendos de **10.000**.",
        "passos": ["35.000 − 8.000 − 3.000 = **24.000**", "Dividendos ficam fora: são destino do lucro."],
        "resposta": "Lucro líquido = 24.000",
    },
    (14, "Reserva legal"): {
        "dados": "Lucro líquido de **400.000**, capital social de **500.000** e reserva legal já com **90.000**.",
        "passos": ["5% do lucro: 400.000 × 0,05 = **20.000**", "Limite: 500.000 × 0,20 = **100.000**", "Ainda cabem: 100.000 − 90.000 = **10.000**"],
        "resposta": "Reserva legal do ano = 10.000",
        "leia": "Sem chegar ao limite, seriam os 20.000.",
    },
}

gerar(PAGINAS, EXEMPLOS, "Revisão: conceitos, fórmulas e lançamentos",
      "Revisão montada pelo Claude (IA) a partir do caderno de Contabilidade. Os exemplos resolvidos são inéditos.")
