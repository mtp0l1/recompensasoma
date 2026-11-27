/* Central de Recompensas: página montada só com componentes do Campana (window.Soma).
   Sem JSX nem build de JS: h() é React.createElement. Peças que o sistema não tem estão marcadas com ##Nome##. */
(function () {
"use strict";
var h = React.createElement, F = React.Fragment, useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;
var S = window.Soma;
var Header = S.Header, ListRow = S.ListRow, PillTabs = S.PillTabs, SegmentedControl = S.SegmentedControl, Button = S.Button, Icon = S.Icon,
  Card = S.Card, CardHeader = S.CardHeader, CardTitle = S.CardTitle, CardContent = S.CardContent,
  Table = S.Table, THead = S.TableHeader, TBody = S.TableBody, TR = S.TableRow, TH = S.TableHead, TD = S.TableCell,
  Badge = S.Badge, StatusChip = S.StatusChip, Message = S.Message, EmptyState = S.EmptyState,
  Accordion = S.Accordion, AccItem = S.AccordionItem, AccTrigger = S.AccordionTrigger, AccContent = S.AccordionContent,
  TextField = S.TextField, NativeSelect = S.NativeSelect, Textarea = S.Textarea, Input = S.Input, Label = S.Label, Checkbox = S.Checkbox,
  Sheet = S.Sheet, SheetContent = S.SheetContent, SheetTitle = S.SheetTitle, SheetDescription = S.SheetDescription,
  AlertDialog = S.AlertDialog, ADContent = S.AlertDialogContent, ADHeader = S.AlertDialogHeader, ADTitle = S.AlertDialogTitle,
  ADDescription = S.AlertDialogDescription, ADFooter = S.AlertDialogFooter, ADAction = S.AlertDialogAction, ADCancel = S.AlertDialogCancel;

/* ---------- utilidades ---------- */
function cx() { return [].filter.call(arguments, Boolean).join(' '); }
function plural(n, s, p) { return n + ' ' + (n === 1 ? s : p); }
function useMedia(q) {
  var m = window.matchMedia(q), st = useState(m.matches), set = st[1];
  useEffect(function () { function on() { set(m.matches); } m.addEventListener('change', on); on(); return function () { m.removeEventListener('change', on); }; }, [q]);
  return st[0];
}
function T(tag, style, props) { var kids = [].slice.call(arguments, 3); var p = Object.assign({}, props); p.className = cx(style, p.className); return h.apply(null, [tag, p].concat(kids)); }
function P(text, props) { return T('p', 'body', props, text); }
function Muted(text, props) { return T('p', 'body-small muted', props, text); }
function H2(text, props) { return T('h2', 'screen-title', props, text); }
function H3(text, props) { return T('h3', 'section-title', props, text); }
function B(text) { return h('strong', null, text); }
function UL(items) { return h('ul', { className: 'body list' }, items.map(function (i, k) { return h('li', { key: k }, i); })); }
function OL(items) { return h('ol', { className: 'body list' }, items.map(function (i, k) { return h('li', { key: k }, i); })); }
/* Table do Campana: cabeçalho + linhas; a moldura rola e recebe foco pelo teclado */
function DataTable(props) {
  return h(Table, { 'aria-label': props.label },
    h(THead, null, h(TR, null, props.head.map(function (c, i) { return h(TH, { key: i, scope: 'col', className: (props.right || []).indexOf(i) > -1 ? 'num' : undefined }, c); }))),
    h(TBody, null, props.rows.map(function (r, k) {
      return h(TR, { key: r.key || k, id: r.id, 'data-state': r.selected ? 'selected' : undefined, tabIndex: r.selected ? -1 : undefined },
        r.cells.map(function (c, i) { return h(TD, { key: i, className: (props.right || []).indexOf(i) > -1 ? 'num' : undefined }, c); }));
    })));
}
/* ##CarimboDeDor## é um Badge do Campana com o número da dor; o mesmo número liga fluxo, requisito e tela */
function Pain(n) { return h(Badge, { key: n, tone: 'negative', 'aria-label': 'Dor ' + n }, String(n)); }
function Pains(list) { return h('span', { className: 'row tight' }, list.map(Pain)); }
var PAIN_NAMES = ['Retrabalho', 'Conflito', 'Alerta no lugar errado', 'Custo invisível', 'Dependência'];

/* ================= PRD ================= */
var REQS = [
  ['R1', [B('Catálogo único'), ' (parceiro, tipo, validade e regras)'], [1], 'Salva uma vez e vale para qualquer programa', 'entrada'],
  ['R2', [B('Entrada de lote com custo unitário')], [1, 4], 'Duplicados e erros aparecem antes da entrada', 'entrada'],
  ['R3', [B('Distribuição por cota ou compartilhada')], [1], 'Todos os programas são definidos na mesma tela', 'distribuir'],
  ['R4', [B('Prévia e trava de saldo')], 'Evitar erro', 'Mostra o saldo final e não deixa ultrapassar', 'distribuir'],
  ['R5', [B('Mínimo e fila de alertas')], [3], 'Quem chega ao mínimo entra na fila', 'estoque'],
  ['R6', [B('Repor pelo alerta')], [3], 'Programa e recompensa vêm preenchidos; a quantidade sugerida é editável', 'estoque'],
  ['R7', [B('Um dono por recompensa')], [2], 'O cliente não edita o que a Soma administra', 'cliente'],
  ['R8', [B('Acesso por perfil, só do time Soma')], [5], 'Sem ativação manual a cada uso', null],
  ['R9', [B('Histórico')], [4], 'Mostra quem, quando e quanto', 'historico'],
  ['R10', [B('Devolver o não resgatado ao saldo')], 'Evitar erro', 'Corrige distribuição errada (viabilidade a confirmar)', 'historico'],
  ['R11', [B('Manter o pacote atual')], 'Continuidade', 'Mesma regra de limite para o cliente', 'distribuir']
];
var TERMS = [
  ['Recompensa', 'O benefício cadastrado. Ex.: cupom Shopee de R$ 10.'], ['Código e lote', 'Cada unidade resgatável; o lote é o que entra a cada compra.'],
  ['Saldo da Central', 'Códigos ainda sem programa.'], ['Estoque do programa', 'Códigos disponíveis para resgate nele.'],
  ['Distribuir e repor', 'Levar do saldo ao programa; repor é fazer isso a partir de um alerta.'], ['Cota ou compartilhado', 'Cada programa com sua quantidade, ou um estoque comum.'],
  ['Mínimo e alvo', 'O mínimo dispara o alerta; o alvo é a quantidade ideal (proposta).'], ['Pacote', 'Limite de recompensas contratado.']
];
function TermList() { return h('dl', { className: 'terms' }, TERMS.map(function (t) { return h('div', { key: t[0] }, h('dt', { className: 'label' }, t[0]), h('dd', { className: 'body-small muted' }, t[1])); })); }
var PRD_SECTIONS = [['problema', 'O problema'], ['objetivos', 'Objetivos e métricas'], ['proposta', 'Proposta e escopo'], ['requisitos', 'Requisitos'], ['tech', 'Caminho até Tecnologia'], ['perguntas', 'Perguntas, riscos e equipe']];

function Prd(props) {
  var narrow = useMedia('(max-width: 720px)');
  function why(r) { return Array.isArray(r) ? Pains(r) : h('span', null, r); }
  function see(view, id) { return view ? h(Button, { hierarchy: 'transparent', size: 'compact', className: 'see', 'aria-label': 'Ver ' + id + ' na tela', onClick: function () { props.onSee(view); } }, 'Ver na tela') : null; }
  function jump(id) { return function () { var el = document.getElementById(id); el.scrollIntoView({ block: 'start' }); el.focus({ preventScroll: true }); }; }
  return h('div', { className: 'prd' },
    h('div', { className: 'cover' }, T('h2', 'page-title', null, 'Gestão central de recompensas digitais'),
      h('dl', { className: 'meta' }, [['Data', '27/11/2026'], ['Autor', 'Matheus Policarpo'], ['Situação', 'Em revisão']].map(function (m) { return h('div', { key: m[0] }, h('dt', { className: 'caption muted' }, m[0]), h('dd', { className: 'label' }, m[1])); }))),
    h('div', { className: 'summary' },
      h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Resumo em 1 minuto')), h(CardContent, { className: 'stack' },
        T('p', 'subtitle regular', null, 'Levar o CBS (controle de benefícios) para o portal Soma Negócios como a ', B('Central de Recompensas'), ': cadastrar uma vez, distribuir aos programas e controlar o estoque em um só lugar.'),
        h('dl', { className: 'facts' }, [['Problema', 'A Soma vende gestão de recompensas, mas opera à mão: Excel e cadastro em cada sistema.'], ['Impacto', 'Cada programa novo repete o trabalho. Vender mais tende a exigir mais gente.'], ['Ganho esperado', 'Escala para vender, custos visíveis e um responsável por recompensa.']].map(function (f) { return h('div', { key: f[0] }, h('dt', { className: 'label' }, f[0]), h('dd', { className: 'body' }, f[1])); })))),
      h(Card, { variant: 'accent', className: 'decision' }, h(CardHeader, null, h(CardTitle, null, 'Decisão pedida')), h(CardContent, { className: 'stack' }, T('p', 'screen-title', null, 'Aprovar o diagnóstico técnico e prever a Central no plano do portal.'), Muted('A construção só começa com a viabilidade definida.')))),
    h('nav', { className: 'index stack', 'aria-labelledby': 'indice' }, h('p', { id: 'indice', className: 'subtitle' }, 'Neste documento'),
      h('ol', null, PRD_SECTIONS.map(function (s) { return h('li', { key: s[0] }, h(ListRow, { title: s[1], onClick: jump(s[0]) })); }))),

    h('section', { id: 'problema', tabIndex: -1 }, H2('O problema'), P('Soma e cliente administram o estoque no mesmo sistema, e a operação é manual.'),
      h(DataTable, { label: 'Como cada recompensa funciona hoje', head: ['Recompensa digital', 'Hoje', 'Limitação'], rows: [
        { cells: ['Cupom comprado (ex.: Shopee; fornecedores Carpe Diem e Smash)', 'Excel e cadastro ou planilha em cada sistema', B('Repete a cada programa')] },
        { cells: ['QR code de parceiro da Soma (ex.: Espaço Laser)', 'Estoque comum no CBS', B('Sem cota: leva quem resgata primeiro')] },
        { cells: ['Pacote com limite', 'Soma abastece o CBS; o cliente usa até o limite', B('Só um cliente usa')] }] }),
      H3('As 5 dores'),
      h(Card, null, h('ol', { className: 'pains' }, [
        'Cada compra é cadastrada em cada um dos cerca de 7 sistemas.', 'Dois administradores no sistema do cliente.', 'O aviso chega à Soma pelo sistema do cliente, com relatos de falha.', 'Quantidade e valor só no Excel.', 'Sem Tecnologia ativar o acesso, não há cadastro no CBS.'
      ].map(function (t, i) { return h('li', { key: i }, Pain(i + 1), h('span', { className: 'label' }, PAIN_NAMES[i]), h('span', { className: 'body' }, t)); }))),
      H3('Por que agora'),
      UL([['Com 10 recompensas diferentes, são ', B('70 cadastros'), ' nos 7 programas de hoje e ', B('1.000'), ' com os 100 que a Soma quer ter.'], 'O portal Soma Negócios está em construção: é a hora de levar o CBS junto.'])),

    h('section', { id: 'objetivos', tabIndex: -1 }, H2('Objetivos e métricas'),
      h('div', { className: 'two' },
        h(Card, null, h(CardHeader, null, h(CardTitle, null, 'De negócio')), h(CardContent, null, OL(['Vender mais gestão e pacotes.', 'Crescer em programas sem crescer a equipe na mesma proporção.', 'Saber custo e consumo por cliente.']))),
        h(Card, null, h(CardHeader, null, h(CardTitle, null, 'De experiência')), h(CardContent, null, OL(['Cadastrar uma vez.', 'Ter um responsável por recompensa.', 'Ver tudo o que precisa de ação em um lugar.', 'Impedir erros antes que aconteçam.', 'Operar sem depender de Tecnologia.'])))),
      H3('Métricas'),
      h(DataTable, { label: 'Métricas', head: ['Métrica', 'Hoje', 'Meta'], rows: [
        { cells: ['Sistemas acessados para distribuir uma compra', 'Até 7', B('1')] }, { cells: ['Cadastros de uma recompensa', '1 por programa', B('1 no total')] }, { cells: ['Pedidos a Tecnologia para usar o CBS', 'A cada uso', B('0')] }] }),
      T('p', 'body', null, B('A medir antes de definir meta:'), ' horas por mês, programas sem estoque e tempo entre alerta e reposição.'),
      h(Message, { tone: 'informative', title: 'Custo atual' }, 'Cadastros por mês × programas × minutos por cadastro ÷ 60 × custo da hora. Falta medir com a operação; “cadastros” inclui reposições.')),

    h('section', { id: 'proposta', tabIndex: -1 }, H2('Proposta e escopo'), T('p', 'display', null, 'Uma recompensa, um dono.'), P('A Soma administra na Central; o cliente, no próprio sistema. O resgate não muda.'),
      H3('Oportunidades'),
      UL([[B('Vender com escala:'), ' mais clientes sem novo trabalho manual para cada um.'], [B('Pacote como produto:'), ' limites como 5, 10 ou 100 recompensas.'], [B('Margem por cliente:'), ' preço baseado em custo e consumo.'], [B('Base pronta:'), ' o CBS já tem uma tela com os programas e as quantidades.'], [B('Cobrir ausências:'), ' outra pessoa autorizada consegue operar.']]),
      H3('Fases'),
      h('ol', { className: 'three phases' }, [
        ['Fase 0', 'Entender', 'Telas atuais, linha de base e diagnóstico técnico.', 'Avança quando', 'A viabilidade e o caminho técnico estiverem definidos.'],
        ['Fase 1', 'Central essencial', 'Requisitos R1 a R11.', 'Avança quando', 'Um piloto operar sem Excel e sem cadastrar no sistema do cliente.'],
        ['Fase 2', 'Escala e receita', 'R12: pacotes como produto. R13: custo e consumo por cliente, com exportação. R14: reposição automática.', 'Começa quando', 'A Fase 1 estiver em todos os programas.']
      ].map(function (f) { return h('li', { key: f[0] }, h(Card, { className: 'full' }, h(CardHeader, null, h(Badge, { tone: f[0] === 'Fase 0' ? 'brand' : 'neutral' }, f[0]), h(CardTitle, null, f[1])), h(CardContent, { className: 'stack' }, P(f[2]), Muted([B(f[3] + ': '), f[4]])))); })),
      H3('Fora do escopo'), P('Recompensas físicas e as do próprio cliente, o resgate do participante, o alerta usado pelo cliente e as travas de campanha (demanda separada).')),

    h('section', { id: 'requisitos', tabIndex: -1 }, H2('Requisitos'), P('Jornada em um só lugar:'),
      h('ol', { className: 'journey' }, ['Comprar', 'Dar entrada no lote', 'Distribuir', 'Acompanhar alertas', 'Repor'].map(function (j) { return h('li', { key: j }, h(Badge, { tone: 'neutral' }, j)); })),
      h('div', { className: 'no-print' }, h(Accordion, { type: 'single', collapsible: true }, h(AccItem, { value: 't' }, h(AccTrigger, null, 'Termos usados'), h(AccContent, null, h(TermList))))),
      h('div', { className: 'only-print' }, H3('Termos usados'), h(TermList)),
      H3('Fase 1'),
      narrow
        ? h('div', { className: 'stack' }, REQS.map(function (r) { return h(Card, { key: r[0], id: 'req-' + r[0], tabIndex: -1, variant: props.hit === r[0] ? 'accent' : 'outline' }, h(CardContent, { className: 'stack tight' }, h('div', { className: 'row' }, h(Badge, { tone: 'informative' }, r[0]), why(r[2])), P(r[1]), Muted(r[3]), see(r[4], r[0]))); }))
        : h(DataTable, { label: 'Requisitos da Fase 1', head: ['ID', 'Requisito', 'Dor', 'Pronto quando'], rows: REQS.map(function (r) { return { key: r[0], id: 'req-' + r[0], selected: props.hit === r[0], cells: [h(Badge, { tone: 'informative' }, r[0]), h('span', null, r[1]), why(r[2]), h('div', null, r[3], see(r[4], r[0]))] }; }) }),
      H3('Regras propostas (validar com a operação)'), UL(['Na cota, cada código pertence a um programa por vez.', 'No pacote, qualquer recompensa conta para o limite; ao atingi-lo, o consumo para.'])),

    h('section', { id: 'tech', tabIndex: -1 }, H2('Caminho até Tecnologia'), P('Cada requisito tem uma dor, uma tela e um critério de pronto.'),
      h(Card, null, h('ol', { className: 'steps' }, [
        ['Descoberta', 'Reunião com a operação, 26/11', 'done', 'Feita'],
        ['PRD, fluxos e conceito', 'Tatiana e Matheus revisam', 'pending', 'Em revisão'],
        ['Validação com a operação', 'Stefany envia as telas e demonstra o cadastro (depende do acesso); Matheus atualiza o fluxo; operação mede a linha de base', 'pending', 'Próxima'],
        ['Diagnóstico e refinamento', 'Time e Tecnologia: viabilidade, integrações e estimativa', 'pending', 'A agendar'],
        ['Design final e entrega', 'Protótipo, estados, regras e critérios de aceite', 'pending', 'Depois'],
        ['Revisão de design', 'Conferência do que foi desenvolvido', 'pending', 'Após o desenvolvimento']
      ].map(function (s, i) { return h('li', { key: i }, h(Badge, { tone: s[2] === 'done' ? 'positive' : 'neutral' }, String(i + 1)), h('div', null, h('p', { className: 'label' }, s[0]), Muted(s[1])), h(StatusChip, { status: s[2] }, s[3])); })))),

    h('section', { id: 'perguntas', tabIndex: -1 }, H2('Perguntas, riscos e equipe'),
      h('div', { className: 'two' },
        h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Para Tecnologia')), h(CardContent, null, OL(['A cota por programa é viável? O que impede hoje?', 'Como a Central entrega os códigos a cada sistema?', 'O que não foi resgatado pode voltar ao saldo?']))),
        h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Para negócio e operação')), h(CardContent, null, OL(['Cobrar por gestão, pacote ou os dois?', 'O cliente vê, sem editar, o que a Soma administra?', 'O que fazer com cupom vencido?', 'Quem mais precisa de acesso?'])))),
      H3('Riscos'),
      h(DataTable, { label: 'Riscos', head: ['Risco', 'Como reduzir'], rows: [['Migração: perder saldo ou afetar o pacote atual', 'Conferir saldos antes e depois'], ['Alerta falhar', 'Testar o disparo e manter a fila na Central'], ['Cota inviável no CBS atual', 'Reavaliar no portal, na Fase 0, com alternativas'], ['Integração complexa', 'Mapear antes de estimar; começar com um programa piloto']].map(function (r) { return { cells: [B(r[0]), r[1]] }; }) }),
      H3('Equipe'),
      h(DataTable, { label: 'Equipe', head: ['Quem', 'Papel'], rows: [['Tatiana Leonelli', 'Lidera e leva ao comitê, que decide a prioridade'], ['Stefany Barreto', 'Opera hoje; principal usuária'], ['Matheus Policarpo', 'Design e produto'], ['Marco', 'Tecnologia, CBS e portal']].map(function (r) { return { cells: [B(r[0]), r[1]] }; }) })));
}

/* ================= COMO É HOJE ================= */
/* ##ContaDeCadastros##: uma marca por cadastro; o número usa o estilo balance-number */
function Count() {
  var a = useState('7'), n = +a[0], setN = a[1], b = useState('hoje'), mode = b[0], setMode = b[1], central = mode === 'central';
  var total = (n * 10).toLocaleString('pt-BR'), wide = useMedia('(min-width: 721px)');
  var cols = n === 7 ? (wide ? 7 : 4) : (wide ? 10 : 5);
  var tiles = []; for (var i = 0; i < n; i++) { var u = []; for (var j = 0; j < 10; j++) u.push(h('i', { key: j })); tiles.push(h('div', { className: cx('prog', n === 100 && 'dense'), key: i }, u, n === 7 ? h('span', { className: 'caption muted' }, 'Prog. ' + (i + 1)) : null)); }
  return h('div', { className: 'count' },
    h('div', { className: 'stack' },
      h('div', { 'aria-live': 'polite' }, T('p', cx('balance-number', !central && 'pain-text'), null, central ? '10' : total),
        T('h2', 'screen-title', null, central ? 'entradas na Central, uma por recompensa.' : 'cadastros à mão para 10 recompensas diferentes.'),
        Muted(central ? 'Com 7 ou 100 programas.' : 'Cada programa novo soma mais 10.')),
      h('div', { className: 'stack tight' }, h('span', { className: 'label', 'aria-hidden': true }, 'Programas'), h(SegmentedControl, { label: 'Programas', value: a[0], onChange: setN, items: [{ id: '7', label: '7' }, { id: '20', label: '20' }, { id: '100', label: '100' }] })),
      h('div', { className: 'stack tight' }, h('span', { className: 'label', 'aria-hidden': true }, 'Cenário'), h(SegmentedControl, { label: 'Cenário', value: mode, onChange: setMode, items: [{ id: 'hoje', label: 'Hoje' }, { id: 'central', label: 'Central' }] }))),
    h(Card, { className: cx('board', central && 'central') }, h(CardContent, { className: 'stack' },
      h('div', { className: 'origin' }, h('span', { className: 'units', 'aria-hidden': true }, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return h('i', { key: k }); })), h('span', { className: 'label' }, central ? 'Entrada única na Central' : 'Controle no Excel')),
      h('div', { className: 'progs', style: { '--cols': cols }, role: 'img', 'aria-label': central ? n + ' programas recebem pela Central, sem cadastro repetido' : total + ' cadastros manuais entre ' + n + ' programas' }, tiles),
      Muted([h('i', { key: 'k', className: cx('key', central && 'out'), 'aria-hidden': true }), central ? 'Recebido pela Central' : 'Cadastro feito à mão', '. Conta ilustrativa: todas em todos os programas.']))));
}

