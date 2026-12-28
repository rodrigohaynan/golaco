# Golaço!

Futebol infantil em português: monte o time, escolha o estádio e jogue contra o robô ou com um amigo. Um só código em `src/`, juntado em `public/index.html` por `build.mjs`.

## Jogar
- **Contra o robô, dois no mesmo aparelho, Copa e pênaltis:** funcionam sem internet. `avulso/golaco.html` abre direto no navegador.
- **Amigo online:** publique no Netlify. A sala tem código de 5 letras, link e QR. Durante o jogo os aparelhos conversam direto (WebRTC); o servidor só apresenta um ao outro.
- **Amigo no Wi-Fi, sem internet:** `npm start` em um computador e abra o endereço mostrado nos dois aparelhos.

## Publicar
Netlify lê o `netlify.toml` (comando `npm run build`, pasta `public`, funções em `netlify/functions`). Salas ficam no Netlify Blobs (`golaco-salas-v1`), expiram em 2 horas e são apagadas todo dia.

Algumas redes de celular bloqueiam conexão direta. Para cobrir esses casos, crie a variável `ICE_SERVERS` no Netlify com um servidor TURN: `[{"urls":"turn:...","username":"...","credential":"..."}]`.

## Segurança para crianças
Sem conversa livre: só frases prontas. Nomes de time e de jogadores passam por filtro de palavrões no aparelho e no servidor. O filtro pode deixar passar variações. Sem anúncios, compras, cadastro ou coleta de dados.

## Testes
`npm test` simula partidas inteiras em todos os estádios e testa as salas.

Fontes Titan One e Baloo 2 (SIL OFL 1.1). QR Code Generator de Kazuhiko Arase (MIT).
