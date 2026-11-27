# recompensasoma

Proposta da Central de Recompensas: PRD, fluxo de hoje, fluxo proposto, conceito navegável e justificativa de UX, em uma única página.

Conceito para discussão. Os dados das telas são de exemplo.

## Como editar

Edite os arquivos em `src/` e gere a página:

```bash
python3 src/build.py
```

O resultado é o `index.html` da raiz, que é o arquivo publicado.

| Arquivo | O que guarda |
|---|---|
| `src/central.html` | Conteúdo, estilos da página e comportamento do conceito |
| `src/base.css` | Estrutura compartilhada |
| `src/campana-tokens.css` | Tokens do Campana, o design system da So+ma (gerado de `tokens.json`) |

## Design

A página segue o Campana: Lexend, cores por papel, grade de 4 px, escala de texto de 12 a 32 px, superfícies sem sombra, um botão principal por tela e status sempre com ícone e palavra.

Peças novas, que o sistema ainda não tem:

| Peça | Tarefa | Por que não coube no que existe | Origem |
|---|---|---|---|
| `##MedidorDeEstoque##` | Mostrar unidades disponíveis, a distribuir e o mínimo | `Progress` não marca mínimo nem unidades | Conceito da Central |
| `##Bilhete##` | Destacar objetos de recompensa (resumo, alerta, revisão) | `Card` não tem canhoto com ação | Conceito da Central |
| `##CarimboDeDor##` | Ligar cada dor ao fluxo, ao requisito e à tela | `Badge` é de estado, não de referência | PRD |
| `##FluxoEmRaias##` | Desenhar o processo por responsável | Não há diagrama no sistema | Apresentação do processo |
| `##ContaDeCadastros##` | Comparar o volume de cadastros por número de programas | Usa número de 96 px, acima da escala | Apresentação do problema |

Ícones de status baseados no [Lucide](https://lucide.dev) (licença ISC).
