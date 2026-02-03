# Daily Diet API

API RESTful para controle de dieta diária, permitindo o gerenciamento de refeições e acompanhamento de métricas nutricionais.

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Fastify** - Framework web de alta performance
- **TypeScript** - Superset tipado do JavaScript
- **Knex.js** - Query builder SQL
- **SQLite** - Banco de dados
- **Zod** - Validação de schemas
- **Biome** - Linter e formatter

## 📋 Pré-requisitos

- Node.js 24.x ou superior
- npm ou pnpm

## 🔧 Instalação

1. Clone o repositório e instale as dependências:

```bash
npm install
```

2. Configure as variáveis de ambiente:

```bash
cp .env.example .env
```

3. Execute as migrations do banco de dados:

```bash
npm run knex -- migrate:latest
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O servidor estará rodando em `http://localhost:3333`

## 📝 Scripts Disponíveis

- `npm run dev` - Inicia o servidor em modo de desenvolvimento com hot reload
- `npm run build` - Compila o projeto para produção
- `npm run knex` - Executa comandos do Knex CLI
- `npm run lint` - Verifica problemas de linting
- `npm run format` - Formata o código
- `npm run check` - Verifica e corrige problemas automaticamente

## 🔐 Autenticação

A API utiliza **cookies** para autenticação. Ao criar um usuário, um cookie `sessionId` é automaticamente definido e deve ser enviado em todas as requisições subsequentes.

## 📚 Rotas da API

> **Base URL:** `/api`

### Usuários

#### `POST /api/users`
Cria um novo usuário e define o cookie de sessão.

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@example.com"
}
```

**Resposta:** `201 Created`

---

### Refeições

> **Nota:** Todas as rotas de refeições requerem autenticação via cookie.

#### `POST /api/meals`
Registra uma nova refeição.

**Body:**
```json
{
  "name": "Café da Manhã",
  "description": "Pão integral com ovo e café",
  "dateTime": "2026-02-03T08:00:00",
  "isOnDiet": true
}
```

**Resposta:** `201 Created`

---

#### `GET /api/meals`
Lista todas as refeições do usuário autenticado, ordenadas por data (mais recentes primeiro).

**Resposta:** `200 OK`
```json
{
  "meals": [
    {
      "id": "uuid",
      "name": "Café da Manhã",
      "description": "Pão integral com ovo e café",
      "date_time": "2026-02-03T08:00:00.000Z",
      "is_on_diet": 1,
      "created_at": "2026-02-03T11:00:00.000Z",
      "updated_at": "2026-02-03T11:00:00.000Z"
    }
  ]
}
```

---

#### `GET /api/meals/:id`
Retorna uma refeição específica do usuário.

**Parâmetros:**
- `id` - UUID da refeição

**Resposta:** `200 OK`
```json
{
  "meal": {
    "id": "uuid",
    "name": "Café da Manhã",
    "description": "Pão integral com ovo e café",
    "date_time": "2026-02-03T08:00:00.000Z",
    "is_on_diet": 1,
    "created_at": "2026-02-03T11:00:00.000Z",
    "updated_at": "2026-02-03T11:00:00.000Z"
  }
}
```

---

#### `PUT /api/meals/:id`
Atualiza uma refeição existente. Todos os campos são opcionais.

**Parâmetros:**
- `id` - UUID da refeição

**Body:**
```json
{
  "name": "Café da Manhã Reforçado",
  "description": "Pão integral com ovo, café e frutas",
  "dateTime": "2026-02-03T08:30:00",
  "isOnDiet": true
}
```

**Resposta:** `204 No Content`

---

#### `DELETE /api/meals/:id`
Remove uma refeição.

**Parâmetros:**
- `id` - UUID da refeição

**Resposta:** `204 No Content`

---

#### `GET /api/meals/metrics`
Retorna as métricas do usuário.

**Resposta:** `200 OK`
```json
{
  "totalMeals": 10,
  "totalMealsOnDiet": 8,
  "totalMealsOffDiet": 2,
  "bestSequenceOnDiet": 5
}
```

**Métricas:**
- `totalMeals` - Total de refeições registradas
- `totalMealsOnDiet` - Total de refeições dentro da dieta
- `totalMealsOffDiet` - Total de refeições fora da dieta
- `bestSequenceOnDiet` - Melhor sequência consecutiva de refeições dentro da dieta

## 🗄️ Estrutura do Banco de Dados

### Tabela `users`
- `id` - UUID (PK)
- `name` - String
- `email` - String (unique)
- `session_id` - UUID (indexed)
- `created_at` - Timestamp

### Tabela `meals`
- `id` - UUID (PK)
- `user_id` - UUID (FK → users.id, CASCADE)
- `name` - String
- `description` - Text
- `date_time` - Timestamp
- `is_on_diet` - Boolean
- `created_at` - Timestamp
- `updated_at` - Timestamp

## 🔒 Regras de Negócio

- ✅ Usuários são identificados por cookies de sessão
- ✅ Cada refeição pertence a um único usuário
- ✅ Usuários só podem visualizar, editar e deletar suas próprias refeições
- ✅ A melhor sequência é calculada com base na ordem cronológica das refeições
- ✅ Ao deletar um usuário, todas as suas refeições são removidas (CASCADE)

## 📦 Estrutura do Projeto

```
daily-diet-api/
├── db/
│   └── migrations/          # Migrations do banco de dados
├── src/
│   ├── env/                 # Validação de variáveis de ambiente
│   ├── middlewares/         # Middlewares da aplicação
│   ├── routes/              # Rotas da API
│   ├── app.ts               # Configuração do Fastify
│   ├── database.ts          # Configuração do Knex
│   └── server.ts            # Inicialização do servidor
├── .env                     # Variáveis de ambiente
├── .env.example             # Exemplo de variáveis de ambiente
├── biome.json               # Configuração do Biome
├── knexfile.ts              # Configuração do Knex
├── package.json             # Dependências do projeto
└── tsconfig.json            # Configuração do TypeScript
```

## 🧪 Testando a API

Você pode testar a API usando o arquivo `openapi.json` incluído no projeto com ferramentas como:
- [Swagger UI](https://swagger.io/tools/swagger-ui/)
- [Postman](https://www.postman.com/)
- [Insomnia](https://insomnia.rest/)
- [Bruno](https://www.usebruno.com/)

Ou use curl:

```bash
# Criar usuário
curl -X POST http://localhost:3333/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "João Silva", "email": "joao@example.com"}' \
  -c cookies.txt

# Criar refeição
curl -X POST http://localhost:3333/api/meals \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Almoço",
    "description": "Arroz, feijão e salada",
    "dateTime": "2026-02-03T12:00:00",
    "isOnDiet": true
  }'

# Listar refeições
curl http://localhost:3333/api/meals -b cookies.txt

# Ver métricas
curl http://localhost:3333/api/meals/metrics -b cookies.txt
```

## 📄 Licença

ISC
