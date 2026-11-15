# Eu Te Apresento Foz — atualização de Publicidade e Prefeitos

Base: ZIP enviado em 14/11/2026, versão `bd46ae3` na branch `main`.

## Como instalar

1. Faça backup do **banco de dados** e de **`MEDIA_ROOT`** (volume de uploads do Dokploy).
2. Extraia o arquivo `EuTeApresentoFoz-ads-prefeitos-arquivos-alterados.zip` na **raiz do repositório**: os caminhos já começam com `app/`.
3. Verifique em Git que somente os arquivos listados neste ZIP foram adicionados/modificados; não sobrescreva arquivos de configuração nem dados da produção.
4. Faça commit na branch `main` e `git push`. No Dokploy, confirme `main` como branch, execute `Deploy` e inspecione os logs.
5. Na inicialização, `db.create_all()` cria automaticamente a nova tabela `mayor_mandate`. O código não remove nem altera as tabelas existentes. Garanta que o usuário PostgreSQL da aplicação tenha permissão de criar tabela.
6. Verifique a home, `/prefeitos-de-foz`, `/admin/prefeitos`, `/admin/ads` e a galeria em desktop e celular.

## Publicidade e medidas para a agência

- Home, faixa horizontal (`home_top`): **1170 × 120 px**. A altura da faixa reservada é de 120 CSS px no desktop; no mobile pode ajustar sem quebrar layout.
- Cabeçalho (`header_top`): **1170 × 120 px**. Quando não há arte, o topo continua sem um bloco vazio adicional.
- Home, banner inferior (`home_bottom`): **1170 × 250 px**.
- Lateral superior e inferior (`sidebar_1`, `sidebar_2`): **300 × 300 px**.
- Matéria, destaque (`article_inline`) e encerramento (`home_mid`): **1170 × 250 px**.
- Galeria, topo e fim (`gallery_top`, `gallery_bottom`): **1170 × 250 px**.

As dimensões especificam a **arte de origem** em pixels; a apresentação é responsiva, adaptada à largura da coluna. Recomenda-se imagem JPG/PNG/WebP otimizada. A seção **Publicidade / Banners** do painel traz a tabela dos formatos e as posições clicáveis.

A aplicação exibe placeholder comercial nos espaços **ativos** sem arte nos locais previstos. Quando a arte é cadastrada, ela substitui o placeholder e é rotacionada conforme o intervalo. Para limpar um banner antigo, abra `/admin/ads`, selecione o espaço, clique **Remover** (limpa a arte quando for a última) e salve. Para não exibir nem anúncio nem placeholder, desligue **Espaço ativo**.

**Atenção:** HTML antigo salvo diretamente em um espaço continua sendo mostrado até ser limpo/substituído no painel. O patch não apaga campanhas existentes.

## Prefeitos de Foz

Painel: **Prefeitos de Foz** → **Novo mandato**. Campos: nome, início e término, mandato atual, partido opcional, foto, biografia, fatos do mandato, URL de fonte, visibilidade. É possível cadastrar a mesma pessoa em mandatos distintos. A timeline pública organiza os registros **por data de início, em ordem crescente**. Itens ocultos não são publicados.

A página pública fica em `/prefeitos-de-foz` e há acesso pela navegação e por um destaque na home. **Nenhum nome, fotografia ou mandato foi preenchido automaticamente**, para evitar dados históricos não verificados. O administrador deve validar as fontes antes de publicar.

As fotos são salvas em `MEDIA_ROOT/mayors/` e servidas por `/media/...`, utilizando o mesmo volume persistente do portal. Confirme no Dokploy que o volume continua montado entre os deployments.

## Validação realizada

- `compileall` Python: passou.
- Sintaxe dos 47 templates Jinja: passou.
- Renderização estática de amostras de home, timeline e formulário em 390 px e 1340 px: sem erros de JS ou rolagem horizontal.
- **Não foi possível executar integração Flask + PostgreSQL** neste ambiente, pois as dependências Flask não estão instaladas e a instalação por rede falhou. Faça a validação em staging / após deploy, principalmente cadastro, upload, edição e exclusão de mandatos.
