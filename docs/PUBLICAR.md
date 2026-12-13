# Publicar o sistema (dá para fazer pelo celular)

## Central gratuita: Render + Supabase (recomendado)

A central é o servidor e o banco de dados que todos os computadores usam. Fica na nuvem, de graça, sem PC
ligado e sem cartão.

**1. Banco de dados — Supabase (gratuito)**
1. Entre em <https://supabase.com> → **Start your project** → entre com o GitHub ou e-mail.
2. **New project** → nome `itcomtech-estoque` → crie uma senha forte para o banco (guarde) → região **South America (São Paulo)** → **Create**.
3. Quando terminar, clique em **Connect** (topo) → aba **Connection string** → escolha **Session pooler**.
4. Copie o endereço (começa com `postgresql://postgres.`) e troque `[YOUR-PASSWORD]` pela senha do passo 2.
   Esse é o `DATABASE_URL`.

**2. Servidor — Render (gratuito)**
1. Entre em <https://render.com> com a conta do GitHub que tem este repositório.
2. **New → Blueprint** → escolha o repositório `OptimizerWebsiteWolks` → o Render lê o arquivo `render.yaml`.
3. Preencha:
   - `DATABASE_URL`: o endereço do Supabase;
   - `BOOTSTRAP_ADMIN_PASSWORD`: a senha do usuário **admin** (mín. 10 caracteres, letras e números, **sem** a palavra "admin");
   - só isso. Bling, e-mail e IA ficam para depois (Render › serviço › **Environment**).
   A central começa em **modo demonstração** (produtos fictícios) para testar sem o Bling. Os usuários da
   demonstração (`admin`, `gestor`, `ana`, `bruno`) usam a mesma senha do `BOOTSTRAP_ADMIN_PASSWORD`.
4. **Apply**. Em alguns minutos a central fica no ar em `https://itcomtech-estoque.onrender.com` (ou parecido — o endereço aparece no painel).
5. **Quando tiver acesso ao Bling:** em Render › **Environment** adicione `BLING_CLIENT_ID`, `BLING_CLIENT_SECRET` e
   `BLING_REDIRECT_URI` (= `https://SEU-ENDERECO.onrender.com/api/bling/callback`), atualize o mesmo link no app do
   Bling (developers.bling.com.br) e, no sistema, **Administração › Integração Bling › Usar Bling real** (os dados
   fictícios são apagados) → **Conectar ao Bling**.
6. **Cadastro da equipe sem e-mail configurado:** crie os usuários em **Administração › Usuários** (o "Criar conta"
   depende do envio do código por e-mail).

**Sem "dormir":** no plano gratuito o Render desliga o serviço após 15 min sem acesso. A própria central se chama
a cada 10 min e fica sempre acordada (para desligar isso: variável `KEEP_ALIVE=false`).

**Primeiro acesso:** entre como `admin`, ative a verificação em duas etapas, conecte o Bling em
**Administração › Integração Bling** e confira as **Regras de situação**.

---

## Aplicativo de Windows (instalador)

O arquivo `ITCOMTECH-Estoque-Instalador-<versão>.exe` instala o sistema de verdade: em "Arquivos de Programas"
(ou na pasta do usuário, se ele não for administrador do PC), com atalho no menu Iniciar e na área de trabalho e
desinstalador em **Configurações › Aplicativos**. O app abre a central numa janela própria, com a abertura animada.

- **Distribuir:** mande o instalador para a equipe (WhatsApp, Google Drive…). Cada pessoa instala, clica em
  **Criar conta** (ou entra com o usuário criado pelo administrador) e pronto.
- **Endereço da central:** já vem gravado no instalador. Se mudar, na tela "Não foi possível conectar" use
  **Alterar endereço da central** (ou `Ctrl+Shift+S`).
- **Atualizações:** telas e funções novas chegam sozinhas, porque o app abre a central. Só é preciso reinstalar
  quando o próprio aplicativo mudar.
- **Windows SmartScreen:** como o instalador não tem certificado digital pago, o Windows pode mostrar
  "O Windows protegeu o computador" → clique em **Mais informações › Executar assim mesmo**.
- **Gerar de novo** (com outro endereço): edite `serverUrl` em `desktop/package.json` e rode
  `cd desktop && npm install && npm run dist` — o instalador sai em `desktop/release/`.

---

## Alternativa paga — Railway (não "dorme" e o banco fica junto)

Custo: teste grátis com crédito inicial; depois, plano Hobby (~US$ 5/mês, que já inclui US$ 5 de uso —
um sistema deste porte costuma caber nesse valor). Confira em railway.com/pricing.

1. Acesse **railway.com** → *Login* com a conta **GitHub**.
2. **New Project** → **Deploy from GitHub repo** → escolha `optimizerwebsitewolks`.
3. Abra o serviço criado → **Settings**:
   - **Source › Branch**: `claude/great-gates-t0hp3w` (ou `main`, depois de juntar o código);
   - **Source › Root Directory**: deixe vazio (o sistema está na raiz do repositório);
   - **Networking › Generate Domain** (cria o endereço público).
