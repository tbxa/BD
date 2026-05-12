# Instruções de uso — Controle de Propostas Comerciais

Este sistema foi preparado para uso interno do Manucci Advogados. Ele roda no computador do usuário e grava os dados em um arquivo JSON local, sem banco de dados externo e sem credenciais.

## 1. Como instalar pela primeira vez

1. Instale o **Node.js LTS** no Windows, se ainda não estiver instalado.
2. Copie a pasta do projeto para uma pasta sincronizada do **OneDrive/SharePoint corporativo**.
3. Abra a pasta do projeto.
4. Dê dois cliques em `abrir-sistema.bat`.
5. O navegador abrirá em `http://localhost:3000`.

Se preferir usar o terminal:

```bash
npm install
npm start
```

## 2. Onde ficam os dados

A base principal fica em:

```text
data/propostas.json
```

Esse arquivo é a fonte única de verdade. Se a pasta `data` estiver dentro do OneDrive/SharePoint sincronizado, os demais usuários autorizados receberão a versão atualizada conforme a sincronização corporativa.

## 3. Backups automáticos

Antes de cada edição ou importação, o sistema cria uma cópia em:

```text
backups/propostas-backup-YYYYMMDD-HHmmss.json
```

Para recuperar um backup:

1. Feche o sistema.
2. Copie o backup desejado da pasta `backups`.
3. Renomeie a cópia para `propostas.json`.
4. Substitua o arquivo `data/propostas.json`.
5. Abra o sistema novamente.

## 4. Como compartilhar via OneDrive/SharePoint

Opção recomendada:

1. Crie uma pasta corporativa, por exemplo `Manucci BD - Propostas`.
2. Coloque a pasta inteira do projeto dentro dela, ou pelo menos mantenha a pasta `data` e a pasta `backups` sincronizadas.
3. Compartilhe somente com sócios e pessoas autorizadas.
4. Oriente todos a evitar alterações ao mesmo tempo.

## 5. Limitações de edição simultânea

O arquivo JSON não é um banco de dados multiusuário. Por isso, o sistema reduz riscos, mas não elimina todos os conflitos.

Medidas implementadas:

- backup automático antes de gravar;
- verificação se o arquivo mudou desde o último carregamento;
- criação de `data/propostas.lock` durante gravações;
- opção de desbloqueio manual para lock antigo;
- histórico por proposta e logs simples na base.

Regra prática: se outra pessoa estiver importando ou editando, aguarde alguns segundos e clique em **Recarregar base** antes de salvar.

## 6. Importar relatório JSON

1. Copie o JSON gerado pelo Claude.
2. Cole na área **Importar relatório JSON**.
3. Clique em **Validar**.
4. Confira a prévia: novos registros, atualizações, duplicatas, revisões e erros.
5. Clique em **Aplicar importação** somente após a conferência.

O sistema trata o JSON apenas como dados. Ele não executa código do conteúdo importado.

## 7. Exportações

- **Exportar CSV**: gera arquivo compatível com Excel em português do Brasil, usando `;` como separador.
- **Exportar JSON**: baixa a base completa.
- **Imprimir/PDF**: abre a impressão do navegador com layout limpo.
