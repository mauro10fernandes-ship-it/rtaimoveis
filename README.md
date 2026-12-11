# RTA Escritório Imobiliário — Site de Pontos Comerciais

Site premium somente de **venda de pontos comerciais**, pronto para hospedar no **GitHub Pages** (grátis, sem banco de dados), com painel administrativo em `/admin` (Decap CMS).

Os 48 pontos comerciais e os dados do corretor já vêm cadastrados. As fotos foram criadas para este site (duas por ponto: fachada e interior).

---

## Passo a passo para publicar

### 1. Criar o repositório no GitHub
1. Entre em [github.com](https://github.com) com a sua conta.
2. Clique em **New repository** (novo repositório).
3. Dê um nome, por exemplo `rta-pontos-comerciais`, deixe **Public** e clique em **Create repository**.
   - Não marque a opção de criar README, para o repositório começar vazio.

### 2. Enviar os arquivos
1. Descompacte o arquivo `rta-github.zip` no seu computador.
2. No repositório criado, clique em **uploading an existing file** (ou **Add file → Upload files**).
3. Arraste **todo o conteúdo** da pasta descompactada (o `index.html` e as pastas `assets`, `data` e `admin`, além do `README.md` e do `.nojekyll`), **mantendo a estrutura de pastas** do jeito que está.
   - Importante: o `index.html` precisa ficar na raiz do repositório, e não dentro de outra pasta.
4. Clique em **Commit changes**.

### 3. Ativar o GitHub Pages
1. No repositório, vá em **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
3. Em **Branch**, escolha **main** e a pasta **/ (root)**. Clique em **Save**.
4. Aguarde alguns minutos. O endereço do site aparece nessa mesma tela, algo como:
   `https://SEU-USUARIO.github.io/rta-pontos-comerciais/`

### 4. Apontar o painel para o seu repositório
1. No repositório, abra o arquivo **`admin/config.yml`** e clique no lápis (editar).
2. Troque a linha:
   ```yaml
   repo: SEU-USUARIO/SEU-REPOSITORIO
   ```
   pelo seu usuário e repositório, por exemplo:
   ```yaml
   repo: maurofernandes/rta-pontos-comerciais
   ```
3. Clique em **Commit changes**.

### 5. Login do painel (autenticação com o GitHub)
O painel usa o **login da sua conta do GitHub** — só quem tem acesso ao repositório consegue entrar e salvar alterações. Visitantes veem apenas o site público.

Para esse login funcionar fora do Netlify, o Decap CMS precisa de um pequeno **serviço de autenticação (OAuth)** gratuito. O caminho mais usado:

1. Crie um **OAuth App** no GitHub: **Settings (da sua conta) → Developer settings → OAuth Apps → New OAuth App**.
   - **Homepage URL**: o endereço do seu site.
   - **Authorization callback URL**: o endereço do serviço de autenticação (passo 2) seguido de `/callback`.
2. Publique um serviço de autenticação pronto, por exemplo o **decap-cms-github-oauth** (roda grátis no Cloudflare Workers), informando o **Client ID** e o **Client Secret** do OAuth App criado.
3. No `admin/config.yml`, descomente as linhas `base_url` e `auth_endpoint` e coloque o endereço do seu serviço.

> Se preferir, peça ajuda nesta etapa: é a única parte técnica da publicação, feita uma única vez.

### 6. Usar o painel administrativo
1. Acesse `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/admin/`.
2. Entre com a sua conta do GitHub.
3. Em **Pontos comerciais**, você pode:
   - **Cadastrar** um ponto novo (botão de adicionar item na lista);
   - **Editar** valor, aluguel, área, faturamentos, funcionários e observações;
   - **Trocar as 2 fotos** (fachada e interior) — as fotos enviadas ficam guardadas em `assets/img/uploads`;
   - Marcar **Destaque na vitrine**, **Publicado no site** e a **Situação** (Disponível, Reservado, Vendido);
   - **Excluir** um ponto da lista.
4. Em **Configurações do site**, você edita nome, CRECI, e-mail, WhatsApp e o texto da seção Sobre.
5. Ao clicar em **Publish/Save**, a alteração é **gravada no repositório** e o site se atualiza sozinho em poucos minutos.

---

## Como funciona para o visitante

- Abertura cinematográfica que avança com a rolagem (fachada → vitrine → interior) e volta ao rolar para cima, no computador e no celular.
- Busca e filtros por texto, ramo, bairro/cidade, faixa de investimento e área, com ordenação.
- Cada ponto abre com galeria de 2 fotos e todos os números: valor, aluguel, área, faturamento diário e líquido e funcionários.
- Botões de **WhatsApp** já abrem com a mensagem preenchida (ramo, bairro e código do ponto).
- O **formulário de contato** também envia pelo WhatsApp: como o GitHub Pages não guarda envios de formulário, a mensagem chega direto no WhatsApp da RTA, sem ficar salva em lista nenhuma.

## Estrutura dos arquivos

```
index.html            → página principal do site
assets/css/style.css  → visual do site
assets/js/app.js      → busca, vitrine, detalhes e animação da abertura
assets/img/           → fotos dos pontos, da abertura e da seção Sobre
assets/img/uploads/   → fotos enviadas pelo painel administrativo
data/pontos.json      → os 48 pontos comerciais (editável pelo painel)
data/config.json      → dados do corretor e do site (editável pelo painel)
admin/index.html      → painel administrativo (Decap CMS)
admin/config.yml      → configuração do painel (troque o "repo:" aqui)
.nojekyll             → garante que o GitHub Pages sirva as pastas como estão
README.md             → este passo a passo
```

## Testar no seu computador antes de publicar

Não abra o `index.html` direto com dois cliques: o navegador pode bloquear a leitura dos dados (`data/pontos.json`) e a vitrine fica vazia. Use um servidor local:

- Com Python instalado, na pasta do site rode: `python -m http.server 8000`
- Depois abra no navegador: `http://localhost:8000`

Assim o site funciona igualzinho ao publicado. O painel `/admin` só funciona depois de publicado e configurado (passos 4 e 5).

## Observações

- Valores, aluguéis, áreas e faturamentos são os informados nos anúncios originais da RTA. O ponto código 671 estava com aluguel zero no anúncio, então aparece como "Não informado"; corrija pelo painel quando tiver o valor.
- Para trocar o WhatsApp que recebe os contatos, edite em **Configurações do site** no painel (campo "WhatsApp", só números com 55 e DDD).
