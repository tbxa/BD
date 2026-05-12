# Manucci Advogados — Controle Local de Propostas Comerciais

Aplicação interna, leve e autônoma para acompanhar propostas comerciais do Manucci Advogados. O sistema usa um servidor local em Node.js e grava a base em `data/propostas.json`, permitindo que a pasta seja sincronizada pelo OneDrive/SharePoint corporativo.

## Como rodar

```bash
npm install
npm start
```

Depois acesse:

```text
http://localhost:3000
```

No Windows, os usuários podem executar `abrir-sistema.bat`, que instala dependências, abre o navegador e inicia o servidor local.

## Estrutura principal

```text
server.js              # Backend local, APIs, backups e lock de gravação
public/                # Frontend HTML/CSS/JS sem CDN
data/propostas.json    # Base principal de propostas
backups/               # Backups automáticos antes de alterações
INSTRUCOES.md          # Guia em linguagem não técnica para uso interno
abrir-sistema.bat      # Atalho de abertura para Windows
```

## Funcionalidades

- Dashboard executivo com cards de total, valor, status, pendências, alertas 30+ dias e última atualização.
- Filtros por busca geral, status, captador, confiança, período e ordenação.
- Tabela de propostas com detalhes, edição, histórico e atualização da data de última alteração.
- Importação de relatórios JSON gerados pelo Claude, com validação e prévia antes de aplicar.
- Deduplicação por `emailId`, `threadId`, combinação aproximada de cliente/objeto/data e similaridade textual.
- Merge preservando histórico, sem apagar campos preenchidos por campos vazios.
- Marcação de conflitos e baixa confiança como pendência de validação.
- Histórico de importações.
- Exportação CSV compatível com Excel PT-BR, exportação JSON completa e impressão/PDF.
- Backups automáticos antes de cada escrita.
- Lock simples em `data/propostas.lock` e verificação de alteração externa antes de salvar.

## Uso com OneDrive/SharePoint

Coloque a pasta do projeto, ou ao menos `data` e `backups`, em local sincronizado pelo OneDrive/SharePoint corporativo. Compartilhe apenas com pessoas autorizadas.

> Importante: `propostas.json` é um arquivo local, não um banco de dados multiusuário. Evite edições simultâneas. Se outro usuário alterou a base, clique em **Recarregar base** antes de salvar.

## Recuperação de backup

Os backups são criados em `backups/propostas-backup-YYYYMMDD-HHmmss.json`. Para restaurar, feche o sistema, copie o backup desejado, renomeie para `propostas.json` e substitua `data/propostas.json`.

Consulte `INSTRUCOES.md` para o passo a passo não técnico.
