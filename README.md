# Tratamento dos dados CTC

Este projeto transforma o arquivo `dados_brutos.csv` em dois arquivos limpos:

- `dados_limpos.json`
- `dados_limpos.csv`

## Visão geral do tratamento

O script `treat.js`:

- Remove campos irrelevantes do formulário.
- Converte respostas textuais em variáveis numéricas.
- Expande respostas categóricas em colunas binárias (dummies).
- Gera o mesmo conteúdo em JSON e CSV.

## Relações entre o CSV bruto e as variáveis tratadas

### Perfil acadêmico e profissional

| Variável tratada                 | Coluna original (CSV)                                                 | Regra de conversão                                                               |
| -------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `cursa_ciencia_da_computacao`    | `Qual é o seu curso no CIn?`                                          | 1 se curso = "Ciência da Computação", senão 0                                    |
| `cursa_engenharia_da_computacao` | `Qual é o seu curso no CIn?`                                          | 1 se curso = "Engenharia da Computação", senão 0                                 |
| `cursa_sistemas_da_informacao`   | `Qual é o seu curso no CIn?`                                          | 1 se curso = "Sistemas de Informação", senão 0                                   |
| `cursa_inteligencia_artificial`  | `Qual é o seu curso no CIn?`                                          | 1 se curso = "Inteligência Artificial", senão 0                                  |
| `fase_curso`                     | `Em qual fase do curso você está?`                                    | `Ciclo Básico` = 1, `Intermediário` = 2, `Final` = 3                             |
| `vinculo_mercado`                | `Qual é o seu vínculo atual com o mercado de trabalho em tecnologia?` | `Não atuo` = 0, `Estagiário` = 1, `Júnior` = 2, `Pleno/Sênior` = 3               |
| `horas_estudo_ia`                | `Quantas horas por semana você estuda utilizando ferramentas de IA?`  | `0 a 2 horas` = 0, `3 a 5 horas` = 1, `6 a 10 horas` = 2, `Mais de 10 horas` = 3 |

### Ferramentas de IA (dummies)

Coluna original: `Quais das seguintes ferramentas você utiliza com mais frequência? (Selecione até 3)`

| Variável tratada     | Valor 1 quando a resposta contém |
| -------------------- | -------------------------------- |
| `uso_chatgpt`        | `ChatGPT`                        |
| `uso_claude`         | `Claude`                         |
| `uso_gemini`         | `Gemini`                         |
| `uso_copilot_ide`    | `Copilot`                        |
| `uso_deepseek`       | `DeepSeek`                       |
| `uso_modelos_locais` | `Modelos locais`                 |

### Finalidades de uso (dummies)

Coluna original: `Quais são as principais finalidades do seu uso da IA nos estudos? (Selecione todas as que se aplicam)`

| Variável tratada | Valor 1 quando a resposta contém             |
| ---------------- | -------------------------------------------- |
| `fin_resumo`     | `Resumo de textos longos`                    |
| `fin_explicacao` | `Explicação de conceitos complexos`          |
| `fin_ideacao`    | `Ideação e brainstorming`                    |
| `fin_codigo`     | `Escrita, depuração ou explicação de código` |

### Fluência técnica (frequência 1–4)

Colunas originais (matriz de frequência):

- `Prompt Engineering Básico: Dar instruções simples e diretas.` → `fluencia_prompt_basico`
- `Prompt Engineering Avançado: Criar personas, fornecer exemplos (few-shot), ou pedir raciocínio passo a passo (chain-of-thought).` → `fluencia_prompt_avancado`
- `Uso de Agentes / GPTs Customizados: Utilizar ou criar IAs configuradas para tarefas específicas (ex: "Tutor de Cálculo").` → `fluencia_gpts`
- `Fornecimento de Contexto Externo (RAG): Fazer upload de PDFs, artigos ou anotações próprias para a IA basear a resposta exclusivamente neles.` → `fluencia_rag`
- `Uso Agêntico e Integrações (MCP/Skills/APIs): Dar permissão à IA para ler arquivos locais, executar códigos, fazer buscas web automatizadas ou integrar com outras ferramentas (ex: IDEs, Notion).` → `fluencia_agentica`

Codificação:

- `Não conheço/Nunca uso` = 1
- `Conheço, mas uso raramente` = 2
- `Uso moderadamente` = 3
- `Uso com frequência` = 4

### Itens Likert (1–5)

Todas as variáveis abaixo são derivadas diretamente de suas colunas correspondentes no CSV, com a codificação:

- `Discordo Totalmente` = 1
- `Discordo` = 2
- `Neutro` = 3
- `Concordo` = 4
- `Concordo Totalmente` = 5

Variáveis tratadas:

- `likert_produtividade`
- `likert_qualidade`
- `likert_absorcao_conteudo`
- `likert_retencao_menor`
- `likert_sindrome_pagina_branca`
- `likert_receio_provas`
- `likert_identifica_alucinacao`
- `likert_confianca_cega`
- `likert_ide_esquece_sintaxe`
- `likert_ide_aceita_cegamente`
- `likert_ide_reduz_esforco`
- `likert_dedica_estudar_prompt`
- `likert_importancia_ferramentas_proprias`
- `likert_testa_parametros`
- `likert_ia_critica`
- `likert_estrutura_antes_ia`
- `likert_perde_detalhes_feynman`

## Como gerar os arquivos tratados

Execute o script:

```bash
node treat.js
```

Ele irá sobrescrever `dados_limpos.json` e `dados_limpos.csv` na raiz do projeto.
