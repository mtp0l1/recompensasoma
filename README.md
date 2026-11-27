# recompensasoma

Proposta da Central de Recompensas: PRD, fluxo de hoje, fluxo proposto, conceito navegável e justificativa de UX, em uma única página.

Conceito para discussão. Os dados das telas são de exemplo.

## Como editar

Edite os arquivos em `src/` e gere a página:

```bash
python3 src/build.py
```

O resultado é o `index.html` da raiz, que é o arquivo publicado.

| Pasta ou arquivo | O que guarda |
|---|---|
| `src/app.js` | Conteúdo e comportamento, em React sem JSX |
| `src/layout.css` | Layout e as peças que o sistema não tem |
| `campana/` | Arquivos do Campana usados pela página: tokens, estilos, componentes, React e fontes |

## Design

A página é montada com os componentes do [Campana](https://p0-criticos-soma.vercel.app/design-system/#/), o design system da So+ma, lidos de `window.Soma`. Os arquivos em `campana/` são cópia da versão publicada em 27/11/2026. Para atualizar, copie de novo da pasta `assets/` do site do Campana.

Componentes usados: Header, PillTabs, SegmentedControl, Button, Card, Table, Badge, StatusChip, Message, Accordion, TextField, NativeSelect, Textarea, Input, Label, Checkbox, Sheet, AlertDialog, Progress e Icon.

Peças novas, que o sistema ainda não tem:

| Peça | Tarefa | Por que não coube no que existe | Origem |
|---|---|---|---|
| `##MedidorDeEstoque##` | Mostrar unidades disponíveis, a distribuir e o mínimo | `Progress` não marca mínimo nem unidades | Conceito da Central |
| `##FluxoEmRaias##` | Desenhar o processo por responsável | Não há diagrama no sistema | Apresentação do processo |
| `##ContaDeCadastros##` | Comparar o volume de cadastros por número de programas | Não há gráfico de unidades no sistema | Apresentação do problema |