/* ##FluxoEmRaias##: desenho com as cores dos tokens do tema padrão; a lista é a alternativa em texto e a versão do celular */
var C = { ink: '#21344E', card: '#FFFFFF', line: '#E8E2D6', strong: '#8A8374', warm: '#FFEBD0', bad: '#C62F2F', badBg: '#FBE5E5', link: '#9E5400' };
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function flowSvg(id, cfg) {
  var LW = 128, CW = 150, W = 132, H = 80, LH = 112, TOP = 8, P_ = {}, width = LW + cfg.cols * CW + 16, height = TOP + cfg.lanes.length * LH + (cfg.extra || 8), lc = cfg.loopColor || C.bad;
  var o = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + esc(cfg.label) + '"><defs><marker id="' + id + '-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="' + C.ink + '"/></marker><marker id="' + id + '-l" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="' + lc + '"/></marker></defs>';
  cfg.lanes.forEach(function (l, i) {
    var y = TOP + i * LH;
    if (cfg.hot === i) o += '<rect x="0" y="' + (y + 2) + '" width="' + width + '" height="' + (LH - 4) + '" rx="16" fill="' + C.warm + '"/>';
    if (i && cfg.hot !== i && cfg.hot !== i - 1) o += '<path d="M0 ' + y + 'H' + width + '" stroke="' + C.line + '" stroke-width="1.5"/>';
    l.split('|').forEach(function (t, k, a) { o += '<text x="12" y="' + (y + LH / 2 + 5 + (k - (a.length - 1) / 2) * 18) + '" font-size="12" font-weight="700" fill="' + C.ink + '">' + esc(t) + '</text>'; });
  });
  cfg.nodes.forEach(function (n) { P_[n.id] = { x: LW + n.c * CW, y: TOP + n.l * LH + (LH - H) / 2, n: n }; });
  cfg.edges.forEach(function (e) {
    var a = P_[e[0]], b = P_[e[1]], d, m = e[2], ax = a.x + W + (a.n.stack ? 8 : 0), ay = a.y + H / 2, bx = b.x, by = b.y + H / 2, loop = m === 'loop';
    if (m === 'v') { var dn = b.y > a.y; d = 'M' + (a.x + W / 2) + ' ' + (dn ? a.y + H : a.y) + 'V' + (dn ? b.y - (b.n.stack ? 8 : 0) : b.y + H); }
    else if (loop) { var yy = height - 12; d = 'M' + (a.x + W / 2) + ' ' + (a.y + H) + 'V' + (yy - 12) + 'Q' + (a.x + W / 2) + ' ' + yy + ' ' + (a.x + W / 2 - 12) + ' ' + yy + 'H' + (b.x + 4) + 'Q' + (b.x - 10) + ' ' + yy + ' ' + (b.x - 10) + ' ' + (yy - 12) + 'V' + (by + 22) + 'H' + b.x; }
    else if (a.n.l === b.n.l) d = 'M' + ax + ' ' + ay + 'H' + bx;
    else { var mx = bx - 9, r = 8, s = by > ay ? 1 : -1; d = 'M' + ax + ' ' + ay + 'H' + (mx - r) + 'Q' + mx + ' ' + ay + ' ' + mx + ' ' + (ay + s * r) + 'V' + (by - s * r) + 'Q' + mx + ' ' + by + ' ' + (mx + r) + ' ' + by + 'H' + bx; }
    o += '<path d="' + d + '" fill="none" stroke="' + (loop ? lc : C.ink) + '" stroke-width="' + (loop ? 2 : 1.5) + '"' + (loop ? ' stroke-dasharray="6 5"' : '') + ' marker-end="url(#' + id + '-' + (loop ? 'l' : 'a') + ')"/>';
  });
  (cfg.notes || []).forEach(function (t) { var w = t.t.length * 6.9 + 24; o += '<rect x="' + (t.x - 12) + '" y="' + (t.y - 17) + '" width="' + w + '" height="26" rx="13" fill="' + C.card + '" stroke="' + lc + '"/><text x="' + t.x + '" y="' + t.y + '" font-size="12" font-weight="600" fill="' + lc + '">' + esc(t.t) + '</text>'; });
  cfg.nodes.forEach(function (n) {
    var p = P_[n.id], pain = n.k === 'pain', hub = n.k === 'hub', fill = pain ? C.badBg : hub ? C.ink : C.card, st = pain ? C.bad : hub ? C.ink : C.strong, ink = hub ? C.card : C.ink;
    if (n.stack) [8, 4].forEach(function (k) { o += '<rect x="' + (p.x + k) + '" y="' + (p.y - k) + '" width="' + W + '" height="' + H + '" rx="16" fill="' + C.card + '" stroke="' + st + '"/>'; });
    o += '<rect x="' + p.x + '" y="' + p.y + '" width="' + W + '" height="' + H + '" rx="16" fill="' + fill + '" stroke="' + st + '" stroke-width="1.2"/>';
    var L = n.t.split('|'); L.forEach(function (t, k) { o += '<text x="' + (p.x + W / 2) + '" y="' + (p.y + H / 2 + 4 + (k - (L.length - 1) / 2) * 17) + '" text-anchor="middle" font-size="12.5" font-weight="' + (hub ? 600 : 500) + '" fill="' + ink + '">' + esc(t) + '</text>'; });
    if (n.stack) o += '<rect x="' + (p.x + W - 34) + '" y="' + (p.y + H - 10) + '" width="44" height="22" rx="11" fill="' + C.bad + '"/><text x="' + (p.x + W - 12) + '" y="' + (p.y + H + 5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + C.card + '">×7</text>';
    if (n.p) o += '<circle cx="' + (p.x + 8) + '" cy="' + p.y + '" r="13" fill="' + C.badBg + '" stroke="' + C.bad + '" stroke-width="1.5"/><text x="' + (p.x + 8) + '" y="' + (p.y + 4.5) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + C.bad + '">' + n.p + '</text>';
  });
  return o + '</svg>';
}
function Flow(props) {
  var cfg = props.cfg, narrow = useMedia('(max-width: 760px)');
  var list = h('ol', { className: 'flowlist', 'aria-label': cfg.label },
    cfg.nodes.slice().sort(function (a, b) { return a.c - b.c || a.l - b.l; }).map(function (n) { return h('li', { key: n.id }, n.p ? Pain(n.p) : h('span', { className: 'dot', 'aria-hidden': true }), h('span', null, h('span', { className: 'caption muted' }, cfg.lanes[n.l].replace('|', ' ')), h('span', { className: 'body-small' }, n.t.replace(/\|/g, ' ') + (n.stack ? ' (repete em cada um dos cerca de 7 sistemas)' : '')))); }),
    (cfg.notes || []).map(function (t, i) { return h('li', { key: 'l' + i }, h('span', { 'aria-hidden': true }, '↺'), h('span', { className: 'label' }, t.t + '.')); }));
  if (narrow) return h(Card, null, list);
  return h(F, null,
    h(Card, { padding: 'none' }, h('div', { className: 'flow', tabIndex: 0, role: 'region', 'aria-label': 'Desenho do fluxo. Use as setas para rolar.', dangerouslySetInnerHTML: { __html: flowSvg(props.id, cfg) } })),
    h(Accordion, { type: 'single', collapsible: true }, h(AccItem, { value: 'x' }, h(AccTrigger, null, 'Ver este fluxo em texto'), h(AccContent, null, list))));
}
var FLOW_A = { label: 'Fluxo atual de cupons comprados: planilha, cadastro repetido em cerca de sete sistemas, alerta e reposição manual. O cliente edita o mesmo sistema.', cols: 7, extra: 40,
  lanes: ['Cliente', 'Operação|Soma', 'Sistemas dos|clientes (≈7)', 'Participante'],
  nodes: [{ id: 'a', c: 0, l: 0, t: 'Contrata a|gestão' }, { id: 'b', c: 1, l: 1, t: 'Compra cupons|no fornecedor' }, { id: 'c', c: 2, l: 1, t: 'Controla|quantidade e|custo no Excel', k: 'pain', p: 4 }, { id: 'k', c: 3, l: 0, t: 'Também edita|recompensas no|mesmo sistema', k: 'pain', p: 2 }, { id: 'd', c: 3, l: 2, t: 'Cadastro ou|planilha, um|programa por vez', k: 'pain', p: 1, stack: true }, { id: 'e', c: 4, l: 3, t: 'Vê e resgata' }, { id: 'f', c: 5, l: 2, t: 'Estoque baixa|e o sistema|avisa', k: 'pain', p: 3 }, { id: 'g', c: 6, l: 1, t: 'Recebe o aviso|e volta ao|sistema' }],
  edges: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['k', 'd', 'v'], ['d', 'e'], ['e', 'f'], ['f', 'g'], ['g', 'd', 'loop']], notes: [{ x: 650, y: 480, t: 'Para repor, volta ao sistema daquele programa' }] };
