const fs = require('node:fs');
const csv = require('csv-parser');

// Nome exato do seu arquivo
const inputFile = 'dados_brutos.csv';
const outputFile = 'dados_limpos.json';
const outputFileCsv = 'dados_limpos.csv';

const resultados = [];

// 1. Dicionários de Codificação (Ordinal e Nominal)
const mapCursoColunas = {
  'Ciência da Computação': 'cursa_ciencia_da_computacao',
  'Engenharia da Computação': 'cursa_engenharia_da_computacao',
  'Sistemas de Informação': 'cursa_sistemas_da_informacao',
  'Inteligência Artificial': 'cursa_inteligencia_artificial',
};

const mapFase = {
  'Ciclo Básico / Inicial (1º ao 3º período)': 1,
  'Intermediário (4º ao 6º período)': 2,
  'Final / Formatura (7º período em diante)': 3,
};

const mapHorasEstudoIa = {
  '0 a 2 horas': 0,
  '3 a 5 horas': 1,
  '6 a 10 horas': 2,
  'Mais de 10 horas': 3,
};

const mapVinculoMercado = {
  'Não atuo no mercado (dedicação exclusiva ao curso, projetos de extensão ou Iniciação Científica)': 0,
  'Estagiário(a)': 1,
  'Desenvolvedor(a) / Profissional Júnior': 2,
  'Desenvolvedor(a) / Profissional Pleno ou Sênior': 3,
};

const mapLikert = {
  'Discordo Totalmente': 1,
  Discordo: 2,
  Neutro: 3,
  Concordo: 4,
  'Concordo Totalmente': 5,
};

const mapFrequencia = {
  'Não conheço/Nunca uso': 1,
  'Conheço, mas uso raramente': 2,
  'Uso moderadamente': 3,
  'Uso com frequência': 4,
};

// 2. Funções Auxiliares de Mapeamento
const mapValorNumerico = (valor, min, max) => {
  if (valor === undefined || valor === null || valor === '') return null;
  const numero = Number(String(valor).trim());
  if (Number.isNaN(numero)) return null;
  if (numero < min || numero > max) return null;
  return numero;
};

const mapLikertValor = (valor) => {
  if (valor === undefined || valor === null || valor === '') return null;
  if (mapLikert[valor] !== undefined) return mapLikert[valor];
  return mapValorNumerico(valor, 1, 5);
};

const mapFrequenciaValor = (valor) => {
  if (valor === undefined || valor === null || valor === '') return null;
  if (mapFrequencia[valor] !== undefined) return mapFrequencia[valor];
  return mapValorNumerico(valor, 1, 4);
};

// 2. Função Auxiliar para Binarizar Múltipla Escolha
const binarizar = (respostaString, termo) => {
  if (!respostaString) return 0;
  return respostaString.includes(termo) ? 1 : 0;
};

