# Eu Te Apresento Foz — patch editorial / acervo — 14/11/2026

Patch criado sobre **EuTeApresentoFoz-main.zip** fornecido pelo proprietário. Os arquivos de publicação e dados do banco não são incluídos nem substituídos pelo patch.

## O que muda

- Home com hierarquia de notícias, atalhos de navegação, destaques, acervo, antes/depois e matérias especiais; componentes responsivos.
- Página de artigo sem o cartão arredondado: tipografia, resumo, autoria, tempo estimado de leitura, compartilhamento e matérias relacionadas.
- Editorias, categorias e busca na mesma linguagem visual.
- Galeria com filtros por álbum e década, paginação e visualizador de fotos em tela grande (mouse e toque; setas para navegar).
- Antes/depois agora usa um controle que deve ser clicado ou arrastado, também acessível por teclado, sem acompanhar o cursor sozinho ou voltar a 50%; chega a 0% e a 100%; links para abrir cada original completa.
- Painel de Fotos da Cidade: campos opcionais `album`, `year`, `location`, envio em lote (até 60 fotos por solicitação) e aviso de arquivos locais ausentes.
- Três novos pontos de anúncio: `gallery_top`, `gallery_bottom` e `article_inline`; os slots existentes continuam e `header_top` passa a ser exibido na parte superior das páginas.
- Bate-papo ocultado da navegação e do painel. GET antigo redireciona à home; POST antigo retorna HTTP 410. As mensagens existentes não são apagadas.
- Rodapé com assinatura branca e recorte do lado esquerdo da logomarca original, preservando sua cor. Verifique o recorte se o arquivo de marca for substituído.
- Correção de bootstrap do usuário administrador: o sistema não cria/redefine uma conta de senha conhecida a cada inicialização.

## Importante — banco de dados

Os campos de `city_photo` são adicionados automaticamente em `_ensure_schema_updates()` na primeira inicialização: `album` (VARCHAR 190), `year` (INTEGER), `location` (VARCHAR 190). Dados existentes permanecem intactos e continuam aparecendo no acervo como fotos sem categoria/ano.

**Faça backup do banco antes do deploy**, preferencialmente ensaiando a atualização em uma cópia de homologação.

## Importante — fotos que não aparecem

O repositório não inclui as fotos já enviadas. Elas podem estar no armazenamento local do container (`MEDIA_ROOT`, padrão `/data/uploads`). **Se o volume não for persistente ou os arquivos tiverem sido removidos em um redeploy, nenhum patch de código recupera automaticamente esses binários.**

No Dokploy, confira se existe volume persistente montado em `/data/uploads` (ou configure `MEDIA_ROOT` com o caminho efetivamente montado), que o caminho mapeado permanece o mesmo em todos os deployments e que o processo tem permissão de leitura/gravação. Faça backup desse volume antes da alteração. Confira no painel Fotos da Cidade quais itens têm o alerta **Arquivo não encontrado** e restaure ou reenvie apenas esses arquivos. Fotos sem URL precisarão receber um arquivo no formulário.

Se as imagens foram cadastradas como links externos, confirme se esses links ainda respondem; links remotos quebrados não podem ser recriados pelo patch.

## Instalando a atualização

A partir da raiz do **repositório correspondente ao ZIP enviado**:

```bash
# Primeiro confirme que o branch atual corresponde à mesma base
git status
git apply --check EuTeApresentoFoz-editorial.patch
git apply EuTeApresentoFoz-editorial.patch
git status
git add app PATCH_NOTES_EDITORIAL_2026.md
git commit -m "Redesenha portal e organiza acervo fotográfico"
git push
```

Se `git apply --check` falhar, o branch provavelmente mudou em relação ao ZIP; não force o patch. Revise o diff e integre os trechos individualmente, principalmente os templates, antes de subir.

**Para um banco novo:** a conta inicial só será criada se as variáveis `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD` (senha de pelo menos 12 caracteres) estiverem configuradas. Contas já existentes não são alteradas.

## Testes indicados após subir

1. Abrir a home no desktop e em telas estreitas; verificar menu, links e banners.
2. Ir a Admin → Fotos da Cidade → Enviar várias fotos; criar álbum “Cataratas” com ano e testar filtros por década e visualização.
3. Abrir “Antes e Depois”, arrastar até as duas extremidades e controlar com setas do teclado.
4. Conferir fotos e anúncios legados; verificar mídia e URLs nas novas posições.
5. Abrir matéria, busca e categoria; confirmar layout, SEO e compartilhamento.

## Verificação local nesta entrega

Verificação de sintaxe Python, JavaScript e templates Jinja; pré-visualização em Chromium das páginas principais a 1340 px e 390 px, incluindo checagem de rolagem horizontal, slider e lightbox. **Não foi executado um teste de integração Flask/PostgreSQL no ambiente de geração**, pois as dependências Flask não estavam disponíveis e não havia acesso ao banco/volume de produção.