var FLOW_B = { label: 'Fluxo atual de parceiro local: Tecnologia ativa o CBS, a operação cadastra em estoque comum e Tecnologia desativa', cols: 7,
  lanes: ['Operação|Soma', 'Tecnologia', 'CBS', 'Participante'],
  nodes: [{ id: 'a', c: 0, l: 0, t: 'Fecha o|parceiro local' }, { id: 'b', c: 1, l: 0, t: 'Pede acesso|ao CBS' }, { id: 'c', c: 2, l: 1, t: 'Ativa o acesso', k: 'pain', p: 5 }, { id: 'd', c: 3, l: 2, t: 'Operação|cadastra a|recompensa' }, { id: 'e', c: 4, l: 2, t: 'Estoque comum,|sem cota por|programa' }, { id: 'f', c: 5, l: 3, t: 'Quem resgata|primeiro, leva' }, { id: 'g', c: 6, l: 1, t: 'Desativa o|acesso', k: 'pain', p: 5 }],
  edges: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'f'], ['f', 'g']] };
var FLOW_C = { label: 'Fluxo proposto: entrada única na Central, distribuição por programa, resgate igual e fila de alertas para reposição', cols: 7, extra: 40, hot: 2, loopColor: C.link,
  lanes: ['Cliente', 'Operação|Soma', 'Central', 'Programas dos|clientes', 'Participante'],
  nodes: [{ id: 'a', c: 0, l: 0, t: 'Contrata gestão|ou pacote' }, { id: 'b', c: 0, l: 1, t: 'Compra cupons|ou fecha|parceiro' }, { id: 'c', c: 1, l: 2, t: 'Entrada única|do lote, com|checagem', k: 'hub' }, { id: 'd', c: 2, l: 2, t: 'Distribui por|programa em|uma tela', k: 'hub' }, { id: 'e', c: 3, l: 3, t: 'Recebem os|códigos|(integração)' }, { id: 'k', c: 3, l: 0, t: 'Administra só|o que é dele' }, { id: 'f', c: 4, l: 4, t: 'Vê e resgata,|como hoje' }, { id: 'g', c: 5, l: 2, t: 'Mínimo atingido:|entra na fila|de alertas', k: 'hub' }, { id: 'h', c: 6, l: 1, t: 'Repõe a partir|do alerta' }],
  edges: [['a', 'b', 'v'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['k', 'e', 'v'], ['e', 'f'], ['f', 'g'], ['g', 'h'], ['h', 'd', 'loop']], notes: [{ x: 520, y: 592, t: 'A reposição volta à distribuição, sem entrar no sistema do cliente' }] };

function Today() {
  return h('div', null, h('section', null, h(Count)),
    h('section', null, H2('Cupom comprado: o trabalho se repete'), h('ul', { className: 'legend', 'aria-label': 'As 5 dores' }, PAIN_NAMES.map(function (n, i) { return h('li', { key: n }, Pain(i + 1), h('span', { className: 'body-small' }, n)); })), h(Flow, { id: 'fa', cfg: FLOW_A })),
    h('section', null, H2('Parceiro local: estoque sem cota'), P('CBS é o módulo de controle de benefícios. Ex.: Espaço Laser.'), h(Flow, { id: 'fb', cfg: FLOW_B })));
}
function Future() {
  return h('div', null,
    h('section', null, H2('Uma recompensa, um dono'), P('O que a Soma administra fica na Central; o que é do cliente, no sistema dele.'), h(Flow, { id: 'fc', cfg: FLOW_C }), Muted('A integração com cada programa ainda precisa ser confirmada.')),
    h('section', null, H2('O que precisa mudar'), h(DataTable, { label: 'O que precisa mudar', head: ['Frente', 'Mudança'], rows: [['Processo', 'Entrada única e depois distribuição; definir quem faz cada etapa.'], ['CBS', 'Levar ao portal Soma Negócios e evoluir.'], ['Distribuição', 'Cota por programa; reavaliar a viabilidade.'], ['Integração', 'A Central abastece os programas; definir como.'], ['Alertas', 'Mínimo por programa, fila única e disparo testado.'], ['Sistema do cliente', 'Bloquear a edição do que a Soma administra.'], ['Acesso', 'Permissão por perfil, sem ativação a cada uso.'], ['Financeiro', 'Registrar o custo em cada lote.']].map(function (r) { return { cells: [B(r[0]), r[1]] }; }) })));
}

/* ================= CONCEITO ================= */
var PROG = [['sv', 'Soma Vantagens'], ['rc', 'Recicla Capital'], ['pc', 'Programa C'], ['pd', 'Programa D'], ['pe', 'Programa E'], ['pf', 'Programa F'], ['pg', 'Programa G']];
var PACOTE = { id: 'pg', usado: 62, limite: 100 };
function pname(id) { return PROG.filter(function (p) { return p[0] === id; })[0][1]; }
function managed() { return PROG.filter(function (p) { return p[0] !== PACOTE.id; }).map(function (p) { return p[0]; }); }
function initial() {
  return { sample: 200000, codes: ['SHOP-100001', 'SHOP-100002'],
    rewards: [
      { id: 'shopee', nome: 'Cupom Shopee R$ 10', tipo: 'Cupom comprado', custo: 10, central: 60, modo: 'cota', q: { sv: [3, 10, 20], rc: [22, 10, 25], pc: [8, 10, 20], pd: [15, 10, 20], pe: [12, 10, 20], pf: [14, 10, 20] } },
      { id: 'alim', nome: 'Cupom alimentação R$ 15', tipo: 'Cupom comprado', custo: 15, central: 5, modo: 'cota', q: { sv: [18, 8, 20], rc: [0, 8, 20] } },
      { id: 'laser', nome: 'QR Espaço Laser', tipo: 'Parceiro local', custo: 0, central: 25, modo: 'compartilhado', pool: 35, poolMin: 20, part: managed() }],
    hist: [{ quando: '26/11 16:10', tipo: 'Distribuição', desc: '15 de Cupom Shopee R$ 10 para Programa D', quem: 'Operação Soma' }, { quando: '26/11 15:52', tipo: 'Entrada de lote', desc: '100 códigos de Cupom Shopee R$ 10 (R$ 10,00 cada)', quem: 'Operação Soma' }] };
}
function now() { var d = new Date(); function z(n) { return ('0' + n).slice(-2); } return z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
function alertsOf(st) {
  var a = [];
  st.rewards.forEach(function (r) {
    if (r.modo === 'cota') Object.keys(r.q).forEach(function (p) { var v = r.q[p]; if (v[1] && v[0] <= v[1]) a.push({ r: r, p: p, disp: v[0], min: v[1], alvo: v[2] }); });
    else if (r.pool <= r.poolMin) a.push({ r: r, p: null, disp: r.pool, min: r.poolMin, alvo: r.poolMin * 2 });
  });
  return a.sort(function (x, y) { return x.disp / x.min - y.disp / y.min; });
}
/* ##MedidorDeEstoque##: uma marca por unidade, com o mínimo; Progress não marca mínimo nem o que vai chegar */
function Meter(p) {
  var send = p.send || 0, total = Math.max(p.alvo || 0, p.disp + send, 1), u = [];
  if (total <= 48) for (var i = 0; i < total; i++) u.push(h('i', { key: i, className: i < p.disp ? 'a' : i < p.disp + send ? 's' : undefined }));
  else u = [h('i', { key: 'a', className: 'a', style: { flexGrow: p.disp } }), send ? h('i', { key: 's', className: 's', style: { flexGrow: send } }) : null, total - p.disp - send > 0 ? h('i', { key: 'e', style: { flexGrow: total - p.disp - send } }) : null];
  return h('div', { className: 'meter', role: 'img', 'aria-label': p.disp + ' disponíveis' + (send ? ', mais ' + send + ' a enviar' : '') + (p.min ? ', mínimo ' + p.min : '') + (p.alvo ? ', alvo ' + p.alvo : '') }, u, p.min ? h('b', { style: { left: 'calc(' + Math.min(100, p.min / total * 100) + '% - 1px)' } }) : null);
}
function Situation(disp, min) { return h(Badge, { tone: disp === 0 ? 'negative' : 'caution' }, h(Icon, { name: disp === 0 ? 'x' : 'triangle-alert', size: 14 }), disp === 0 ? 'Zerado' : disp < min ? 'Abaixo do mínimo' : 'No mínimo'); }
function SelectField(p) { return h('div', { className: 'stack tight' }, h(Label, { htmlFor: p.id }, p.label), h(NativeSelect, { id: p.id, value: p.value, onChange: function (e) { p.onChange(e.target.value); } }, p.options.map(function (o) { return h('option', { key: o[0], value: o[0] }, o[1]); }))); }

var VIEWS = [['estoque', 'Estoque e alertas'], ['entrada', 'Entrada de lote'], ['distribuir', 'Distribuir'], ['historico', 'Histórico'], ['cliente', 'Visão do cliente']];
var SRC = { hick: ['Laws of UX: Hick', 'https://lawsofux.com/hicks-law/'], von: ['Laws of UX: Von Restorff', 'https://lawsofux.com/von-restorff-effect/'], ind: ['NN/g: notificações', 'https://www.nngroup.com/articles/indicators-validations-notifications/'], slips: ['NN/g: prevenção de deslizes', 'https://www.nngroup.com/articles/slips/'], prog: ['NN/g: revelação progressiva', 'https://www.nngroup.com/articles/progressive-disclosure/'], tes: ['Laws of UX: Tesler', 'https://lawsofux.com/teslers-law/'], rec: ['NN/g: reconhecer x lembrar', 'https://www.nngroup.com/articles/recognition-and-recall/'], conf: ['NN/g: confirmações', 'https://www.nngroup.com/articles/confirmation-dialog/'], tab: ['NN/g: tabelas de dados', 'https://www.nngroup.com/articles/data-tables/'], h10: ['NN/g: 10 heurísticas', 'https://www.nngroup.com/articles/ten-usability-heuristics/'] };
function ext(k, text) { return h('a', { href: SRC[k][1], target: '_blank', rel: 'noopener', className: 'label link' }, text || SRC[k][0]); }
var NOTES = {
  estoque: { pain: ['Alerta no lugar errado e custo invisível.', [3, 4]], req: ['R5', 'R6'], why: [['O mais urgente vem primeiro.', 'hick'], ['O alerta fica na fila até ser resolvido.', 'ind'], ['Cada marca é uma unidade; a linha é o mínimo. A situação vem escrita.', 'h10'], ['Repor abre ao lado, sem sair da fila.', 'tab']] },
  repor: { pain: ['Repor sem voltar ao sistema do cliente.', [1, 3]], req: ['R4', 'R6'], why: [['Os dados chegam preenchidos e podem ser editados.', 'slips'], ['A barra mostra o resultado antes de confirmar.', 'rec'], ['Sem saldo, a tela leva ao próximo passo.', 'h10']] },
  entrada: { pain: ['Cadastro repetido e custo no Excel.', [1, 4]], req: ['R1', 'R2'], proto: 'O produto também deve aceitar planilha (CSV).', why: [['Erros e duplicados aparecem antes de salvar.', 'slips'], ['O botão diz quantos códigos vão entrar.', 'h10'], ['Campos de nova recompensa só quando necessários.', 'prog']] },
  distribuir: { pain: ['Cadastro repetido e falta de cota.', [1]], req: ['R3', 'R4', 'R11'], proto: 'A troca entre cota e compartilhado não pode ser confirmada aqui.', why: [['O sistema fala com cada programa.', 'tes'], ['Estoque e mínimo ficam ao lado do campo.', 'rec'], ['Não dá para passar do saldo.', 'slips'], ['A confirmação nomeia a ação.', 'conf']] },
  historico: { pain: ['Sem rastro de quem fez o quê.', [4]], req: ['R9', 'R10'], proto: 'Só dá para devolver o que foi feito neste teste.', why: [['Cada ação mostra o que, quanto, quem e quando.', 'h10'], ['Dá para corrigir uma distribuição errada.', 'h10']] },
  cliente: { pain: ['Dois administradores.', [2]], req: ['R7'], proto: 'Tela ilustrativa. O cliente pode ver como leitura ou não ver.', why: [['A origem de cada recompensa fica escrita.', 'h10']] }
};

/* o que a pessoa fez no teste fica guardado no App: trocar de aba principal não reinicia; recarregar a página, sim */
function useKept(keep, key, init) { var s = useState(function () { return key in keep ? keep[key] : init(); }); keep[key] = s[0]; return s; }
function Concept(props) {
  var keep = props.keep; if (!keep.data) keep.data = initial();
  var st = keep.data, bumpS = useState(0), bump = function () { bumpS[1](function (v) { return v + 1; }); };
  var view = props.view, setView = props.setView;
  var fb = useState(null), feedback = fb[0], setFeedback = fb[1];
  var dr = useState(null), drawer = dr[0], setDrawer = dr[1];
  var dg = useState(false), dialog = dg[0], setDialog = dg[1];
  function blankForm(rid) { var r = rid && st.rewards.filter(function (x) { return x.id === rid; })[0]; return { reward: rid || 'shopee', nome: '', tipo: 'Cupom comprado', custo: r ? r.custo.toFixed(2).replace('.', ',') : '10,00', validade: '', codes: '', saved: null }; }
  var fm = useKept(keep, 'form', function () { return blankForm(); }), form = fm[0], setFormRaw = fm[1];
  function setForm(patch) { setFormRaw(function (f) { return Object.assign({}, f, patch); }); }
  function R(id) { return st.rewards.filter(function (r) { return r.id === id; })[0]; }
  function blankDist(id) { var r = R(id || 'shopee'); return { reward: r.id, modo: r.modo, qty: {}, pool: '', part: (r.part || managed()).slice() }; }
  var ds = useKept(keep, 'dist', function () { return blankDist(); }), dist = ds[0], setDistRaw = ds[1];
  function setDist(patch) { setDistRaw(function (d) { return Object.assign({}, d, patch); }); }
  var titleRef = useRef(null), opener = useRef(null), wantTitle = useRef(false);
  /* se o controle que tinha o foco saiu da tela, o foco vai para o título */
  useEffect(function () { if (wantTitle.current) { wantTitle.current = false; if (!document.activeElement || document.activeElement === document.body) { if (titleRef.current) titleRef.current.focus({ preventScroll: true }); } } });
  function act(fn) { wantTitle.current = true; fn(); }
  function go(v) { act(function () { if (v === 'entrada' && form.saved) setFormRaw(blankForm()); setFeedback(null); setDrawer(null); setDialog(false); setView(v); }); }
  function log(tipo, desc, undo) { var item = { quando: now(), tipo: tipo, desc: desc, quem: 'Operação Soma', undo: undo || null }; st.hist.unshift(item); return item; }
  function undo(item) { act(function () { if (!item || !item.undo) return; item.undo(); item.undo = null; log('Devolução ao saldo', 'Desfeito: ' + item.desc); setFeedback({ msg: 'Códigos devolvidos ao saldo da Central.' }); bump(); }); }
  function openDist(id) { setDistRaw(blankDist(id)); go('distribuir'); }
  function openEntry(id) { setFormRaw(blankForm(id)); act(function () { setFeedback(null); setDrawer(null); setView('entrada'); }); }
  function restoreFocus(e) { e.preventDefault(); var el = opener.current; if (el && document.contains(el)) el.focus({ preventScroll: true }); else if (titleRef.current) titleRef.current.focus({ preventScroll: true }); }
  function title(text) { return h('h3', { className: 'screen-title screen-h', tabIndex: -1, ref: titleRef }, text); }

  /* --- estoque --- */
  function vEstoque() {
    var a = alertsOf(st);
    return h(F, null, title('Estoque e alertas'),
      h('div', { className: 'row between' }, h('h4', { className: 'subtitle' }, 'Precisa de ação'), a.length ? h(Badge, { tone: 'negative' }, plural(a.length, 'alerta', 'alertas')) : null),
      !a.length ? h(Message, { tone: 'positive' }, 'Nenhum programa precisa de reposição. Novos alertas aparecem aqui.')
        : h('div', { className: 'stack' }, a.map(function (x, i) {
          var nome = x.p ? pname(x.p) : 'Estoque compartilhado';
          return h(Card, { key: x.r.id + x.p }, h(CardContent, { className: 'alert' },
            h('div', null, h('p', { className: 'label' }, nome), Muted(x.r.nome)),
            h('div', { className: 'stack tight' }, h(Meter, { disp: x.disp, min: x.min, alvo: x.alvo }), h('div', { className: 'row' }, h('span', { className: 'caption muted' }, plural(x.disp, 'disponível', 'disponíveis') + ', mínimo ' + x.min), Situation(x.disp, x.min))),
            h(Button, { hierarchy: i ? 'quiet' : 'loud', size: 'compact', 'aria-label': 'Repor ' + x.r.nome + ' em ' + nome, onClick: function (e) { opener.current = e.currentTarget; var need = x.alvo - x.disp; setDrawer({ r: x.r.id, p: x.p, qty: String(Math.max(0, Math.min(need, x.r.central)) || '') }); } }, 'Repor')));
        })),
      h('h4', { className: 'subtitle' }, 'Estoque por recompensa'),
      h(DataTable, { label: 'Estoque por recompensa', head: ['Recompensa', 'Saldo da Central', 'Nos programas', 'Ação'], right: [1, 2], rows: st.rewards.map(function (r) {
        var d = r.modo === 'cota' ? Object.keys(r.q).reduce(function (s, k) { return s + r.q[k][0]; }, 0) : r.pool;
        return { key: r.id, cells: [h('span', null, B(r.nome), h('br'), h('span', { className: 'caption muted' }, r.tipo + ', ' + (r.modo === 'cota' ? 'cota' : 'compartilhado'))), h('span', null, B(r.central), r.custo ? h('span', { className: 'caption muted block' }, 'R$ ' + (r.central * r.custo).toLocaleString('pt-BR')) : null), d, h(Button, { hierarchy: 'quiet', size: 'compact', 'aria-label': 'Distribuir ' + r.nome, onClick: function () { openDist(r.id); } }, 'Distribuir')] };
      }) }),
      h(Card, null, h(CardContent, { className: 'stack tight' }, h('div', { className: 'row between' }, h('p', { className: 'label' }, pname(PACOTE.id) + ', pacote'), h(Badge, null, PACOTE.usado + ' de ' + PACOTE.limite + ' usados')), h(S.Progress, { value: PACOTE.usado, label: 'Uso do pacote' }), Muted('Usa qualquer recompensa até o limite.'))));
  }

  /* --- entrada --- */
  function parseCodes() {
    var seen = {}, ok = [], bad = [];
    form.codes.split(/\n/).forEach(function (raw, i) {
      var c = raw.trim().toUpperCase(); if (!c) return;
      if (!/^[A-Z0-9-]{6,}$/.test(c)) bad.push([i + 1, c, 'Use ao menos 6 letras, números ou hífen']);
      else if (seen[c]) bad.push([i + 1, c, 'Repetido nesta lista']);
      else if (st.codes.indexOf(c) > -1) bad.push([i + 1, c, 'Já está no estoque']);
      else { seen[c] = 1; ok.push(c); }
    });
    return { ok: ok, bad: bad };
  }
  function costValue() { var t = String(form.custo).trim(); if (!t) return null; var v = Number(t.replace(/\./g, '').replace(',', '.')); return isNaN(v) ? null : v; }
  function vEntrada() {
    if (form.saved) { var r0 = R(form.saved.id);
      return h(F, null, title('Entrada de lote'), h(Message, { tone: 'positive' }, plural(form.saved.n, 'código entrou', 'códigos entraram') + ' no saldo da Central. ' + r0.nome + ' agora tem ' + r0.central + ' disponíveis.'),
        h('div', { className: 'row' }, h(Button, { onClick: function () { openDist(r0.id); } }, 'Distribuir agora'), h(Button, { hierarchy: 'quiet', onClick: function () { act(function () { setFormRaw(blankForm()); }); } }, 'Dar outra entrada'))); }
    var p = parseCodes(), miss = [], cost = costValue();
    if (form.reward === 'new' && !form.nome.trim()) miss.push('dê um nome à recompensa');
    if (cost === null || cost < 0) miss.push('informe o custo unitário');
    if (!p.ok.length) miss.push('adicione ao menos um código válido');
    function save() {
      if (miss.length) return;
      act(function () {
        var rw;
        if (form.reward === 'new') { rw = { id: 'n' + Date.now(), nome: form.nome.trim(), tipo: form.tipo, custo: cost, central: 0, modo: 'cota', q: {} }; st.rewards.push(rw); } else { rw = R(form.reward); rw.custo = cost; }
        rw.central += p.ok.length; st.codes = st.codes.concat(p.ok); log('Entrada de lote', plural(p.ok.length, 'código', 'códigos') + ' de ' + rw.nome + ' (R$ ' + cost.toFixed(2).replace('.', ',') + ' cada)');
        setForm({ saved: { id: rw.id, n: p.ok.length } });
      });
    }
    return h(F, null, title('Entrada de lote'), Muted('Recompensa uma vez; códigos a cada compra.'),
      h(Card, null, h(CardHeader, null, h(CardTitle, null, '1. Recompensa')), h(CardContent, { className: 'two' },
        h(SelectField, { id: 'f-reward', label: 'Qual recompensa?', value: form.reward, options: st.rewards.map(function (r) { return [r.id, r.nome]; }).concat([['new', '+ Nova recompensa']]), onChange: function (v) { var r = R(v); setForm({ reward: v, custo: r ? r.custo.toFixed(2).replace('.', ',') : '' }); } }),
        h(TextField, { id: 'f-custo', label: 'Custo unitário (R$)', value: form.custo, onChange: function (v) { setForm({ custo: v }); }, inputMode: 'decimal', helper: 'Use 0 quando o parceiro não cobra.' }),
        form.reward === 'new' ? h(TextField, { id: 'f-nome', label: 'Nome da recompensa', value: form.nome, onChange: function (v) { setForm({ nome: v }); } }) : null,
        form.reward === 'new' ? h(SelectField, { id: 'f-tipo', label: 'Tipo', value: form.tipo, options: [['Cupom comprado', 'Cupom comprado'], ['Parceiro local', 'Parceiro local']], onChange: function (v) { setForm({ tipo: v }); } }) : null,
        h('div', { className: 'stack tight' }, h(Label, { htmlFor: 'f-val' }, 'Validade (opcional)'), h(Input, { id: 'f-val', type: 'date', value: form.validade, onChange: function (e) { setForm({ validade: e.target.value }); } })))),
      h(Card, null, h(CardHeader, null, h(CardTitle, null, '2. Códigos')), h(CardContent, { className: 'stack' },
        h(Button, { hierarchy: 'quiet', size: 'compact', className: 'start', onClick: function () { st.sample += 100; var L = []; for (var i = 0; i < 12; i++) L.push('EXEMPLO-' + (st.sample + i)); L.push(L[2]); L.push('AB12'); setForm({ codes: L.join('\n') }); } }, 'Preencher com exemplo'),
        h('div', { className: 'stack tight' }, h(Label, { htmlFor: 'f-codes' }, 'Cole um código por linha'), h(Textarea, { id: 'f-codes', rows: 6, spellCheck: false, value: form.codes, onChange: function (e) { setForm({ codes: e.target.value }); } })),
        form.codes.trim() ? h('div', { className: 'row' }, h(Badge, { tone: 'positive' }, h(Icon, { name: 'check', size: 14 }), plural(p.ok.length, 'válido', 'válidos')), p.bad.length ? h(Badge, { tone: 'negative' }, h(Icon, { name: 'x', size: 14 }), plural(p.bad.length, 'rejeitado', 'rejeitados')) : null) : null,
        p.bad.length ? h(Message, { tone: 'negative', title: 'Estes códigos não vão entrar. Corrija a lista ou dê entrada só nos válidos.' }, p.bad.map(function (b) { return h('span', { className: 'block', key: b[0] }, 'Linha ' + b[0] + ': ' + b[1] + '. ' + b[2] + '.'); })) : null,
        h(Button, { disabled: !!miss.length, onClick: save }, p.ok.length ? 'Dar entrada em ' + plural(p.ok.length, 'código', 'códigos') : 'Dar entrada'),
        miss.length ? Muted('Para continuar: ' + miss.join(', ') + '.') : null)));
  }

  /* --- distribuir --- */
  function totals() {
    var r = R(dist.reward), tot = 0, invalid = false, vals = dist.modo === 'cota' ? Object.keys(dist.qty).map(function (k) { return dist.qty[k]; }) : [dist.pool];
    vals.forEach(function (v) { if (v === '' || v === undefined) return; if (!/^\d+$/.test(String(v))) invalid = true; else tot += Number(v); });
    return { r: r, tot: tot, after: r.central - tot, invalid: invalid };
  }
  function suggest() {
    var r = R(dist.reward), left = r.central, q = {};
    Object.keys(r.q).sort(function (x, y) { return r.q[x][0] / (r.q[x][1] || 1) - r.q[y][0] / (r.q[y][1] || 1); }).forEach(function (k) { var n = Math.max(0, Math.min(r.q[k][2] - r.q[k][0], left)); if (n) { q[k] = String(n); left -= n; } });
    setDist({ qty: q }); setFeedback(Object.keys(q).length ? null : { msg: r.central ? 'Nada a sugerir: todos estão no alvo ou sem regra.' : 'O saldo da Central está zerado.', info: true });
  }
  function confirm() {
    var t = totals(); if (t.after < 0 || !t.tot) return;
    act(function () {
      var rw = t.r, item;
      if (dist.modo === 'cota') {
        var snap = {}; Object.keys(dist.qty).forEach(function (k) { var n = +dist.qty[k]; if (!n) return; snap[k] = n; if (!rw.q[k]) rw.q[k] = [0, 0, 0]; rw.q[k][0] += n; });
        var names = Object.keys(snap); item = log('Distribuição', t.tot + ' de ' + rw.nome + ' para ' + (names.length === 1 ? pname(names[0]) : names.length + ' programas'), function () { rw.central += t.tot; names.forEach(function (k) { rw.q[k][0] -= snap[k]; }); });
      } else { var before = rw.part.slice(); rw.pool += t.tot; rw.part = dist.part.slice(); item = log('Distribuição', t.tot + ' de ' + rw.nome + ' no estoque compartilhado', function () { rw.central += t.tot; rw.pool -= t.tot; rw.part = before; }); }
      rw.central -= t.tot; opener.current = null; setDialog(false); setDistRaw(blankDist(rw.id)); setView('estoque'); setFeedback({ msg: plural(t.tot, 'código distribuído', 'códigos distribuídos') + '.', item: item });
    });
  }
  function vDistribuir() {
    var r = R(dist.reward), changed = dist.modo !== r.modo, t = totals(), why = '';
    if (t.invalid) why = 'Use apenas números inteiros, a partir de zero.';
    else if (t.after < 0) why = 'Faltam ' + (-t.after) + ' códigos no saldo da Central. Reduza as quantidades ou dê entrada em um novo lote.';
    else if (!t.tot) why = 'Informe ao menos uma quantidade.';
    else if (dist.modo === 'compartilhado' && !dist.part.length) why = 'Marque ao menos um programa.';
    var hard = t.after < 0 || t.invalid;
    return h(F, null, title('Distribuir'),
      h(Card, null, h(CardContent, { className: 'two' },
        h(SelectField, { id: 'd-reward', label: 'Recompensa', value: r.id, options: st.rewards.map(function (x) { return [x.id, x.nome]; }), onChange: function (v) { setDistRaw(blankDist(v)); } }),
        h('div', { className: 'stack tight' }, h('span', { className: 'label', 'aria-hidden': true }, 'Divisão do estoque'), h(SegmentedControl, { label: 'Divisão do estoque', value: dist.modo, onChange: function (v) { setDist({ modo: v }); }, items: [{ id: 'cota', label: 'Cota' }, { id: 'compartilhado', label: 'Compartilhado' }] })))),
      changed ? h(Message, { tone: 'caution', action: { label: 'Manter ' + (r.modo === 'cota' ? 'cota' : 'compartilhado'), onClick: function () { act(function () { setDist({ modo: r.modo }); }); } } }, 'Esta recompensa usa ' + (r.modo === 'cota' ? 'cota por programa' : 'estoque compartilhado') + '. A troca depende de uma regra de migração ainda não definida.') : null,
      !changed && dist.modo === 'cota' ? h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Quantidade por programa')), h(CardContent, { className: 'stack' },
        h('div', { className: 'row' }, h(Button, { hierarchy: 'quiet', size: 'compact', onClick: suggest }, 'Sugerir quantidades'), h(Button, { hierarchy: 'transparent', size: 'compact', onClick: function () { setDist({ qty: {} }); } }, 'Limpar')),
        Muted('A sugestão completa até o alvo, começando pelo mais urgente.'),
        h('ul', { className: 'alloc' }, PROG.map(function (pg) {
          var id = pg[0];
          if (id === PACOTE.id) return h('li', { key: id }, h('div', null, h('p', { className: 'label' }, pg[1]), h(Badge, null, 'Pacote')), Muted('Sem cota. Pacote: ' + PACOTE.usado + ' de ' + PACOTE.limite + ' usados.', { className: 'span2' }));
          var v = r.q[id] || [0, 0, 0], raw = dist.qty[id], send = /^\d+$/.test(raw || '') ? +raw : 0;
          return h('li', { key: id }, h('label', { className: 'label', htmlFor: 'q-' + id }, pg[1]),
            h('div', { className: 'stack tight' }, h(Meter, { disp: v[0], min: v[1], alvo: v[2], send: send }), h('span', { className: 'caption muted' }, (send ? v[0] + ' + ' + send + ' = ' + (v[0] + send) : plural(v[0], 'disponível', 'disponíveis')) + (v[1] ? ', mínimo ' + v[1] + ', alvo ' + v[2] : ', sem regra de mínimo'))),
            h(Input, { id: 'q-' + id, 'aria-label': 'Quantidade para ' + pg[1], inputMode: 'numeric', placeholder: '0', value: raw === undefined ? '' : raw, onChange: function (e) { var q = Object.assign({}, dist.qty); q[id] = e.target.value.trim(); setDist({ qty: q }); } }));
        })))) : null,
      !changed && dist.modo === 'compartilhado' ? h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Estoque compartilhado')), h(CardContent, { className: 'stack' }, Muted('Quem resgata primeiro consome. Disponível agora: ' + r.pool + '.'),
        h('div', { className: 'row checks' }, managed().map(function (id) { return h('div', { className: 'row tight check', key: id }, h(Checkbox, { id: 'c-' + id, checked: dist.part.indexOf(id) > -1, onCheckedChange: function (on) { setDist({ part: on ? dist.part.concat([id]) : dist.part.filter(function (x) { return x !== id; }) }); } }), h(Label, { htmlFor: 'c-' + id }, pname(id))); })),
        h(TextField, { id: 'd-pool', label: 'Quantidade a adicionar', inputMode: 'numeric', value: dist.pool, onChange: function (v) { setDist({ pool: v.trim() }); } }))) : null,
      !changed ? h(Card, null, h(CardContent, { className: 'stack' },
        h('dl', { className: 'stats' }, [['saldo da Central', t.r.central], ['a distribuir', t.tot], ['saldo depois', t.after]].map(function (s) { return h('div', { key: s[0] }, h('dd', { className: cx('stat-number', s[1] < 0 && 'pain-text') }, s[1]), h('dt', { className: 'caption muted' }, s[0])); })),
        why && hard ? h(Message, { tone: 'negative', action: t.after < 0 ? { label: 'Dar entrada em um lote', onClick: function () { openEntry(r.id); } } : undefined }, why) : null,
        h(Button, { disabled: !!why, onClick: function (e) { opener.current = e.currentTarget; setDialog(true); } }, 'Revisar distribuição'),
        why && !hard ? Muted(why) : null)) : null);
  }
  function reviewDialog() {
    if (!dialog) return null;
    var t = totals(), lines = dist.modo === 'cota' ? Object.keys(dist.qty).filter(function (k) { return +dist.qty[k] > 0; }).map(function (k) { var b = (t.r.q[k] || [0])[0]; return [pname(k), b, b + +dist.qty[k]]; }) : [['Compartilhado entre ' + plural(dist.part.length, 'programa', 'programas'), t.r.pool, t.r.pool + t.tot]];
    return h(AlertDialog, { open: true, onOpenChange: function (o) { if (!o) setDialog(false); } }, h(ADContent, { onCloseAutoFocus: restoreFocus },
      h(ADHeader, null, h(ADTitle, null, 'Revisar distribuição'), h(ADDescription, null, t.r.nome + '. Saldo da Central: ' + t.r.central + ' → ' + t.after + '.')),
      h('ul', { className: 'lines' }, lines.map(function (l) { return h('li', { key: l[0], className: 'body-small' }, h('span', null, l[0]), h('span', null, l[1] + ' → ', B(l[2]))); })),
      h(ADFooter, null, h(ADCancel, null, 'Voltar e ajustar'), h(ADAction, { onClick: confirm }, 'Distribuir ' + plural(t.tot, 'código', 'códigos')))));
  }

  /* --- repor --- */
  function reporSheet() {
    if (!drawer) return null;
    var r = R(drawer.r), p = drawer.p, v = p ? r.q[p] : [r.pool, r.poolMin, r.poolMin * 2], q = drawer.qty, valid = /^\d+$/.test(q) && +q > 0, over = valid && +q > r.central, need = v[2] - v[0], send = valid && !over ? +q : 0;
    var error = over ? (r.central ? 'Use no máximo ' + r.central + ', o saldo da Central.' : 'O saldo da Central está zerado. Dê entrada em um novo lote.') : (!valid && q !== '' ? 'Informe um número inteiro maior que zero.' : undefined);
    function dorepor() {
      if (!send) return;
      act(function () {
        r.central -= send; if (p) r.q[p][0] += send; else r.pool += send;
        var item = log('Reposição', send + ' de ' + r.nome + ' para ' + (p ? pname(p) : 'o estoque compartilhado'), function () { r.central += send; if (p) r.q[p][0] -= send; else r.pool -= send; });
        opener.current = null; setDrawer(null); setFeedback({ msg: 'Reposição feita: ' + plural(send, 'código', 'códigos') + '.', item: item });
      });
    }
    return h(Sheet, { open: true, onOpenChange: function (o) { if (!o) setDrawer(null); } }, h(SheetContent, { side: 'right', showClose: false, onCloseAutoFocus: restoreFocus, className: 'sheet' },
      h(SheetTitle, null, 'Repor estoque'), h(SheetDescription, null, (p ? pname(p) : 'Estoque compartilhado') + ', ' + r.nome + '. Saldo da Central: ' + r.central + '.'),
      h('div', { className: 'stack tight' }, h(Meter, { disp: v[0], min: v[1], alvo: v[2], send: send }), h('span', { className: 'caption muted' }, (send ? v[0] + ' + ' + send + ' = ' + (v[0] + send) : plural(v[0], 'disponível', 'disponíveis')) + ', mínimo ' + v[1] + ', alvo ' + v[2])),
      r.central < need ? h(Message, { tone: 'caution' }, 'O saldo não chega ao alvo de ' + v[2] + '. ' + (r.central ? 'Reponha uma parte agora ou dê entrada em um novo lote.' : 'Dê entrada em um novo lote para repor.')) : null,
      h(TextField, { id: 'r-qty', label: 'Quantidade', inputMode: 'numeric', value: q, onChange: function (x) { setDrawer(Object.assign({}, drawer, { qty: x.trim() })); }, helper: 'Sugestão: o que falta para o alvo.', error: error }),
      send ? Muted('Saldo da Central depois: ' + (r.central - send) + '.') : null,
      h(Button, { fullWidth: true, disabled: !send, onClick: dorepor }, send ? 'Repor ' + plural(send, 'código', 'códigos') : 'Repor'),
      h(Button, { fullWidth: true, hierarchy: 'quiet', onClick: function () { openEntry(r.id); } }, 'Dar entrada em um lote'),
      h(Button, { fullWidth: true, hierarchy: 'transparent', onClick: function () { setDrawer(null); } }, 'Repor depois')));
  }

  /* --- histórico e cliente --- */
  function vHistorico() {
    return h(F, null, title('Histórico'), h(DataTable, { label: 'Histórico', head: ['Quando', 'Ação', 'Detalhe', 'Quem', 'Correção'], rows: st.hist.map(function (x, i) { return { key: i + x.desc, cells: [x.quando, B(x.tipo), x.desc, x.quem, x.undo ? h(Button, { hierarchy: 'quiet', size: 'compact', onClick: function () { undo(x); } }, 'Devolver ao saldo') : null] }; }) }));
  }
  function vCliente() {
    return h(F, null, title('Visão do cliente'), h('div', { className: 'row' }, Muted('Como o administrador do programa veria as recompensas.'), h(StatusChip, { status: 'pending' }, 'Decisão em aberto')),
      h(DataTable, { label: 'Recompensas no sistema do cliente', head: ['Recompensa', 'Quem administra', 'Ação'], rows: [
        { cells: [B('Brinde da loja parceira do cliente'), h(Badge, null, 'Cliente'), h(Button, { hierarchy: 'quiet', size: 'compact', onClick: function () { setFeedback({ msg: 'Neste protótipo, só as telas da Soma funcionam.', info: true }); } }, 'Editar')] },
        { cells: [B('Cupom Shopee R$ 10'), h(Badge, { tone: 'brand' }, 'Soma'), Muted('Somente leitura')] },
        { cells: [B('Cupom alimentação R$ 15'), h(Badge, { tone: 'brand' }, 'Soma'), Muted('Somente leitura')] }] }));
  }
  var SCREENS = { estoque: vEstoque, entrada: vEntrada, distribuir: vDistribuir, historico: vHistorico, cliente: vCliente };
  var n = NOTES[drawer ? 'repor' : view];
  return h('div', null,
    h('section', null, H2('Teste a Central'), h('div', { className: 'row between' }, P('Dados de exemplo.'), h(Button, { hierarchy: 'quiet', size: 'compact', onClick: function () { keep.data = initial(); setFormRaw(blankForm()); setDistRaw({ reward: 'shopee', modo: 'cota', qty: {}, pool: '', part: managed() }); setFeedback(null); setDrawer(null); setDialog(false); setView('estoque'); bump(); } }, 'Reiniciar exemplo'))),
    h('div', { className: 'concept' },
      h('div', { className: 'app' },
        h(PillTabs, { className: 'appnav', label: 'Telas da Central', value: view, onChange: go, items: VIEWS.map(function (v) { return { id: v[0], label: v[1] }; }) },
        h('div', { className: 'screen stack' },
          feedback ? h(Message, { tone: feedback.info ? 'informative' : 'positive', action: feedback.item && feedback.item.undo ? { label: 'Desfazer', onClick: function () { undo(feedback.item); } } : undefined }, feedback.msg) : null,
          SCREENS[view]()))),
      h('aside', { className: 'notes stack', 'aria-label': 'Anotações de design' },
        h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Dor que resolve')), h(CardContent, { className: 'stack tight' }, Pains(n.pain[1]), Muted(n.pain[0]))),
        h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Requisitos no PRD')), h(CardContent, { className: 'row' }, n.req.map(function (id) { return h(Button, { key: id, hierarchy: 'quiet', size: 'compact', 'aria-label': 'Ver ' + id + ' no PRD', onClick: function () { props.onReq(id); } }, id); }))),
        n.proto ? h(Message, { tone: 'informative', title: 'Sobre o protótipo' }, n.proto) : null,
        h(Accordion, { type: 'single', collapsible: true }, h(AccItem, { value: 'w' }, h(AccTrigger, null, 'Por que a tela é assim'), h(AccContent, null, h('ul', { className: 'whys' }, n.why.map(function (w, i) { return h('li', { key: i }, h('p', { className: 'body-small' }, w[0]), ext(w[1])); }))))))),
    reporSheet(), reviewDialog());
}

