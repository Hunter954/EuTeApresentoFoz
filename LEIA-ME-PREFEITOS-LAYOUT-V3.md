# Eu Te Apresento Foz — página de Prefeitos (layout v3)

**Base:** atualização anterior `EuTeApresentoFoz-ads-prefeitos-arquivos-alterados.zip` (Publicidade + Prefeitos).

## Mudanças

- A página `/prefeitos-de-foz` passa a usar o layout da referência aprovada: foto de destaque grande à esquerda, linha do tempo em lista à direita, título editorial, busca, ordenação e filtros.
- Um clique em um mandato da linha do tempo atualiza a ficha grande, com foto, nome, datas, partido, tipo e resumo.
- “Ver perfil” abre a nova página `/prefeitos-de-foz/<id>` com as informações completas cadastradas para o mandato.
- “Carregar mais mandatos” revela cinco registros adicionais por clique; sem JavaScript, todos ficam visíveis.
- Busca pública por nome, partido ou ano; filtros de eleito, interventor, provisório; ordem cronológica crescente ou decrescente.
- Novo campo **Tipo de mandato** no painel `Admin > Prefeitos`, com valor inicial **Não classificado** para os registros já cadastrados (sem atribuir classificação histórica sem fonte).
- CSS exclusivo para a nova página, versão mobile e modo escuro.
- **Nenhuma foto, nome, mandato ou biografia fictícia** é incluída no banco.

## Arquivos

O ZIP contém **somente arquivos novos/modificados em relação à atualização anterior**. Extraia na raiz do repositório preservando as pastas. Não envie o ZIP fechado para o GitHub.

## Banco de dados

Ao iniciar, o aplicativo mantém as tabelas existentes e acrescenta a coluna `mandate_kind` à tabela `mayor_mandate` caso ela não exista. Valores anteriores tornam-se `nao_informado`. Faça backup do banco antes do deploy.

## Publicação e verificação

1. Use a branch `main` no Dokploy e confirme o caminho `/` de build.
2. Extraia e envie ao GitHub apenas os arquivos do ZIP, mantendo os caminhos.
3. Faça o commit na `main` e execute **Deploy** no Dokploy.
4. Verifique a página `/prefeitos-de-foz` em celular e desktop.
5. No painel, edite um mandato e escolha o tipo quando houver fonte confiável; veja a fotografia em destaque, selecione outro mandato, utilize a busca, a ordenação e o botão de carregar mais.
6. Confira que o link **Ver perfil** abre a ficha individual, e que mandatos ocultos no painel não aparecem publicamente.

## Limitações dos testes

- Sintaxe Python, compilação Jinja e testes visuais/interativos com navegador passaram em resoluções de 1340 px e 390 px.
- O ambiente de teste não possui Flask e PostgreSQL configurados; o deploy real e o banco de produção não foram executados aqui. Veja os logs do Dokploy após publicar.
- As fotos aparecem maiores; fotos pequenas ou antigas de baixa resolução podem ficar desfocadas — reenvie versões melhores pelo painel se necessário.
