// Catálogo de serviços do Marchetti & Miranda.
// Para criar ou mudar um serviço, edite só este arquivo.
//
// descricao: parágrafos separados por linha em branco; linhas que começam com "- " viram tópicos.
// objeto: trecho que completa a frase de abertura ("...defesa dos interesses de FULANO, <objeto>.").
// honorarios.etapas: valor vazio ("") = a etapa não aparece no PDF até ser preenchida.

const ESCOPO_1GRAU = `- reunião inicial para levantamento dos fatos e análise dos documentos;
- elaboração da estratégia processual adequada ao caso;
- redação e protocolo da petição inicial;
- participação em todas as audiências designadas;
- apresentação de todas as manifestações necessárias ao andamento do processo até a sentença de primeiro grau.`;

const PAGAMENTO_CARTAO = { tipo: "pix_cartao", parcelas: 10, texto: "" };

const HON_FIXO = (quando = "devidos no ato da contratação") => ({
  etapas: [{ titulo: "Honorários", valor: "", quando }],
  exito: { ativo: false, pct: 30, base: "", itens: "" },
  pagamento: { ...PAGAMENTO_CARTAO },
});

const HON_LIMINAR = {
  etapas: [
    { titulo: "1ª Etapa – Honorários iniciais", valor: "4000", quando: "devidos no ato da contratação, para análise documental, elaboração da estratégia jurídica, ajuizamento e acompanhamento da ação" },
    { titulo: "2ª Etapa – Deferimento da tutela antecipada", valor: "4000", quando: "devidos quando houver o deferimento da tutela antecipada que assegure o tratamento pleiteado, ainda que parcialmente" },
  ],
  exito: {
    ativo: true, pct: 30,
    base: "sobre os valores efetivamente recebidos {pelo_contratante} a título de:",
    itens: "Indenização por danos morais;\nMultas judiciais decorrentes do descumprimento das determinações judiciais.",
  },
  pagamento: { tipo: "cartao", parcelas: 10, texto: "" },
};

const HON_TRABALHO = {
  etapas: [{ titulo: "Honorários iniciais", valor: "", quando: "devidos no ato da contratação" }],
  exito: {
    ativo: true, pct: 30,
    base: "sobre o valor bruto efetivamente recebido {pelo_contratante}, seja por acordo, seja por condenação judicial.",
    itens: "",
  },
  pagamento: { ...PAGAMENTO_CARTAO },
};