4. No projeto: **+ Create** (ou *New*) → **Database** → **PostgreSQL**.
5. No serviço do app → **Variables** → adicione:

   | Variável | Valor |
   |---|---|
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (o Railway sugere ao digitar) |
   | `NODE_ENV` | `production` |
   | `TOKEN_ENCRYPTION_KEY` | uma frase secreta qualquer com **32 ou mais caracteres** (guarde-a) |
   | `BOOTSTRAP_ADMIN_USERNAME` | `admin` |
   | `BOOTSTRAP_ADMIN_PASSWORD` | sua senha (mín. 10 caracteres, letras e números) |
   | `SEED_DEMO_IF_EMPTY` | `true` (dados fictícios para conhecer o app; depois mude para `false`) |
   | `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai` (opcional) |
   | `AI_MODEL` | `gemini-flash-lite-latest` (opcional) |
   | `AI_API_KEY` | chave do Google Gemini (opcional) |

6. **Deploy**. Quando ficar verde, abra o endereço gerado e entre com `admin` + sua senha.

O arquivo `railway.json` já define build, início e verificação de saúde.

---

## Alternativa antiga — Render + Neon (o Neon gratuito tem limite de horas por mês; prefira o Supabase acima)

Hospedagem: **Render** (servidor, plano gratuito) + **Neon** (banco PostgreSQL, plano gratuito).

> Limitação do plano gratuito do Render: depois de 15 minutos sem uso o servidor "dorme" e o
> primeiro acesso seguinte demora cerca de 1 minuto. Enquanto dorme, a sincronização com o Bling
> fica parada (ela volta ao acordar). Para uso diário da equipe, o plano pago mais simples resolve.

## 1. Banco de dados (Neon)
1. Acesse **neon.tech** → *Sign up* (pode entrar com a conta Google ou GitHub).
2. Crie um projeto (região: São Paulo, se houver; senão a mais próxima).
3. Em *Connection string*, copie o endereço que começa com `postgresql://…` (deve terminar com `sslmode=require`).

## 2. Servidor (Render)
1. Acesse **render.com** → *Sign up* com a conta **GitHub** (a mesma do repositório).
2. *New* → **Blueprint** → escolha o repositório `optimizerwebsitewolks` e o branch com o código.
3. O Render lê o arquivo `render.yaml` e pede:
   - `DATABASE_URL` → cole o endereço do Neon;
   - `BOOTSTRAP_ADMIN_PASSWORD` → crie uma senha forte (mín. 10 caracteres, letras e números);
   - `AI_API_KEY` → chave do Google Gemini (opcional; sem ela o chat usa o interpretador local).
4. *Apply* e aguarde o build (alguns minutos).
5. O endereço fica como `https://itcomtech-estoque.onrender.com` (ou parecido).

## 3. Primeiro acesso
- Usuário `admin` + a senha escolhida. Os usuários da demonstração (`gestor`, `ana`, `bruno`) usam a mesma senha.
- A faixa amarela indica dados fictícios. Para usar o Bling real: *Administração › Integração Bling*.
- Depois de configurar a empresa de verdade, mude `SEED_DEMO_IF_EMPTY` para `false` no Render.

## 4. Instalar no celular
- **Android (Chrome):** abra o endereço → ⋮ → **Instalar app**.
- **iPhone (Safari):** abra o endereço → Compartilhar → **Adicionar à Tela de Início**.

### APK (opcional)
Com o sistema publicado, o site **pwabuilder.com** gera um pacote Android (APK/AAB) a partir do
endereço, sem programar. Na prática ele abre o mesmo sistema; a instalação pelo Chrome já tem o mesmo efeito.

---

## "Criar conta" com código por e-mail (Brevo, gratuito)

O Railway bloqueia envio de e-mail por SMTP fora do plano Pro, por isso o sistema envia pela API do Brevo
(grátis até 300 e-mails por dia).

1. Crie a conta em **brevo.com** (plano Free).
2. **Senders, Domains & Dedicated IPs › Senders › Add a sender**: cadastre o e-mail remetente
   (ex.: o e-mail da empresa) e confirme pelo link que o Brevo envia para ele.
3. **SMTP & API › API Keys › Generate a new API key** e copie a chave (começa com `xkeysib-`).
4. No Railway, em **Variables**, adicione:

   | Variável | Valor |
   |---|---|
   | `EMAIL_PROVIDER` | `brevo` |
   | `EMAIL_FROM` | o e-mail remetente confirmado no passo 2 |
   | `EMAIL_FROM_NAME` | `ITCOMTECH Estoque` |
   | `BREVO_API_KEY` | a chave do passo 3 |

5. Deploy. O link **"Criar conta"** aparece na tela de login.

Regras (em *Administração › Parâmetros*): cadastro ligado/desligado, aprovação obrigatória do administrador
(padrão: ligada) e domínios de e-mail permitidos (ex.: `itcomtech.com.br`). Cadastros pendentes aparecem em
*Administração › Usuários* e como alerta.

### Alternativa sem telefone: enviar pelo próprio Gmail (Google Apps Script, gratuito)

