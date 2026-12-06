# SimulaComp — Front-end

Repositório Front-End do SimulaComp, plataforma para montar e baixar listas de exercícios de Computação. Desenvolvida para o Trabalho de Conclusão de Curso de Isabela Madureira Argolo na Universidade Estadual de Santa Cruz (UESC), no contexto da iniciativa de banco de questões da GERAC/PROGRAD.

## Funcionalidades

- Montagem de listas sem cadastro, com filtros de conteúdo, dificuldade, tipo de resposta e fonte.
- Conferência, remoção de questões e restauração da seleção original.
- Visualização das questões e download das listas.
- Submissão de questões e correção por link enviado ao colaborador.
- Área administrativa para revisão de submissões, gestão do acervo e relatórios.

## Tecnologias

React 18, Vite 6, JavaScript, CSS, React Router e Axios.

## Executar localmente

Utilize Node.js 24 e npm. O [back-end](https://github.com/bela-mad/banco-de-questoes) precisa estar em execução.

```bash
git clone https://github.com/bela-mad/banco-de-questoes-front.git
cd banco-de-questoes-front
npm ci
```

Crie um arquivo `.env` na raiz:

```dotenv
VITE_API_URL=http://localhost:3000
VITE_PORT=5173
```

No `.env` do back-end, configure `CORS_ORIGINS=http://localhost:5173`. Se usar outra porta para a API, ajuste `VITE_API_URL`.

```bash
npm run dev
```

Acesse `http://localhost:5173`.

Para gerar a versão de produção, execute `npm run build`. Os arquivos serão criados em `dist/`.