const escaparCsv = (valor) => {
  if (valor === null || valor === undefined) return '';
  const texto = String(valor);
  if (/[",\n]/.test(texto)) {
    return `"${texto.replaceAll('"', '""')}"`;
  }
  return texto;
};

const gerarCsv = (linhas) => {
  if (!linhas.length) return '';
  const cabecalho = Object.keys(linhas[0]);
  const linhasCsv = [cabecalho.join(',')];
  for (const linha of linhas) {
    const valores = cabecalho.map((chave) => escaparCsv(linha[chave]));
    linhasCsv.push(valores.join(','));
  }
  return `${linhasCsv.join('\n')}\n`;
};

// 3. Processamento do Arquivo
fs.createReadStream(inputFile)
  .pipe(csv())
  .on('data', (row) => {
    const linhaLimpa = {};

    // --- SEÇÃO 1: Perfil Acadêmico e Profissional ---
    const cursoResposta = row['Qual é o seu curso no CIn?'] || null;
    for (const coluna of Object.values(mapCursoColunas)) {
      linhaLimpa[coluna] = 0;
    }
    if (cursoResposta && mapCursoColunas[cursoResposta]) {
      linhaLimpa[mapCursoColunas[cursoResposta]] = 1;
    }
    linhaLimpa.fase_curso =
      mapFase[row['Em qual fase do curso você está?']] || null;
    linhaLimpa.vinculo_mercado =
      mapVinculoMercado[
        row[
          'Qual é o seu vínculo atual com o mercado de trabalho em tecnologia?'
        ]
      ] ?? null;
    linhaLimpa.horas_estudo_ia =
      mapHorasEstudoIa[
        row[
          'Quantas horas por semana você estuda utilizando ferramentas de IA?'
        ]
      ] ?? null;

    // --- SEÇÃO 2: Variáveis Dummies (Ferramentas) ---
    const ferramentas =
      row[
        'Quais das seguintes ferramentas você utiliza com mais frequência? (Selecione até 3)'
      ];
    linhaLimpa.uso_chatgpt = binarizar(ferramentas, 'ChatGPT');
    linhaLimpa.uso_claude = binarizar(ferramentas, 'Claude');
    linhaLimpa.uso_gemini = binarizar(ferramentas, 'Gemini');
    linhaLimpa.uso_copilot_ide = binarizar(ferramentas, 'Copilot');
    linhaLimpa.uso_deepseek = binarizar(ferramentas, 'DeepSeek');
    linhaLimpa.uso_modelos_locais = binarizar(ferramentas, 'Modelos locais');

    // --- SEÇÃO 2: Variáveis Dummies (Finalidades) ---
    const finalidades =
      row[
        'Quais são as principais finalidades do seu uso da IA nos estudos? (Selecione todas as que se aplicam)'
      ];
    linhaLimpa.fin_resumo = binarizar(finalidades, 'Resumo de textos longos');
    linhaLimpa.fin_explicacao = binarizar(
      finalidades,
      'Explicação de conceitos complexos'
    );
    linhaLimpa.fin_ideacao = binarizar(finalidades, 'Ideação e brainstorming');
    linhaLimpa.fin_codigo = binarizar(
      finalidades,
      'Escrita, depuração ou explicação de código'
    );

    // --- SEÇÃO 3: Fluência Técnica (Matriz de Frequência) ---
    linhaLimpa.fluencia_prompt_basico = mapFrequenciaValor(
      row['Prompt Engineering Básico: Dar instruções simples e diretas.']
    );
    linhaLimpa.fluencia_prompt_avancado = mapFrequenciaValor(
      row[
        'Prompt Engineering Avançado: Criar personas, fornecer exemplos (few-shot), ou pedir raciocínio passo a passo (chain-of-thought).'
      ]
    );
    linhaLimpa.fluencia_gpts = mapFrequenciaValor(
      row[
        'Uso de Agentes / GPTs Customizados: Utilizar ou criar IAs configuradas para tarefas específicas (ex: "Tutor de Cálculo").'
      ]
    );
    linhaLimpa.fluencia_rag = mapFrequenciaValor(
      row[
        'Fornecimento de Contexto Externo (RAG): Fazer upload de PDFs, artigos ou anotações próprias para a IA basear a resposta exclusivamente neles.'
      ]
    );
    linhaLimpa.fluencia_agentica = mapFrequenciaValor(
      row[
        'Uso Agêntico e Integrações (MCP/Skills/APIs): Dar permissão à IA para ler arquivos locais, executar códigos, fazer buscas web automatizadas ou integrar com outras ferramentas (ex: IDEs, Notion).'
      ]
    );

    // --- SEÇÃO 4: Variáveis Dependentes (Escala Likert 1 a 5) ---
    // Produtividade e Absorção
    linhaLimpa.likert_produtividade = mapLikertValor(
      row[
        'A IA aumentou significativamente minha produtividade (faço entregas mais rápido).'
      ]
    );
    linhaLimpa.likert_qualidade = mapLikertValor(
      row[
        'Sinto que a qualidade final dos meus trabalhos melhorou com o uso da IA.'
      ]
    );
    linhaLimpa.likert_absorcao_conteudo = mapLikertValor(
      row[
        'Ao usar a IA para explicar um assunto, sinto que absorvo o conteúdo tão bem quanto se lesse um livro ou assistisse a uma aula.'
      ]
    );
    linhaLimpa.likert_retencao_menor = mapLikertValor(
      row[
        'Quando a IA resolve um problema complexo para mim, percebo que retenho menos aquele conhecimento em longo prazo.'
      ]
    );

    // Dependência Cognitiva
    linhaLimpa.likert_sindrome_pagina_branca = mapLikertValor(
      row[
        'Sinto que minha capacidade de iniciar um trabalho do zero (síndrome da página em branco) piorou sem a ajuda da IA.'
      ]
    );
    linhaLimpa.likert_receio_provas = mapLikertValor(
      row[
        'Sinto receio de não conseguir realizar provas ou atividades avaliativas presenciais sem o auxílio dessas ferramentas.'
      ]
    );
    linhaLimpa.likert_identifica_alucinacao = mapLikertValor(
      row[
        'Consigo identificar facilmente alucinações (informações falsas ou incorretas) que a IA gera sobre assuntos do meu curso.'
      ]
    );
    linhaLimpa.likert_confianca_cega = mapLikertValor(
      row[
        'Costumo confiar nas respostas da IA sem verificar as fontes primárias.'
      ]
    );

    // Uso de IDEs
    linhaLimpa.likert_ide_esquece_sintaxe = mapLikertValor(
      row[
        'O autocompletar da IDE me faz esquecer a sintaxe exata ou o nome de métodos/funções em linguagens e frameworks que eu já dominava.'
      ]
    );
    linhaLimpa.likert_ide_aceita_cegamente = mapLikertValor(
      row[
        'Costumo aceitar sugestões grandes de código (múltiplas linhas) feitas pela IDE apenas batendo o olho, sem analisar a fundo a lógica implementada.'
      ]
    );
    linhaLimpa.likert_ide_reduz_esforco = mapLikertValor(
      row[
        'O uso de assistentes na IDE reduz meu esforço mental com configurações repetitivas e me permite focar mais na arquitetura geral do sistema.'
      ]
    );

    // Metodologias e Esforço de Estudo
    linhaLimpa.likert_dedica_estudar_prompt = mapLikertValor(
      row[
        'Dedico parte do meu tempo de estudo para aprender técnicas que me ajudem a extrair respostas melhores e mais precisas da IA.'
      ]
    );
    linhaLimpa.likert_importancia_ferramentas_proprias = mapLikertValor(
      row[
        'Sinto que saber construir e integrar minhas próprias ferramentas de IA é tão importante para a minha formação quanto às disciplinas regulares do curso'
      ]
    );
    linhaLimpa.likert_testa_parametros = mapLikertValor(
      row[
        "Frequentemente testo diferentes prompts ou parâmetros para entender como o modelo 'pensa' e melhorar minhas interações futuras."
      ]
    );
    linhaLimpa.likert_ia_critica = mapLikertValor(
      row[
        'Sinto que aprendo mais quando peço para a IA criticar a minha explicação de um assunto do que quando apenas peço para ela me explicar o assunto do zero.'
      ]
    );
    linhaLimpa.likert_estrutura_antes_ia = mapLikertValor(
      row[
        'Tenho o hábito de estruturar mentalmente ou no papel a lógica de um problema antes de recorrer à IA para validação.'
      ]
    );
    linhaLimpa.likert_perde_detalhes_feynman = mapLikertValor(
      row[
        'Quando a IA simplifica demais um conceito técnico (Técnica Feynman), sinto que acabo perdendo detalhes cruciais de como a tecnologia realmente funciona por baixo dos panos.'
      ]
    );

    resultados.push(linhaLimpa);
  })
  .on('end', () => {
    fs.writeFileSync(outputFile, JSON.stringify(resultados, null, 2), 'utf-8');
    fs.writeFileSync(outputFileCsv, gerarCsv(resultados), 'utf-8');
    console.log(
      `✅ Tratamento concluído! ${resultados.length} respostas processadas.`
    );
    console.log(`Os dados numéricos foram salvos em: ${outputFile}`);
    console.log(`Os dados em CSV foram salvos em: ${outputFileCsv}`);
  });
