import os
import pandas as pd
import numpy as np
import seaborn as sns
import matplotlib.pyplot as plt
import scipy.stats as stats

# 1. Definir e criar a pasta para organizar as imagens
PASTA_IMAGENS = "imagens"
if not os.path.exists(PASTA_IMAGENS):
    os.makedirs(PASTA_IMAGENS)
    print(f"Pasta '{PASTA_IMAGENS}' criada com sucesso.")
else:
    print(f"Pasta '{PASTA_IMAGENS}' já existe. Os gráficos serão salvos nela.")

# 2. Carregar a base de dados do experimento
df = pd.read_csv('dados_limpos.csv')

# Configuração estética geral dos gráficos
sns.set_theme(style="whitegrid")
plt.rcParams.update({'font.size': 11, 'axes.labelsize': 12, 'axes.titlesize': 13})

print("\n--- INICIANDO PROCESSAMENTO E ANÁLISES ESTATÍSTICAS ---\n")

# =========================================================================
# GRÁFICO 1 & TESTE 1: Correlação de Spearman para H1
# Construto: Letramento Técnico vs. Percepção de Aprendizado Eficiente
# =========================================================================
print("[H1] Executando Análise de Spearman...")
vars_h1 = [
    'fluencia_prompt_avancado', 
    'fluencia_rag', 
    'likert_absorcao_conteudo', 
    'likert_ia_critica'
]
df_h1 = df[vars_h1]

# Calcular matriz de correlação de Spearman e p-valores
rho_matrix, p_matrix = stats.spearmanr(df_h1)

# Plotando o Heatmap
plt.figure(figsize=(8, 6))
labels_h1 = ['Fluência Prompt Avançado', 'Fluência RAG', 'Likert Absorção Conteúdo', 'Likert IA como Crítica']
sns.heatmap(rho_matrix, annot=True, cmap='coolwarm', vmin=-1, vmax=1, fmt=".2f",
            xticklabels=labels_h1, yticklabels=labels_h1, cbar_kws={'label': 'Coeficiente de Spearman (ρ)'})
plt.title('Matriz de Correlação de Spearman (H1)')
plt.tight_layout()

# Salvando dentro da pasta organizada
caminho_g1 = os.path.join(PASTA_IMAGENS, 'heatmap_spearman_h1.png')
plt.savefig(caminho_g1, dpi=300)
plt.close()
print(f"-> Gráfico salvo em: '{caminho_g1}'\n")


# =========================================================================
# GRÁFICO 2: Análise Descritiva/Binária para H2
# Construto: Apoio ao Raciocínio (Explicação/Ideação) vs. Geração Direta (Código)
# =========================================================================
print("[H2] Executando Análise Descritiva de Proporções...")
vars_h2 = ['fin_resumo', 'fin_explicacao', 'fin_ideacao', 'fin_codigo']
proporcoes_h2 = df[vars_h2].mean() * 100

# Plotando o Gráfico de Barras
plt.figure(figsize=(8, 5))
labels_h2 = ['Resumo de Textos\n(fin_resumo)', 'Explicação de Conceitos\n(fin_explicacao)', 'Ideação/Brainstorming\n(fin_ideacao)', 'Geração Direta de Código\n(fin_codigo)']
colors = ['#1f77b4', '#1f77b4', '#aec7e8', '#ff7f0e'] # Destacando a geração de código com cor diferente

bars = plt.bar(labels_h2, proporcoes_h2, color=colors, edgecolor='grey', width=0.6)
plt.ylabel('Percentual de Adoção pelos Estudantes (%)')
plt.title('Finalidades de Uso da IA: Apoio Pedagógico vs. Geração Direta (H2)')
plt.ylim(0, 110)

# Adicionar os valores acima de cada barra
for bar in bars:
    yval = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2.0, yval + 2, f"{yval:.1f}%", ha='center', va='bottom', fontweight='bold')

plt.tight_layout()

# Salvando dentro da pasta organizada
caminho_g2 = os.path.join(PASTA_IMAGENS, 'barras_finalidades_h2.png')
plt.savefig(caminho_g2, dpi=300)
plt.close()
print(f"-> Gráfico salvo em: '{caminho_g2}'\n")