/* ================= POR QUE ASSIM ================= */
function Why(props) {
  var P_ = [['Ver o que precisa de ação', 'Lei de Hick', 'hick', 'O mais urgente vem primeiro, com uma ação por linha.'], ['Ver o que precisa de ação', 'Efeito Von Restorff', 'von', 'Só quem precisa de ação entra na fila, com a situação escrita.'], ['Ver o que precisa de ação', 'Aviso que não se perde', 'ind', 'O alerta fica até ser resolvido.'], ['Dar entrada', 'Prevenção de deslizes', 'slips', 'Erros e duplicados aparecem antes de salvar.'], ['Dar entrada', 'Revelação progressiva', 'prog', 'Campos extras só quando necessários.'], ['Distribuir e corrigir', 'Lei de Tesler', 'tes', 'O sistema fala com cada programa; a pessoa só define quantidades.'], ['Distribuir e corrigir', 'Reconhecer em vez de lembrar', 'rec', 'Estoque, mínimo e saldo ficam à vista.'], ['Distribuir e corrigir', 'Confirmação com critério', 'conf', 'A revisão mostra o antes e o depois.'], ['Distribuir e corrigir', 'Controle e liberdade', 'h10', 'Dá para desfazer.']];
  return h('div', null,
    h('section', null, H2('Uma recompensa em 7 programas'), h('div', { className: 'two' },
      h(Card, null, h(CardHeader, null, h('div', { className: 'row' }, h(Badge, { tone: 'negative' }, h(Icon, { name: 'x', size: 14 }), 'Hoje'))), h(CardContent, null, OL(['Anotar a compra no Excel', 'Entrar no sistema do programa 1', 'Cadastrar ou subir o arquivo', 'Sair e repetir nos outros 6', 'Esperar o alerta de cada sistema', 'Voltar ao sistema certo para repor', 'Atualizar o Excel']))),
      h(Card, null, h(CardHeader, null, h('div', { className: 'row' }, h(Badge, { tone: 'positive' }, h(Icon, { name: 'check', size: 14 }), 'Com a Central'))), h(CardContent, { className: 'stack' }, OL(['Cadastrar a recompensa e dar entrada no lote', 'Definir a quantidade de cada programa em uma tela', 'Revisar e confirmar', 'Repor direto da fila de alertas']), Muted('Custo e histórico ficam registrados sozinhos.'))))),
    h('section', null, H2('Por que cada tela foi desenhada assim'), P('Princípios de usabilidade e psicologia. Não substituem o teste com quem opera.'),
      h(DataTable, { label: 'Princípios aplicados', head: ['Momento', 'Princípio', 'No conceito'], rows: P_.map(function (x, i) { return { cells: [i === 0 || P_[i - 1][0] !== x[0] ? B(x[0]) : h('span', { className: 'sr' }, x[0]), ext(x[2], x[1]), x[3]] }; }) })),
    h('section', null, H2('Como validar antes de desenvolver'), P('Teste moderado com a operação e, se possível, alguém que nunca usou o CBS.'),
      h(DataTable, { label: 'Roteiro de teste', head: ['Tarefa', 'Ajustar se a pessoa'], rows: [['Achar quem precisa de reposição', 'Procurar programa por programa'], ['Dar entrada em um lote com erros', 'Salvar sem ver os rejeitados'], ['Distribuir seguindo os contratos', 'Sentir falta de informação de contrato'], ['Repor sem saldo suficiente', 'Não saber que precisa dar entrada'], ['Corrigir uma distribuição', 'Ir ao sistema do cliente']].map(function (r) { return { cells: r }; }) })),
    h(Card, { variant: 'accent' }, h(CardHeader, null, h(CardTitle, null, 'Decisão pedida')), h(CardContent, { className: 'stack' }, T('p', 'screen-title', null, 'Aprovar o diagnóstico técnico e prever a Central no plano do portal.'), h(Button, { hierarchy: 'quiet', className: 'start', onClick: props.onQuestions }, 'Ver perguntas em aberto'))));
}

