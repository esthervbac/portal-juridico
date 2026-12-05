# ⚖️ Valentim Advocacia — Portal de Acompanhamento Processual (RJ)

Aplicação web full-stack desenvolvida para escritórios de advocacia acompanharem e compartilharem o andamento de processos judiciais do Rio de Janeiro (**TJRJ**, **TRT1** e **TRF2**) com seus clientes de forma clara, responsiva e acessível.

O sistema integra a **API Pública do DataJud (CNJ)** para sincronização automática das movimentações oficiais do tribunal e oferece um painel administrativo para que a equipe jurídica publique notas explicativas em linguagem simples.

Acessar: https://frontend-eta-pearl-42.vercel.app/

---

## ✨ Funcionalidades Principais

### Área do Cliente (`/cliente`)

- **Login flexível:** Acesso via **e-mail ou CPF** e senha.
- **Meus Processos:** Listagem isolada exclusivamente dos processos vinculados ao CPF/ID do cliente autenticado.
- **Timeline Processual:** Exibição cronológica das movimentações oficiais sincronizadas com o tribunal.
- **Atualizações do Escritório:** Destaques visuais com notas explicativas redigidas pelo advogado responsável.
- **Design Mobile-First:** Navegação adaptativa com drawer lateral em dispositivos móveis e tablets.

### Painel do Escritório (`/escritorio`)

- **Dashboard:** Visão consolidada de clientes cadastrados, processos ativos e atualizações recentes.
- **Gestão de Clientes:** Cadastro de novos clientes com geração de credenciais de acesso.
- **Cadastro Inteligente de Processos:** Identificação automática do tribunal a partir da numeração única padrão CNJ (`8.19` $\rightarrow$ TJRJ, `5.01` $\rightarrow$ TRT1, `4.02` $\rightarrow$ TRF2) e importação inicial de dados via DataJud.
- **Sincronização sob Demanda:** Botão para reconsultar movimentações atualizadas no CNJ a qualquer momento.
- **Publicação de Notas:** Adição de resumos e orientações personalizadas em cada processo.

---

## 🛠️ Stack Tecnológica

### Backend (`backend/`)

- **Runtime & Framework:** Node.js, Express, TypeScript
- **Banco de Dados:** MongoDB Atlas com Mongoose ODM
- **Autenticação & Segurança:** JWT (`jsonwebtoken`), criptografia de senhas (`bcryptjs`), controle de acesso baseado em perfis (`ADMIN` vs. `CLIENT`) e CORS configurado
- **Integração Externa:** API Pública do DataJud (Conselho Nacional de Justiça — CNJ)

### Frontend (`frontend/`)

- **Framework:** Next.js (App Router), React, TypeScript
- **Estilização & Ícones:** Tailwind CSS, Lucide React
- **Roteamento & Proteção:** Route Groups (`(auth)`, `(client)`, `(office)`), Middleware de sessão via cookies e Boundaries de `Suspense`

---

## 📁 Estrutura do Monorepo

```text
portal-juridico-rj/
├── backend/                  # API REST Node.js + Express + Mongoose
│   ├── src/
│   │   ├── config/           # Conexão com MongoDB Atlas
│   │   ├── middlewares/      # Autenticação JWT e verificação de perfil ADMIN
│   │   ├── models/           # Schemas User, Lawsuit e LawyerNote
│   │   ├── routes/           # Rotas /auth, /office e /client
│   │   ├── services/         # Integração com a API Pública do DataJud (CNJ)
│   │   ├── seed.ts           # Script de população inicial do banco
│   │   └── server.ts         # Ponto de entrada da API
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
└── frontend/                 # Aplicação Web Next.js + Tailwind CSS
    ├── src/
    │   ├── app/
    │   │   ├── (auth)/       # Tela de login (/login)
    │   │   ├── (client)/     # Área do cliente (/cliente/processos)
    │   │   ├── (office)/     # Painel do escritório (/escritorio/*)
    │   │   ├── globals.css
    │   │   ├── icon.svg      # Favicon institucional
    │   │   └── layout.tsx
    │   ├── components/       # PortalShell, LawsuitTimeline e StatusBadge
    │   ├── services/         # Cliente HTTP (apiFetch) e gestão de sessão
    │   ├── types/            # Interfaces TypeScript do domínio jurídico
    │   └── middleware.ts     # Proteção de rotas privadas
    └── package.json
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos

- **Node.js** 20+ instalado
- Conta gratuita no **MongoDB Atlas** (ou instância MongoDB local)
- Chave pública da **API do DataJud (CNJ)** disponível na [Wiki Oficial do DataJud](https://datajud-wiki.cnj.jus.br/api-publica/acesso/) _(opcional — o sistema possui fallback caso a variável esteja vazia)_

---

### 1. Configurando e Iniciando o Backend

```bash
cd backend
npm install
```

Crie um arquivo `.env` na pasta `backend/` com as variáveis abaixo:

```env
PORT=4000
MONGODB_URI=mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/portal_juridico?retryWrites=true&w=majority
JWT_SECRET=sua_chave_secreta_jwt
FRONTEND_URL=http://localhost:3000
DATAJUD_API_KEY=sua_chave_publica_datajud
```

Popule o banco de dados com os usuários e processo de exemplo e inicie o servidor:

```bash
npm run seed
npm run dev
```

A API estará disponível em `http://localhost:4000` (verifique em `http://localhost:4000/health`).

