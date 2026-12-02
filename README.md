# Site Teatro Municipal de Mococa

Projeto academico. A pagina inicial e `index.html`.

## Frontend

Os arquivos HTML, CSS, JavaScript e a pasta `img/` compoem a parte visual. Para GitHub Pages, publique a partir da raiz deste repositorio.

## Backend

O backend Node.js/Express esta em `banco/`. Para instalar as dependencias, execute `npm install` dentro dessa pasta. Configure suas proprias variaveis em `banco/.env` usando `banco/.env.example` como modelo (se preferir, copie o modelo para `.env`). Nunca publique o arquivo `.env`.

O GitHub Pages nao executa Node.js nem hospeda PostgreSQL. As chamadas do frontend para `localhost:3000` precisarao ser alteradas para o endereco publico da API quando o backend for hospedado.

O script SQL para estruturar o banco esta em `banco/banco_teatro.sql`.
