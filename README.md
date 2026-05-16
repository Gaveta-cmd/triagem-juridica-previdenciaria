# Triagem Jurídica Previdenciária com IA

Sistema de triagem automática de clientes para escritório de advocacia especializado em **Direito Previdenciário**. O cliente preenche um formulário em 3 etapas e a inteligência artificial analisa o caso, retornando viabilidade, documentos necessários, probabilidade de êxito e próximos passos.

> **100% gratuito** — utiliza modelos de linguagem gratuitos via [OpenRouter](https://openrouter.ai), sem necessidade de cartão de crédito.

---

## Sobre o Projeto

Este sistema automatiza a triagem inicial de clientes em escritórios jurídicos previdenciários. O advogado recebe em segundos uma análise técnica completa do caso, com base na legislação brasileira vigente (incluindo a Reforma da Previdência — EC 103/2019 — e entendimentos do STJ e STF), sem precisar analisar manualmente cada consulta inicial.

---

## Tecnologias Utilizadas

| Camada    | Tecnologia                                        |
|-----------|---------------------------------------------------|
| Frontend  | HTML5, CSS3, JavaScript puro                      |
| Backend   | Node.js + Express                                 |
| IA        | OpenRouter API (modelo gratuito)                  |
| Segurança | Proxy server — API key nunca exposta no cliente   |

---

## Estrutura de Arquivos

```
triagem-juridica-previdenciaria/
├── backend/
│   ├── server.js        ← Servidor Express + proxy para a API do OpenRouter
│   └── package.json     ← Dependências: express, cors, dotenv, node-fetch
├── frontend/
│   ├── index.html       ← Formulário em 3 etapas com barra de progresso
│   ├── style.css        ← Design profissional com paleta azul-marinho
│   └── app.js           ← Navegação, validação, fetch e renderização de cards
├── .env.example         ← Modelo do arquivo de variáveis de ambiente
├── .gitignore
└── README.md
```

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) versão 18 ou superior
- Chave gratuita da API do OpenRouter (instruções abaixo)

---

## Como Obter a Chave Gratuita do OpenRouter

1. Acesse **https://openrouter.ai**
2. Clique em **"Sign In"** e crie uma conta gratuita
3. Vá em **"Keys"** no menu lateral
4. Clique em **"Create Key"** e copie a chave gerada (começa com `sk-or-v1-...`)

Não é necessário cartão de crédito. Os modelos com `:free` no nome são completamente gratuitos.

---

## Como Instalar e Rodar

### 1. Clone o repositório

```bash
git clone https://github.com/Gaveta-cmd/triagem-juridica-previdenciaria.git
cd triagem-juridica-previdenciaria
```

### 2. Instale as dependências do backend

```bash
cd backend
npm install
```

### 3. Configure o arquivo `.env`

Na pasta `backend`, copie o arquivo de exemplo:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Mac/Linux
cp .env.example .env
```

Abra o `.env` e cole sua chave do OpenRouter:

```
OPENROUTER_API_KEY=sk-or-v1-...sua_chave_aqui
PORT=3001
```

> ⚠️ **Nunca suba o `.env` para o GitHub.** Ele já está no `.gitignore`.

### 4. Inicie o servidor backend

```bash
node server.js
```

Saída esperada:

```
✅ Servidor rodando em http://localhost:3001
   Endpoint: POST http://localhost:3001/api/analisar
```

### 5. Abra o frontend

Abra o arquivo `frontend/index.html` diretamente no navegador — dê dois cliques no arquivo ou use a extensão **Live Server** do VS Code.

---

## Como Funciona

```
Cliente preenche o formulário (3 etapas)
         ↓
frontend/app.js faz POST para /api/analisar
         ↓
backend/server.js monta o prompt especializado
         ↓
Modelo de IA analisa o caso via OpenRouter
         ↓
Retorna JSON com a análise completa
         ↓
frontend/app.js renderiza os resultados em cards
```

---

## Resultado da Análise

A IA retorna uma análise completa exibida em cards:

| Campo             | Descrição                                            |
|-------------------|------------------------------------------------------|
| `viabilidade`     | Alta / Média / Baixa / Necessita avaliação           |
| `tipo_acao`       | Ação previdenciária mais adequada ao caso            |
| `probabilidade`   | Percentual estimado de êxito                         |
| `documentos`      | Lista de documentos necessários                      |
| `prazo_estimado`  | Duração estimada do processo                         |
| `pontos_fortes`   | Fatores favoráveis ao cliente                        |
| `alertas`         | Riscos ou pontos de atenção                          |
| `proximos_passos` | 3 ações recomendadas em texto corrido                |
| `observacao`      | Observação técnica final para o advogado responsável |

---

## Segurança

A `OPENROUTER_API_KEY` **nunca é exposta no frontend**. Todas as chamadas à API passam pelo servidor Node.js, que lê a chave exclusivamente do arquivo `.env`. O frontend só conhece o endereço `http://localhost:3001`.

---

## Licença

Projeto de uso livre para fins educacionais e de portfólio.