---

### 2. Configurando e Iniciando o Frontend

Em um segundo terminal, acesse a pasta `frontend/`:

```bash
cd frontend
npm install
```

Crie o arquivo `.env.local` na pasta `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Inicie a aplicação Next.js:

```bash
npm run dev
```

Acesse **`http://localhost:3000`** no navegador.

---

## 🔐 Credenciais de Demonstração (Seed)

O projeto conta com um script automatizado (`backend/src/seed.ts`) que limpa o banco de testes e cria um cenário inicial com um advogado administrador, um cliente e um processo modelo do **TJRJ** com movimentações e nota explicativa.

### Como gerar os dados iniciais

Com o `MONGODB_URI` configurado no arquivo `backend/.env`, execute dentro da pasta `backend/`:

```bash
npm run seed
```

> ⚠️ **Atenção:** O script executa `deleteMany({})` nas coleções `users`, `lawsuits` e `lawyernotes` antes de inserir os registros padrão. Utilize-o apenas em ambiente de desenvolvimento ou demonstração.

### Contas geradas automaticamente

| Perfil                 | E-mail / Identificador                            | Senha        | Rota de Destino         | Permissões                                                                   |
| :--------------------- | :------------------------------------------------ | :----------- | :---------------------- | :--------------------------------------------------------------------------- |
| **Advogado (`ADMIN`)** | `admin@escritorio.com.br`                         | `admin123`   | `/escritorio/dashboard` | Cadastrar clientes, vincular processos, sincronizar DataJud e publicar notas |
| **Cliente (`CLIENT`)** | `cliente@exemplo.com.br` _(ou CPF `55566677788`)_ | `cliente123` | `/cliente/processos`    | Visualizar exclusivamente seus próprios processos, notas e timeline          |

---

## 📡 Principais Endpoints da API

| Método         | Endpoint                         | Perfil      | Descrição                                                       |
| :------------- | :------------------------------- | :---------- | :-------------------------------------------------------------- |
| `POST`         | `/api/auth/login`                | Público     | Autentica usuário por e-mail ou CPF e retorna token JWT         |
| `GET`          | `/api/auth/me`                   | Autenticado | Retorna dados do usuário logado                                 |
| `GET`          | `/api/office/stats`              | `ADMIN`     | Métricas gerais do escritório e processos recentes              |
| `GET` / `POST` | `/api/office/clients`            | `ADMIN`     | Lista ou cadastra clientes                                      |
| `GET` / `POST` | `/api/office/lawsuits`           | `ADMIN`     | Lista ou cadastra processos vinculados a clientes               |
| `POST`         | `/api/office/lawsuits/:id/notes` | `ADMIN`     | Publica nota explicativa em linguagem simples                   |
| `POST`         | `/api/office/lawsuits/:id/sync`  | `ADMIN`     | Sincroniza movimentações com o DataJud (CNJ)                    |
| `GET`          | `/api/client/lawsuits`           | `CLIENT`    | Lista os processos pertencentes ao cliente autenticado          |
| `GET`          | `/api/client/lawsuits/:id`       | `CLIENT`    | Detalhes, notas do escritório e timeline do processo            |
| `DELETE`       | `/api/office/clients/:id`        | `ADMIN`     | Exclui cliente e, em cascata, seus processos e notas vinculados |
| `DELETE`       | `/api/office/lawsuits/:id`       | `ADMIN`     | Exclui processo e suas notas explicativas vinculadas            |

---
