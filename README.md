# conta. — Prestação de contas

Site estático para preparar e consultar uma prestação de contas mensal. O demonstrativo público mostra despesas, total calculado e chave Pix. O painel administrativo permite editar os dados e exportar o arquivo criptografado para publicação manual.

## Estrutura

- `index.html`: consulta do demonstrativo atual.
- `admin.html`: painel para cadastrar despesas e chave Pix.
- `assets/css/style.css`: interface responsiva.
- `assets/js/crypto.js`: criptografia e formatação.
- `assets/js/viewer.js`: leitura do demonstrativo.
- `assets/js/admin.js`: edição e exportação.
- `data/current.enc`: arquivo criptografado publicado (criado na primeira publicação).

## Fluxo mensal

1. Abra `/admin.html` no site publicado ou localmente por um servidor HTTP.
2. Digite a senha compartilhada (mínimo de 10 caracteres).
3. O painel tenta carregar a prestação atual para edição. Se não existir, comece uma nova.
4. Informe mês, despesas, tipo/chave Pix e titular opcional.
5. Confira o total e marque a confirmação de revisão.
6. Clique em **Gerar arquivo para publicação**. O navegador baixa `current.enc`.
7. No GitHub, envie/substitua o arquivo em `data/current.enc`, na branch `main`.
8. Depois que o GitHub Pages atualizar, a página inicial exibirá a nova prestação.

## Segurança

- Os dados são criptografados no navegador com AES-256-GCM.
- A chave é derivada da senha usando PBKDF2-SHA-256 com 310.000 iterações e salt aleatório.
- A senha não está gravada no HTML, JavaScript ou repositório.
- A mesma senha é necessária para abrir o demonstrativo e para editar/exportar uma prestação. Compartilhe-a apenas com quem precisa consultar os dados.
- Não publique dados em texto puro, nem inclua senha ou token pessoal do GitHub no código.
- O painel administrativo é uma interface estática, não uma autenticação de servidor. A proteção real dos dados publicados vem da criptografia; quem conhece a senha consegue descriptografar e também gerar um novo arquivo.
- Nomes dos arquivos, estrutura do site e metadados de publicação continuam visíveis.
- A chave Pix é dado pessoal; compartilhe o link e a senha com cuidado.

## Publicação no GitHub Pages

Nas configurações do repositório, habilite **Pages** para publicar a branch `main` a partir da raiz (`/`). Como este repositório é privado, confirme as condições de disponibilidade do GitHub Pages no seu plano e as configurações de visibilidade do site antes de colocar dados reais.

## Primeira publicação

O diretório `data/` não contém um demonstrativo de exemplo. Depois de criar a primeira prestação no painel, crie o diretório/arquivo `data/current.enc` no repositório com o arquivo baixado.

## Desenvolvimento local

Os módulos ES precisam ser servidos por HTTP (não abra os HTML diretamente via `file://`). Exemplo com Python:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000`.