const SERVICOS = [
  // ───────────── FAMÍLIA ─────────────
  {
    id: "guarda", area: "Família",
    titulo: "Ação de Regulamentação de Guarda",
    objeto: "na regulamentação judicial da guarda dos filhos",
    descricao: `Atuação judicial na ação de regulamentação de guarda, com o objetivo de obter a definição jurídica da guarda dos filhos de acordo com a realidade de cuidados já vivida pela família e com o melhor interesse das crianças, desde o ajuizamento da ação até a sentença de primeiro grau.

A atuação compreende:
${ESCOPO_1GRAU}`,
    honorarios: HON_FIXO(),
  },
  {
    id: "guarda-alimentos", area: "Família",
    titulo: "Ação de Guarda, Alimentos e Regulamentação de Convivência",
    objeto: "na definição da guarda, da pensão alimentícia e da convivência dos filhos",
    descricao: `Atuação judicial em ação que reúne, em um único processo, a definição da guarda dos filhos, a fixação da pensão alimentícia e a regulamentação da convivência com o outro genitor, sempre orientada pelo melhor interesse das crianças, desde o ajuizamento da ação até a sentença de primeiro grau.

Sempre que cabível, será requerida a fixação de alimentos provisórios logo no início do processo.

A atuação compreende:
${ESCOPO_1GRAU}`,
    honorarios: HON_FIXO(),
  },
  {
    id: "convivencia", area: "Família",
    titulo: "Ação de Regulamentação de Convivência (Visitas)",
    objeto: "na regulamentação da convivência com os filhos",
    descricao: `Atuação judicial para a regulamentação do regime de convivência entre pais e filhos, com a definição de dias, horários, feriados, férias escolares e datas comemorativas, de forma a preservar o vínculo familiar e a rotina das crianças, desde o ajuizamento da ação até a sentença de primeiro grau.

A atuação compreende:
${ESCOPO_1GRAU}`,
    honorarios: HON_FIXO(),
  },
  {
    id: "alimentos", area: "Família",
    titulo: "Ação de Alimentos",
    objeto: "na fixação de pensão alimentícia",
    descricao: `Atuação judicial para a fixação de pensão alimentícia, considerando as necessidades de quem recebe e a possibilidade financeira de quem paga, com pedido de alimentos provisórios desde o início do processo, até a sentença de primeiro grau.

A atuação compreende:
${ESCOPO_1GRAU}`,
    honorarios: HON_FIXO(),
  },
  {
    id: "revisional-alimentos", area: "Família",
    titulo: "Ação Revisional de Alimentos",
    objeto: "na revisão do valor da pensão alimentícia",
    descricao: `Atuação judicial para a revisão do valor da pensão alimentícia já fixada, diante da mudança na situação financeira das partes ou nas necessidades de quem recebe, desde o ajuizamento da ação até a sentença de primeiro grau.

A atuação compreende:
${ESCOPO_1GRAU}`,
    honorarios: HON_FIXO(),
  },
  {
    id: "execucao-alimentos", area: "Família",
    titulo: "Execução de Alimentos (Pensão em Atraso)",
    objeto: "na cobrança judicial das pensões alimentícias em atraso",
    descricao: `Atuação judicial para a cobrança das pensões alimentícias vencidas e não pagas, com a utilização dos meios legais de coerção cabíveis, como o pedido de prisão civil, a penhora de bens e valores e o protesto da decisão judicial.

A atuação compreende:
- reunião inicial e cálculo atualizado do débito;
- definição do rito de cobrança mais adequado ao caso;
- redação e protocolo do pedido de cumprimento de sentença ou da execução;
- acompanhamento de todas as diligências, pedidos de penhora e manifestações necessárias até a satisfação do crédito ou a extinção do procedimento.`,
    honorarios: HON_FIXO(),
  },
  {
    id: "divorcio-extrajudicial", area: "Família",
    titulo: "Divórcio Consensual Extrajudicial (em Cartório)",
    objeto: "no divórcio consensual em cartório",
    descricao: `Assessoria jurídica para a realização do divórcio consensual por escritura pública, em Tabelionato de Notas, sem necessidade de processo judicial.

A atuação compreende:
- reunião com as partes para definição dos termos do divórcio;
- orientação sobre a partilha de bens, o uso do nome e as demais questões do acordo;
- conferência da documentação exigida pelo cartório;
- elaboração da minuta do acordo e acompanhamento das partes no ato de lavratura da escritura.

Os emolumentos do cartório e os eventuais impostos sobre a partilha não estão incluídos nos honorários.`,
    honorarios: HON_FIXO(),
  },
  {
    id: "divorcio-consensual", area: "Família",
    titulo: "Divórcio Consensual Judicial",
    objeto: "no divórcio consensual",
    descricao: `Atuação judicial para a homologação do divórcio consensual, incluindo, conforme o caso, os termos acordados sobre partilha de bens, guarda, convivência e pensão alimentícia dos filhos, até a sentença homologatória.

A atuação compreende:
- reunião com as partes para definição dos termos do acordo;
- redação do acordo e da petição inicial;
- protocolo e acompanhamento do processo, com todas as manifestações necessárias até a homologação.`,
    honorarios: HON_FIXO(),
  },
  {
    id: "divorcio-litigioso", area: "Família",
    titulo: "Ação de Divórcio Litigioso",
    objeto: "na ação de divórcio",
    descricao: `Atuação judicial na ação de divórcio, com a defesa dos interesses {do_contratante} quanto à partilha de bens e, se houver filhos, à guarda, à convivência e à pensão alimentícia, desde o ajuizamento da ação até a sentença de primeiro grau.

A atuação compreende:
${ESCOPO_1GRAU}`,
    honorarios: HON_FIXO(),
  },
  {
    id: "uniao-estavel", area: "Família",
    titulo: "Reconhecimento e Dissolução de União Estável",
    objeto: "no reconhecimento e na dissolução da união estável",
    descricao: `Atuação judicial para o reconhecimento da união estável, com a definição de seu período de duração, e para a sua dissolução, com a partilha dos bens adquiridos durante a convivência e, se houver filhos, a definição da guarda, da convivência e da pensão alimentícia, até a sentença de primeiro grau.

A atuação compreende:
${ESCOPO_1GRAU}`,
    honorarios: HON_FIXO(),
  },
  {
    id: "paternidade", area: "Família",
    titulo: "Ação de Investigação de Paternidade",
    objeto: "no reconhecimento judicial da paternidade",
    descricao: `Atuação judicial para o reconhecimento da paternidade, com pedido de realização de exame de DNA e, quando cabível, a fixação de pensão alimentícia, desde o ajuizamento da ação até a sentença de primeiro grau.

A atuação compreende:
${ESCOPO_1GRAU}

O custo do exame de DNA, quando não for custeado pelo Poder Público, não está incluído nos honorários.`,
    honorarios: HON_FIXO(),
  },

  // ───────────── SUCESSÕES ─────────────
  {
    id: "inventario-extrajudicial", area: "Sucessões",
    titulo: "Inventário Extrajudicial (em Cartório)",
    objeto: "no inventário extrajudicial e na partilha dos bens deixados pelo(a) falecido(a)",
    descricao: `Assessoria jurídica completa para a realização do inventário e da partilha de bens por escritura pública, em Tabelionato de Notas, de forma mais rápida e sem necessidade de processo judicial.

A atuação compreende:
- reunião com os herdeiros e levantamento dos bens, direitos e dívidas deixados;
- orientação sobre a documentação necessária e sobre o recolhimento do ITCMD;
- elaboração do plano de partilha e da minuta da escritura;
- acompanhamento dos herdeiros no ato de lavratura da escritura.

O ITCMD, os emolumentos do cartório e as taxas de registro não estão incluídos nos honorários.`,
    honorarios: HON_FIXO(),
  },
  {
    id: "inventario-judicial", area: "Sucessões",
    titulo: "Inventário Judicial",
    objeto: "no inventário judicial e na partilha dos bens deixados pelo(a) falecido(a)",
    descricao: `Atuação judicial no processo de inventário e partilha dos bens deixados pelo(a) falecido(a), desde a abertura do inventário até a sentença que homologa a partilha.

A atuação compreende:
- reunião com os herdeiros e levantamento dos bens, direitos e dívidas deixados;
- pedido de abertura do inventário e de nomeação do(a) inventariante;
- apresentação das primeiras e últimas declarações e do plano de partilha;
- acompanhamento do recolhimento do ITCMD e de todas as manifestações necessárias até a homologação da partilha.

O ITCMD, as custas judiciais e as taxas de registro não estão incluídos nos honorários.`,
    honorarios: HON_FIXO(),
  },
  {
    id: "alvara", area: "Sucessões",
    titulo: "Alvará Judicial",
    objeto: "na obtenção de alvará judicial para levantamento de valores",
    descricao: `Atuação judicial para obtenção de alvará que autorize o levantamento de valores deixados pelo(a) falecido(a), como saldos bancários, FGTS, PIS/PASEP e restituições de imposto de renda, nos casos em que a lei dispensa o inventário.

A atuação compreende:
- análise da documentação e dos valores a serem levantados;
- redação e protocolo do pedido;
- acompanhamento do processo até a expedição do alvará.`,
    honorarios: HON_FIXO(),
  },
  {
    id: "planejamento-sucessorio", area: "Sucessões",
    titulo: "Planejamento Sucessório e Testamento",
    objeto: "na organização do seu planejamento sucessório",
    descricao: `Assessoria jurídica consultiva para a organização da sucessão patrimonial, com o objetivo de reduzir conflitos familiares, custos e prazos de um futuro inventário.

A atuação compreende:
- reunião para levantamento do patrimônio e dos objetivos familiares;
- análise dos instrumentos jurídicos adequados ao caso, como testamento, doação com reserva de usufruto e holding familiar;
- elaboração das minutas dos documentos escolhidos;
- acompanhamento na lavratura dos atos em cartório.`,
    honorarios: HON_FIXO(),
  },

  // ───────────── SAÚDE ─────────────
  {
    id: "plano-terapias", area: "Saúde",
    titulo: "Ação de Obrigação de Fazer contra o Plano de Saúde (Terapias)",
    objeto: "na garantia do tratamento e das terapias prescritas pelo médico assistente",
    descricao: `Atuação judicial em face da operadora do plano de saúde, visando assegurar ao beneficiário acesso integral aos tratamentos e terapias prescritos por seu médico assistente, mediante disponibilização de clínica credenciada que disponha de profissionais devidamente habilitados e capacitados para a realização das intervenções indicadas.

Na ausência de rede credenciada apta a atender integralmente às prescrições médicas, a ação buscará o custeio integral do tratamento em clínica particular especializada, sem limitação indevida das sessões necessárias.

A ação contará com pedido de tutela de urgência, para que o tratamento seja garantido antes da decisão final.`,
    honorarios: HON_LIMINAR,
  },
  {
    id: "plano-cirurgia", area: "Saúde",
    titulo: "Ação contra o Plano de Saúde (Cirurgia ou Procedimento Negado)",
    objeto: "na autorização da cirurgia ou procedimento negado pelo plano de saúde",
    descricao: `Atuação judicial em face da operadora do plano de saúde, visando obrigar a autorização e o custeio integral da cirurgia, exame ou procedimento prescrito pelo médico assistente e indevidamente negado, incluindo materiais, honorários médicos e internação necessários.

A ação contará com pedido de tutela de urgência, para que o procedimento seja realizado sem aguardar a decisão final, além do pedido de indenização por danos morais, quando cabível.`,
    honorarios: HON_LIMINAR,
  },
  {
    id: "plano-medicamento", area: "Saúde",
    titulo: "Ação contra o Plano de Saúde (Fornecimento de Medicamento)",
    objeto: "no fornecimento do medicamento prescrito pelo médico assistente",
    descricao: `Atuação judicial em face da operadora do plano de saúde, visando obrigar o fornecimento ou o custeio integral do medicamento prescrito pelo médico assistente e indevidamente negado, pelo período necessário ao tratamento.

A ação contará com pedido de tutela de urgência, para que o medicamento seja fornecido sem aguardar a decisão final, além do pedido de indenização por danos morais, quando cabível.`,
    honorarios: HON_LIMINAR,
  },
  {
    id: "plano-homecare", area: "Saúde",
    titulo: "Ação contra o Plano de Saúde (Home Care)",
    objeto: "na garantia do atendimento domiciliar (home care) prescrito",
    descricao: `Atuação judicial em face da operadora do plano de saúde, visando garantir o atendimento domiciliar (home care) prescrito pelo médico assistente, com a equipe multiprofissional, os equipamentos e os insumos necessários ao tratamento.

A ação contará com pedido de tutela de urgência, para que o atendimento seja implantado sem aguardar a decisão final, além do pedido de indenização por danos morais, quando cabível.`,
    honorarios: HON_LIMINAR,
  },
  {
    id: "plano-reajuste", area: "Saúde",
    titulo: "Ação Revisional de Reajuste do Plano de Saúde",
    objeto: "na revisão dos reajustes abusivos aplicados ao plano de saúde",
    descricao: `Atuação judicial em face da operadora do plano de saúde, visando ao afastamento dos reajustes aplicados de forma abusiva ou sem a devida justificativa, com a readequação do valor da mensalidade.

A ação buscará, ainda, a restituição dos valores pagos a maior, observado o prazo prescricional, com correção monetária e juros.

A atuação compreende a análise do contrato e do histórico de reajustes, o cálculo das diferenças, o ajuizamento da ação e todas as manifestações necessárias até a sentença de primeiro grau.`,
    honorarios: {
      etapas: [{ titulo: "Honorários iniciais", valor: "", quando: "devidos no ato da contratação, para análise do contrato, cálculo das diferenças, ajuizamento e acompanhamento da ação" }],
      exito: { ativo: true, pct: 30, base: "sobre os valores efetivamente restituídos {ao_contratante}.", itens: "" },
      pagamento: { ...PAGAMENTO_CARTAO },
    },
  },
  {
    id: "plano-cancelamento", area: "Saúde",
    titulo: "Ação contra o Cancelamento Indevido do Plano de Saúde",
    objeto: "na manutenção do plano de saúde indevidamente cancelado",
    descricao: `Atuação judicial em face da operadora do plano de saúde, visando ao restabelecimento ou à manutenção do contrato cancelado de forma indevida, nas mesmas condições de cobertura, garantindo a continuidade dos tratamentos em curso.

A ação contará com pedido de tutela de urgência, para que o plano seja restabelecido sem aguardar a decisão final, além do pedido de indenização por danos morais, quando cabível.`,
    honorarios: HON_LIMINAR,
  },
  {
    id: "sus-medicamento", area: "Saúde",
    titulo: "Ação contra o Poder Público (Medicamento ou Tratamento pelo SUS)",
    objeto: "no fornecimento de medicamento ou tratamento pelo Poder Público",
    descricao: `Atuação judicial em face do Estado e/ou do Município, visando ao fornecimento gratuito do medicamento, tratamento ou procedimento prescrito pelo médico assistente e não disponibilizado pelo Sistema Único de Saúde.

A ação contará com pedido de tutela de urgência, para que o fornecimento seja garantido sem aguardar a decisão final.

A atuação compreende a análise dos documentos médicos, o ajuizamento da ação e todas as manifestações necessárias até a sentença de primeiro grau.`,
    honorarios: {
      etapas: [
        { titulo: "1ª Etapa – Honorários iniciais", valor: "", quando: "devidos no ato da contratação, para análise documental, ajuizamento e acompanhamento da ação" },
        { titulo: "2ª Etapa – Deferimento da tutela de urgência", valor: "", quando: "devidos quando houver o deferimento da tutela de urgência, ainda que parcialmente" },
      ],
      exito: { ativo: false, pct: 30, base: "", itens: "" },
      pagamento: { tipo: "cartao", parcelas: 10, texto: "" },
    },
  },
  {
    id: "ipva", area: "Saúde",
    titulo: "Ação Judicial para Isenção de IPVA (Pessoa com Deficiência)",
    objeto: "no reconhecimento do direito à isenção do IPVA",
    descricao: `Atuação judicial visando ao reconhecimento do direito à isenção do IPVA incidente sobre veículo destinado ao transporte e às necessidades da pessoa com deficiência, considerando os requisitos previstos na legislação estadual.

A medida terá como objetivo o reconhecimento da isenção, observados os limites e critérios legais aplicáveis, bem como a restituição dos valores eventualmente recolhidos de forma indevida.`,
    honorarios: {
      etapas: [{ titulo: "Honorários iniciais", valor: "", quando: "devidos no ato da contratação, para análise documental, ajuizamento e acompanhamento da ação" }],
      exito: { ativo: true, pct: 30, base: "sobre os valores eventualmente restituídos {ao_contratante}.", itens: "" },
      pagamento: { tipo: "cartao", parcelas: 10, texto: "" },
    },
  },
  {
    id: "isencao-ir", area: "Saúde",
    titulo: "Isenção de Imposto de Renda por Doença Grave",
    objeto: "no reconhecimento da isenção do imposto de renda por doença grave",
    descricao: `Atuação para o reconhecimento do direito à isenção do imposto de renda sobre proventos de aposentadoria, reforma ou pensão, em razão de doença grave prevista em lei, inicialmente pela via administrativa e, se necessário, pela via judicial.

A medida buscará, ainda, a restituição do imposto retido indevidamente, observado o prazo prescricional, com correção monetária.`,
    honorarios: {
      etapas: [{ titulo: "Honorários iniciais", valor: "", quando: "devidos no ato da contratação" }],
      exito: { ativo: true, pct: 30, base: "sobre os valores efetivamente restituídos {ao_contratante}.", itens: "" },
      pagamento: { ...PAGAMENTO_CARTAO },
    },
  },

  // ───────────── TRABALHO ─────────────
  {
    id: "reclamacao-trabalhista", area: "Trabalho",
    titulo: "Reclamação Trabalhista",
    objeto: "no recebimento dos direitos trabalhistas não pagos",
    descricao: `Atuação judicial perante a Justiça do Trabalho, visando ao recebimento dos direitos trabalhistas não pagos durante o contrato de trabalho e na rescisão, como verbas rescisórias, horas extras, adicionais, FGTS e multa, entre outros identificados na análise do caso.

A atuação compreende:
- reunião inicial e análise dos documentos do contrato de trabalho;
- cálculo prévio dos valores pleiteados;
- redação e protocolo da petição inicial;
- participação em todas as audiências designadas;
- apresentação de todas as manifestações necessárias até a sentença de primeiro grau.`,
    honorarios: HON_TRABALHO,
  },
  {
    id: "rescisao-indireta", area: "Trabalho",
    titulo: "Ação de Rescisão Indireta do Contrato de Trabalho",
    objeto: "no reconhecimento da rescisão indireta do contrato de trabalho",
    descricao: `Atuação judicial perante a Justiça do Trabalho, visando ao reconhecimento da rescisão indireta do contrato de trabalho, em razão de falta grave cometida pelo empregador, com o pagamento de todas as verbas devidas como se a dispensa fosse sem justa causa, incluindo aviso prévio, multa de 40% do FGTS e liberação das guias do seguro-desemprego.

A atuação compreende:
- reunião inicial e orientação sobre o momento e a forma de afastamento do trabalho;
- análise dos documentos e cálculo prévio dos valores;
- redação e protocolo da petição inicial;
- participação em todas as audiências designadas;
- apresentação de todas as manifestações necessárias até a sentença de primeiro grau.`,
    honorarios: HON_TRABALHO,
  },
  {
    id: "acidente-trabalho", area: "Trabalho",
    titulo: "Ação de Indenização por Acidente do Trabalho ou Doença Ocupacional",
    objeto: "na reparação dos danos decorrentes do acidente do trabalho",
    descricao: `Atuação judicial perante a Justiça do Trabalho, visando à responsabilização do empregador pelo acidente do trabalho ou doença ocupacional, com pedido de indenização por danos morais, materiais e estéticos, pensão mensal em caso de redução da capacidade de trabalho e reconhecimento da estabilidade provisória, quando cabível.

A atuação compreende:
- reunião inicial e análise dos documentos médicos e do contrato de trabalho;
- redação e protocolo da petição inicial;
- acompanhamento da perícia médica, com apresentação de quesitos;
- participação em todas as audiências designadas;
- apresentação de todas as manifestações necessárias até a sentença de primeiro grau.

Os honorários de assistente técnico, caso seja necessária a sua indicação para a perícia, não estão incluídos.`,
    honorarios: HON_TRABALHO,
  },
  {
    id: "gestante", area: "Trabalho",
    titulo: "Ação de Estabilidade da Gestante",
    objeto: "na garantia da estabilidade da gestante",
    descricao: `Atuação judicial perante a Justiça do Trabalho, visando à reintegração ao emprego ou ao pagamento da indenização correspondente ao período de estabilidade garantido à gestante, desde a confirmação da gravidez até cinco meses após o parto, com os reflexos legais.

A atuação compreende:
- reunião inicial e análise dos documentos;
- redação e protocolo da petição inicial;
- participação em todas as audiências designadas;
- apresentação de todas as manifestações necessárias até a sentença de primeiro grau.`,
    honorarios: HON_TRABALHO,
  },
  {
    id: "defesa-trabalhista", area: "Trabalho",
    titulo: "Defesa Trabalhista (Empresa)",
    objeto: "na defesa da empresa em reclamação trabalhista",
    descricao: `Atuação na defesa da empresa em reclamação trabalhista, desde a análise da petição inicial até a sentença de primeiro grau, buscando reduzir riscos e, quando conveniente, viabilizar acordo em condições favoráveis.

A atuação compreende:
- reunião inicial e levantamento dos documentos do contrato de trabalho;
- análise dos pedidos e estimativa de risco;
- elaboração e protocolo da contestação;
- participação em todas as audiências designadas, com orientação prévia ao preposto e às testemunhas;
- apresentação de todas as manifestações necessárias até a sentença de primeiro grau.`,
    honorarios: HON_FIXO(),
  },

  // ───────────── GERAL ─────────────
  {
    id: "notificacao", area: "Geral",
    titulo: "Notificação Extrajudicial",
    objeto: "na notificação extrajudicial da parte contrária",
    descricao: `Elaboração e envio de notificação extrajudicial à parte contrária, formalizando o pedido e buscando a solução da questão sem a necessidade de processo judicial.

A atuação compreende a análise dos documentos, a redação da notificação, o envio por meio que comprove o recebimento e a análise da resposta eventualmente apresentada.`,
    honorarios: HON_FIXO(),
  },
  {
    id: "consulta", area: "Geral",
    titulo: "Consulta e Parecer Jurídico",
    objeto: "na análise jurídica do seu caso",
    descricao: `Consulta jurídica com análise detalhada da situação apresentada e dos documentos disponíveis, com orientação sobre os direitos envolvidos, os riscos e os caminhos possíveis, judiciais ou extrajudiciais.

Quando solicitado, a orientação será formalizada em parecer escrito.`,
    honorarios: HON_FIXO("devidos no ato do agendamento"),
  },
  {
    id: "outro", area: "Geral",
    titulo: "Outro serviço (escrever do zero)",
    objeto: "",
    descricao: "",
    honorarios: HON_FIXO(),
  },
];
