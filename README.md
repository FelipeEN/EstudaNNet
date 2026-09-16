# Voz da Sala

Projeto organizado em HTML, CSS e JavaScript modular.

## Estrutura

- `index.html` — estrutura das telas
- `css/style.css` — estilos gerais
- `css/animations.css` — animações
- `js/main.js` — ponto de entrada
- `js/config/turmas.js` — configuração das turmas
- `js/data/dataService.js` — acesso aos dados
- `js/pages/student.js` — funcionalidades do aluno
- `js/pages/teacher.js` — funcionalidades do professor
- `js/pages/navigation.js` — navegação entre telas
- `js/components/status.js` — mensagens de status
- `js/components/feedbackCard.js` — cards de dificuldades
- `js/utils/helpers.js` — funções auxiliares

## Observação

O projeto mantém a integração com `window.dataSdk` que existia no código original. Os scripts externos do Canva/Tailwind/Lucide devem continuar disponíveis no ambiente onde o projeto original era executado.