# =========================================================================
# GRÁFICO 3 & TESTE 3: Teste U de Mann-Whitney (Comparação de Medianas)
# Grupos: Vínculo com o Mercado (0 = Não atua, >0 = Atua) vs. Dependência Cognitiva
# =========================================================================
print("[Inferencia] Executando Teste U de Mann-Whitney...")
df['trabalha_binario'] = np.where(df['vinculo_mercado'] == 0, 'Apenas Estuda', 'Trabalha no Mercado')

grupo_estuda = df[df['trabalha_binario'] == 'Apenas Estuda']['likert_ide_esquece_sintaxe']
grupo_trabalha = df[df['trabalha_binario'] == 'Trabalha no Mercado']['likert_ide_esquece_sintaxe']
stat_u, p_val_u = stats.mannwhitneyu(grupo_estuda, grupo_trabalha, alternative='two-sided')
print(f"   Mann-Whitney U: {stat_u:.1f}, p-valor: {p_val_u:.4f}")

# Plotando o Boxplot
plt.figure(figsize=(6, 5))
sns.boxplot(x='trabalha_binario', y='likert_ide_esquece_sintaxe', data=df, palette='Set2', width=0.5)
plt.xlabel('Vínculo com o Mercado de Trabalho')
plt.ylabel('Escala Likert (1 a 5)\n[Esquece sintaxe pela dependência da IDE]')
plt.title('Dependência Cognitiva por Inserção Profissional')
plt.text(0.5, 4.7, f"p-valor (Mann-Whitney) = {p_val_u:.4f}", ha='center', va='center', 
         bbox=dict(boxstyle="round,pad=0.3", fc="yellow", alpha=0.3))
plt.ylim(0.5, 5.5)
plt.tight_layout()

# Salvando dentro da pasta organizada
caminho_g3 = os.path.join(PASTA_IMAGENS, 'boxplot_mann_whitney.png')
plt.savefig(caminho_g3, dpi=300)
plt.close()
print(f"-> Gráfico salvo em: '{caminho_g3}'\n")


# =========================================================================
# GRÁFICO 4 & TESTE 4: Teste Qui-Quadrado (χ²) de Independência
# Categóricas: Fase do Curso vs. Uso de Assistentes de IDE (Copilot)
# =========================================================================
print("[Inferencia] Executando Teste Qui-Quadrado...")
df['fase_binaria'] = np.where(df['fase_curso'] == 1, 'Ciclo Básico', 'Ciclo Avançado')
df['uso_copilot_txt'] = np.where(df['uso_copilot_ide'] == 1, 'Usa Copilot/IDE', 'Não usa Copilot/IDE')

tabela_contingencia = pd.crosstab(df['fase_binaria'], df['uso_copilot_txt'])
chi2, p_val_chi2, dof, expected = stats.chi2_contingency(tabela_contingencia)
print(f"   Qui-Quadrado (χ²): {chi2:.4f}, p-valor: {p_val_chi2:.4f}")

# Plotando o Gráfico de Barras Agrupadas
plt.figure(figsize=(7, 5))
tabela_proporcao = pd.crosstab(df['fase_binaria'], df['uso_copilot_txt'], normalize='index') * 100

tabela_proporcao.plot(kind='bar', color=['#e74c3c', '#2ecc71'], edgecolor='black', ax=plt.gca(), width=0.6)
plt.xlabel('Fase Atual do Aluno no CIn')
plt.ylabel('Percentual dentro do Grupo (%)')
plt.title('Adoção de Assistentes de IDE de acordo com a Fase do Curso')
plt.xticks(rotation=0)
plt.ylim(0, 120)
plt.legend(title='Comportamento')
plt.text(0.5, 110, f"p-valor (Qui-Quadrado) = {p_val_chi2:.4f}", ha='center', va='center', 
         bbox=dict(boxstyle="round,pad=0.3", fc="yellow", alpha=0.3))
plt.tight_layout()

# Salvando dentro da pasta organizada
caminho_g4 = os.path.join(PASTA_IMAGENS, 'barras_agrupadas_chi2.png')
plt.savefig(caminho_g4, dpi=300)
plt.close()
print(f"-> Gráfico salvo em: '{caminho_g4}'\n")

print("--- TODAS AS ANÁLISES FORAM CONCLUÍDAS COM SUCESSO ---")