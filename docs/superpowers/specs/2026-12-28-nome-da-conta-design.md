# Nome da conta — desenho (aprovado em 2026-12-28)

**Intenção:** reconhecer a conta pelo nome na hora de selecioná-la, sem depender só do número.

**Objetivos**
- Campo "Nome da conta" no formulário, opcional, até 40 caracteres.
- Dropdown da Perfomance: com nome, `nome · número`; sem nome, `número · tipo` (como hoje).

**Propostas aceitas junto**
- Card da tela Conta: nome em destaque e número menor ao lado.
- Plano e impressão do Plano: o nome, ou o número quando não houver nome.

**Fora do escopo:** nome obrigatório, nome único, ordenar contas por nome, outros dropdowns (só existe o da Perfomance).

**Restrições**
- O número continua obrigatório.
- A migração `0010` precisa estar aplicada no Supabase antes do deploy.
- Atualizar a seção `contas` do CLAUDE.md.

**Abordagens:** uma só faz sentido — coluna `nome text null` em `contas`, com `check` de 1–40 caracteres; vazio grava `null`. Reaproveitar `numero` para guardar o nome misturaria identificador e apelido e não permitiria mostrar os dois.

**Fica a cargo de quem implementa:** onde colocar a função de rótulo e os detalhes de layout.
