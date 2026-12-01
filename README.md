# Controle Financeiro

Site estático (HTML, CSS e JavaScript puro) para controlar entradas, saídas e investimentos.

## Funcionalidades
- **Lançamentos**: entrada, saída e investimento, com descrição, categoria, valor e data.
- **Painel**: totais de entradas, saídas, investimentos, lucro/déficit e saldo em caixa.
- **Extrato**: saldo acumulado, filtros (tipo, mês, busca), exclusão, exportação CSV.
- **Relatórios**: diário, semanal, mensal, bimestral e anual, com gráfico de barras, gráfico de saídas por categoria e tabela detalhada. Dá para imprimir ou salvar em PDF.
- **Simulador**: juros compostos com aporte mensal.
- **Backup**: baixar e restaurar os dados em JSON.

## Como calcula
- Lucro/Déficit = entradas − saídas
- Saldo em caixa = entradas − saídas − investimentos

## Como rodar
Abra o `index.html` no navegador. Os dados ficam no `localStorage` do navegador. Os gráficos usam Chart.js via CDN, então é preciso internet.

## Publicar no GitHub Pages
1. Suba os arquivos na raiz de um repositório.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. O site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