Limite: ~100 e-mails por dia (conta Gmail comum). Os e-mails saem do seu Gmail, o que ajuda a não cair no spam.

1. Acesse **script.google.com** (no celular, use o Chrome em *Versão para computador*) → **Novo projeto**.
2. Apague o conteúdo e cole o código de `docs/gmail-apps-script.gs`.
3. Troque `TROQUE-POR-UMA-SENHA-LONGA` por uma senha longa só sua e salve (ícone de disquete).
4. **Implantar › Nova implantação** → engrenagem → **App da Web** →
   *Executar como*: **Eu** · *Quem pode acessar*: **Qualquer pessoa** → **Implantar**.
5. Autorize (**Avançado › Acessar projeto (não seguro)** é normal para scripts próprios) e copie a **URL do app da Web** (termina em `/exec`).
6. No Railway, em **Variables**:

   | Variável | Valor |
   |---|---|
   | `EMAIL_PROVIDER` | `gmail_script` |
   | `GMAIL_SCRIPT_URL` | a URL do passo 5 |
   | `GMAIL_SCRIPT_SECRET` | a mesma senha do passo 3 |
   | `EMAIL_FROM_NAME` | `ITCOMTECH Estoque` |

## Bot de WhatsApp (API oficial da Meta)

O bot usa a **API oficial do WhatsApp Business (Cloud API)**. Ele precisa de **um número só dele**: o WhatsApp
de atendimento aos clientes e o grupo interno continuam como estão, sem nenhuma interferência.

**Como o bot funciona**
- O número de quem manda a mensagem é o login. Só números cadastrados em **Administração › Usuários › WhatsApp**
  são atendidos. Número desconhecido não recebe resposta nenhuma (nem "lido").
- Cada colaborador vê só o que é seu, igual ao site: um vendedor não vê clientes, reservas nem pedidos de outro.
- Funções: consultar produto (disponível para venda), listas de disponíveis/sem estoque, meus pedidos em aberto,
  reservas (fazer, ver, renovar, cancelar), solicitações de compra e, para gestores, aprovar reservas e atualizar compras.
- Nada é alterado no Bling.

**1. Número**: um chip pré-pago ou um fixo da empresa que **não** esteja em uso no WhatsApp.
Enquanto não tiver, use o número de teste gratuito que a Meta oferece (passo 3), que atende até 5 celulares cadastrados.

**2. Conta e app na Meta**
1. Entre em <https://business.facebook.com> com a conta da empresa (a mesma do WhatsApp de atendimento pode ser usada;
   o número do bot será outro).
2. Em <https://developers.facebook.com/apps>, **Criar app** → tipo **Empresa** → vincule ao portfólio da ITCOMTECH.
3. No app, adicione o produto **WhatsApp** → **Configuração da API**.

**3. Número e token**
1. Em **Configuração da API**, use o número de teste ou **Adicionar número de telefone** (o número do bot; a Meta confirma por SMS ou ligação).
2. Copie o **Identificador do número de telefone** → variável `WHATSAPP_PHONE_NUMBER_ID`.
3. Token permanente: **Configurações do negócio › Usuários do sistema** → criar (Admin) → **Gerar token** para o app,
   com as permissões `whatsapp_business_messaging` e `whatsapp_business_management` → variável `WHATSAPP_TOKEN`.
4. **Configurações do app › Básico › Chave secreta do app** → variável `WHATSAPP_APP_SECRET`.
5. Invente uma frase longa (ex.: `itcomtech-estoque-2026-xyz`) → variável `WHATSAPP_VERIFY_TOKEN`.

**4. Railway**: em **Variables**, crie as quatro variáveis acima e aguarde o novo deploy.

**5. Webhook**
1. No app da Meta: **WhatsApp › Configuração › Webhook › Editar**.
2. **URL de retorno**: a que aparece em **Administração › WhatsApp** no sistema (`https://SEU_DOMINIO/api/webhooks/whatsapp`).
3. **Token de verificação**: a mesma frase do `WHATSAPP_VERIFY_TOKEN` → **Verificar e salvar**.
4. Em **Campos do webhook**, assine **messages**.

**6. Cadastrar os números**: em **Administração › Usuários**, preencha o WhatsApp de cada colaborador (ex.: `(11) 98765-4321`).
Para gestores receberem os avisos de reservas e compras, cadastre o número deles também.

**7. Testar**: do celular cadastrado, mande "oi" para o número do bot. Deve chegar o menu com o seu nome.

**Avisos fora de 24 h (opcional)**: a Meta só deixa o bot iniciar conversa com quem falou com ele nas últimas 24 h.
Para os avisos ao gestor sempre chegarem, crie um modelo de mensagem do tipo **Utilidade**, em português, com um
único campo no corpo (`{{1}}`), e informe o nome dele em `WHATSAPP_NOTIFY_TEMPLATE`. Sem isso, o aviso também fica em **Alertas** no site.

**Custo**: conversas iniciadas pelo colaborador (ele pergunta, o bot responde) não são cobradas pela Meta.