/* ================= PÁGINA ================= */
var TABS = [['prd', 'Proposta (PRD)'], ['hoje', 'Como é hoje'], ['futuro', 'Como deve ser'], ['conceito', 'Testar o conceito'], ['porque', 'Por que assim']];
function fromHash() { var k = (location.hash || '').slice(1); return TABS.some(function (t) { return t[0] === k; }) ? k : 'prd'; }
function App() {
  var t = useState(fromHash), tab = t[0], setTab = t[1];
  var cv = useState('estoque'), hit = useState(null), after = useRef(null), keep = useRef({}).current;
  useEffect(function () { function on() { setTab(fromHash()); window.scrollTo(0, 0); } window.addEventListener('hashchange', on); return function () { window.removeEventListener('hashchange', on); }; }, []);
  useEffect(function () {
    if (after.current) { var fn = after.current; after.current = null; setTimeout(fn, 60); }
    /* mantém a aba atual visível no celular */
    var on = document.querySelector('.mainnav > [role="tablist"] [aria-selected="true"]'); if (on) { var bar = on.parentElement; bar.scrollLeft = Math.max(0, on.offsetLeft - 20); }
  }, [tab]);
  function show(id, then) { after.current = then || null; if (fromHash() === id) { if (after.current) { var fn = after.current; after.current = null; setTimeout(fn, 60); } } else location.hash = id; }
  function focusEl(id, block) { return function () { var el = document.getElementById(id); if (!el) return; el.scrollIntoView({ block: block || 'start' }); el.focus({ preventScroll: true }); }; }
  var next = { prd: ['hoje', 'A seguir: como é hoje'], hoje: ['futuro', 'A seguir: como deve ser'], futuro: ['conceito', 'A seguir: testar o conceito'], conceito: ['porque', 'A seguir: por que assim'] }[tab];
  var body = tab === 'prd' ? h(Prd, { hit: hit[0], onSee: function (view) { cv[1](view); show('conceito', function () { var el = document.querySelector('.app'); el.scrollIntoView({ block: 'start' }); var tt = el.querySelector('.screen-h'); if (tt) tt.focus({ preventScroll: true }); }); } })
    : tab === 'hoje' ? h(Today) : tab === 'futuro' ? h(Future)
    : tab === 'conceito' ? h(Concept, { keep: keep, view: cv[0], setView: cv[1], onReq: function (id) { hit[1](id); show('prd', focusEl('req-' + id, 'center')); } })
    : h(Why, { onQuestions: function () { show('prd', focusEl('perguntas')); } });
  return h(F, null,
    h('a', { href: '#conteudo', className: 'skip label', onClick: function (e) { e.preventDefault(); document.getElementById('conteudo').focus(); } }, 'Pular para o conteúdo'),
    h('div', { className: 'page' },
      h(Header, { title: 'Central de Recompensas' }),
      h('main', { id: 'conteudo', tabIndex: -1, 'data-view': tab }, h(PillTabs, { className: 'mainnav', label: 'Seções', value: tab, onChange: function (id) { location.hash = id; }, items: TABS.map(function (x) { return { id: x[0], label: x[1] }; }) },
        body, next ? h('p', { className: 'next' }, h(Button, { hierarchy: 'quiet', asChild: true }, h('a', { href: '#' + next[0] }, next[1]))) : null))));
}
ReactDOM.createRoot(document.getElementById('raiz')).render(h(App));
})();
