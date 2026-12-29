// SPDX-License-Identifier: GPL-3.0-or-later

/*
 * The live record of the landing page: the catalog list and the record canvas
 * of the new interface, taken from the design study of the cataloging screen.
 * Everything is drawn from sample data kept in this file. Nothing is sent or
 * stored: reloading the page brings the sample back.
 *
 * The study is in Portuguese, so the Portuguese text is also the key of each
 * message. T() looks it up in record-en.js on the English page.
 */

const raiz = document.querySelector("[data-record-demo]");
const ingles = document.documentElement.lang === "en";
const EN = ingles ? (await import("./record-en.js?v=5")).default : null;
const T = (s) => (EN && s && (EN[s] ?? edicaoEN(s))) || s;
const edicaoEN = (s) =>
  String(s).replace(/^(\d+)ª edição$/, (m, n) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th")} edition`);
/* titles and subjects stay in Portuguese, and say so to a screen reader */
const nativo = (h) => (ingles ? `<span lang="pt-BR">${h}</span>` : h);
const ICONES = new URL("record-icons.svg?v=5", import.meta.url).href;
const prazo = (dias) =>
  new Date(Date.now() + dias * 864e5).toLocaleDateString(ingles ? "en-GB" : "pt-BR", { day: "2-digit", month: ingles ? "short" : "2-digit", year: "numeric" });

const $ = (s, r = raiz) => r.querySelector(s),
  $$ = (s, r = raiz) => [...r.querySelectorAll(s)];
const escrevendo = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !/^(radio|checkbox)$/.test(e.target.type);
/* the page scrolls smoothly; the canvas needs to arrive at once to measure itself */
const salta = (top) => window.scrollTo({ top, behavior: "instant" });
const desloca = (top) => window.scrollBy({ top, behavior: "instant" });
const topoPalco = () => $("#palco").getBoundingClientRect().top + scrollY - 16;

let some;
function avisa(texto) {
  const a = $("#aviso");
  a.hidden = false;
  a.textContent = T(texto);
  clearTimeout(some);
  some = setTimeout(() => (a.hidden = true), 5200);
}

const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="${ICONES}#i-${n}"/></svg>`;
const opcaoLote = (n, prev) => `<button type="button" data-prev="${prev}">${T(n)}</button>`;
raiz.innerHTML = `<div id="palco">
<div id="lista">
 <div class="lista-topo"><h3 id="conta" tabindex="-1" aria-live="polite"></h3>
  <label class="ord"><span>${T("Ordem")}</span><select id="ordem"><option value="relevancia">${T("Mais relevantes")}</option><option value="titulo">${T("Título")}</option><option value="recente">${T("Publicação mais recente")}</option></select></label>
  <label class="bt-op"><input type="checkbox" id="so-minha">${ico("place")}${T("Só a minha unidade")}</label>
  <button type="button" class="bt-cheio" data-novo>${ico("plus")}${T("Novo registro")}</button></div>
 <ol id="familias"></ol>
 <button type="button" id="mais-linhas" class="vaga" hidden></button>
 <div id="selecao" role="region" aria-label="${T("Registros selecionados")}" hidden><strong id="sel-n"></strong>
  <details class="menu"><summary class="bt-op">${ico("exportar")}${T("Exportar")}</summary><div class="dropdown">${["MARC21", "MARCXML", "UNIMARC"].map((x) => opcaoLote(x, `${T("aqui baixa o arquivo")} ${x}.`)).join("")}</div></details>
  <details class="menu"><summary class="bt-op">${ico("etiqueta")}${T("Etiquetas")}</summary><div class="dropdown">${opcaoLote("Etiquetas de lombada (PDF)", "aqui baixa o PDF.")}${opcaoLote("Adicionar a um lote", "aqui adiciona ao lote.")}${opcaoLote("Imprimir etiquetas", "aqui abre a impressão.")}</div></details>
  <details class="menu"><summary class="bt-op">${ico("editar")}${T("Mudar em lote")}</summary><div class="dropdown">${opcaoLote("Uma propriedade", "aqui muda uma propriedade.")}${opcaoLote("Os exemplares", "aqui muda os exemplares.")}${opcaoLote("Exemplares em lista", "aqui abre a lista de exemplares.")}${opcaoLote("Conferir identificadores", "aqui confere os identificadores.")}</div></details>
  <button type="button" class="bt-op" data-prev="aqui você escolhe a lista.">${ico("lists")}${T("Adicionar a uma lista")}</button><button type="button" class="bt-op" data-prev="aqui abre a reserva.">${ico("reserva")}${T("Reservar")}</button><button type="button" class="bt-op" data-prev="aqui abre a conferência antes de excluir.">${ico("lixo")}${T("Excluir…")}</button><button type="button" class="bt-leve" id="sel-limpa">${T("Limpar seleção")}</button></div>
</div>
<div id="tela-novo" hidden>
 <div class="novo-topo"><button type="button" class="bt-volta" data-sai-novo>${ico("prev")}<span>${T("Voltar à lista")}</span><kbd>Esc</kbd></button><h3>${T("Novo registro")}</h3></div>
 <section class="fonte"><form id="fonte-form" class="fonte-linha"><label class="cx"><span>${T("Comece pelo que está na sua mão: ISBN, ISSN, título ou endereço do registro")}</span><input id="fonte-q" autocomplete="off" placeholder="${T("Leia o código de barras ou digite")}"></label><button type="submit" class="bt-cheio">${ico("search")}${T("Buscar nas fontes")}</button><button type="button" class="bt-leve" data-prev="aqui a câmera lê a folha de rosto e propõe os campos.">${ico("camera")}${T("Fotografar a folha de rosto")}</button></form><ul id="fonte-achados"></ul><p class="dica">${T("Ou monte o registro à mão: comece pela obra e vá ligando os outros cards.")}</p></section>
 <ol class="novo-lona"></ol>
 <div class="novo-barra"><ul id="pend"></ul><span id="falta-novo" role="status"></span><button type="button" class="bt-cheio" id="salva-novo">${T("Salvar registro")}</button></div>
</div>
<div id="tela-leitor" hidden><div id="leitor-corpo"></div></div>
</div>
<datalist id="nomes"></datalist>
<p id="dica-liga" role="status" hidden><span></span><kbd>Esc</kbd></p>
<p id="recado" role="status" hidden></p>
<p id="aviso" role="status" hidden></p>
<dialog id="pop" aria-label="${T("Confirmar")}"></dialog>
<dialog id="janela" aria-labelledby="janela-t"></dialog>`;
$$("dialog").forEach((d) =>
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  }),
);
document.addEventListener("click", (e) =>
  $$("details.menu[open]").forEach((m) => {
    if (!m.contains(e.target)) m.open = false;
  }),
);

/* ---------- sample data ---------- */
const VAZIOS = {
  obra: [
    ["Título", [["Título variante", "title"]]],
    [
      "Conteúdo",
      [
        ["Material aplicado", "appliedMaterial"],
        ["Proporção da imagem", "aspectRatio"],
        ["Material de base", "baseMaterial"],
        ["Captação do conteúdo", "capture"],
        ["Dados cartográficos", "cartographicAttributes"],
        ["Organização e arranjo da coleção", "collectionArrangement"],
        ["Conteúdo de cor", "colorContent"],
        ["Acessibilidade do conteúdo", "contentAccessibility"],
        ["Data de copyright", "copyrightDate"],
        ["Registro de direito autoral e depósito legal", "copyrightRegistration"],
        ["Imagem da capa", "coverArt"],
        ["Dados da tese ou dissertação", "dissertation"],
        ["Duração", "duration"],
        ["Conjunto musical", "ensemble"],
        ["Tamanho do conjunto musical", "ensembleSize"],
        ["Identificador", "identifiedBy"],
        ["Conteúdo ilustrativo", "illustrativeContent"],
        ["Instrumento", "instrument"],
        ["Público a que se destina", "intendedAudience"],
        ["Modo de publicação", "issuance"],
        ["Tonalidade e modo", "keyMode"],
        ["Idioma", "language"],
        ["Data do ato legal", "legalDate"],
        ["Material", "material"],
        ["Material de", "materialOf"],
        ["Tipo de mídia", "media"],
        ["Componente do meio de execução", "mediumComponent"],
        ["Modo musical", "mode"],
        ["Formato da música notada", "musicFormat"],
        ["Tonalidade", "musicKey"],
        ["Meio musical", "musicMedium"],
        ["Número de opus", "musicOpusNumber"],
        ["Número de série da obra musical", "musicSerialNumber"],
        ["Número de catálogo temático", "musicThematicNumber"],
        ["Natureza do conteúdo", "natureOfContent"],
        ["Sistema de notação", "notation"],
        ["Data de criação da obra", "originDate"],
        ["Lugar de origem", "originPlace"],
        ["Data de fonograma", "phonogramDate"],
        ["Periodicidade da publicação", "pubFrequency"],
        ["Escala", "scale"],
        ["Numeração na série", "seriesEnumeration"],
        ["Conteúdo sonoro", "soundContent"],
        ["Conteúdo suplementar", "supplementaryContent"],
        ["Andamento", "tempo"],
        ["Condições de uso e acesso", "usageAndAccessPolicy"],
        ["Usa o meio de execução", "usesMediumOfPerformance"],
        ["Data de validade", "validDate"],
        ["Versão", "version"],
        ["Voz", "voice"],
      ],
    ],
    ["Contribuições", []],
    [
      "Assuntos",
      [
        ["Cobertura geográfica", "geographicCoverage"],
        ["Cobertura temporal", "temporalCoverage"],
      ],
    ],
    ["Classificação", []],
    [
      "Relações",
      [
        ["Absorção de", "absorbed"],
        ["Absorvido por", "absorbedBy"],
        ["Acompanhado de", "accompaniedBy"],
        ["Acompanha", "accompanies"],
        ["Arranjo", "arrangement"],
        ["Arranjo de", "arrangementOf"],
        ["Continua como", "continuedBy"],
        ["Continua em parte como", "continuedInPartBy"],
        ["Continuação em parte de", "continuesInPart"],
        ["Fonte dos dados", "dataSource"],
        ["Evento retratado", "eventContentOf"],
        ["Instrumento de pesquisa", "findingAid"],
        ["Instrumento de pesquisa de", "findingAidOf"],
        ["Tem derivado", "hasDerivative"],
        ["Equivalente a", "hasEquivalent"],
        ["Tem parte", "hasPart"],
        ["Na série", "hasSeries"],
        ["Na subsérie", "hasSubseries"],
        ["Tem índice", "index"],
        ["Índice de", "indexOf"],
        ["Publicado com", "issuedWith"],
        ["Fundido para formar", "mergedToForm"],
        ["Fusão de", "mergerOf"],
        ["Versão original", "originalVersion"],
        ["Versão original de", "originalVersionOf"],
        ["Outra edição", "otherEdition"],
        ["Outro formato físico", "otherPhysicalFormat"],
        ["Precedido por", "precededBy"],
        ["Referenciado por", "referencedBy"],
        ["Referencia", "references"],
        ["Recurso relacionado", "relatedTo"],
        ["Relação", "relation"],
        ["Substituído por", "replacedBy"],
        ["Substitui", "replacementOf"],
        ["Separado de", "separatedFrom"],
        ["Série que contém", "seriesOf"],
        ["Dividido em", "splitInto"],
        ["Subsérie que contém", "subseriesOf"],
        ["Sucedido por", "succeededBy"],
        ["Suplemento", "supplement"],
        ["Traduzido como", "translation"],
        ["Related works", ""],
      ],
    ],
    [
      "Notas",
      [
        ["Fonte de aquisição", "acquisitionSource"],
        ["Condições de aquisição", "acquisitionTerms"],
        ["Nota de prêmios", "awards"],
        ["Nota de créditos", "credits"],
        ["Histórico de custódia", "custodialHistory"],
        ["Histórico da obra", "historyOfWork"],
        ["Nota", "note"],
        ["Citação recomendada", "preferredCitation"],
        ["Crítica ou resenha", "review"],
        ["Sumário", "tableOfContents"],
      ],
    ],
    ["Metadados administrativos", [["Metadados administrativos", "adminMetadata"]]],
  ],
  inst: [
    ["Título", [["Título variante", "title"]]],
    ["Responsabilidade", [["Contribuição e função", "contribution"]]],
    ["Edição", [["Numeração da edição", "editionEnumeration"]]],
    [
      "Publicação, produção e distribuição",
      [
        ["Data de copyright", "copyrightDate"],
        ["Registro de direito autoral e depósito legal", "copyrightRegistration"],
        ["Indicação de distribuição", "distributionStatement"],
        ["Indicação de fabricação", "manufactureStatement"],
        ["Data de fonograma", "phonogramDate"],
        ["Indicação de produção", "productionStatement"],
        ["Indicação dos responsáveis pela publicação", "provisionActivityStatement"],
        ["Indicação de publicação", "publicationStatement"],
      ],
    ],
    [
      "Descrição física",
      [
        ["Material aplicado", "appliedMaterial"],
        ["Material aplicado em", "appliedMaterialOf"],
        ["Material de base", "baseMaterial"],
        ["Material de base de", "baseMaterialOf"],
        ["Encadernação", "binding"],
        ["Formato bibliográfico", "bookFormat"],
        ["Captação do conteúdo", "capture"],
        ["Organização e arranjo da coleção", "collectionArrangement"],
        ["Imagem da capa", "coverArt"],
        ["Característica digital", "digitalCharacteristic"],
        ["Emulsão", "emulsion"],
        ["Tamanho da letra", "fontSize"],
        ["Geração", "generation"],
        ["Disposição do conteúdo", "layout"],
        ["Material", "material"],
        ["Material de", "materialOf"],
        ["Montagem", "mount"],
        ["Lugar de origem", "originPlace"],
        ["Polaridade", "polarity"],
        ["Método de produção", "productionMethod"],
        ["Característica de projeção", "projectionCharacteristic"],
        ["Grau de redução", "reductionRatio"],
        ["Relevo", "relief"],
        ["Característica do som", "soundCharacteristic"],
        ["Requisitos de equipamento ou sistema", "systemRequirement"],
        ["Condições de uso e acesso", "usageAndAccessPolicy"],
        ["Característica do vídeo", "videoCharacteristic"],
      ],
    ],
    [
      "Mídia e suporte",
      [
        ["Classes of the Instance", ""],
        ["Tipo de suporte", "carrier"],
        ["Tipo de mídia", "media"],
      ],
    ],
    [
      "Conteúdo",
      [
        ["Proporção da imagem", "aspectRatio"],
        ["Dados cartográficos", "cartographicAttributes"],
        ["Classificação", "classification"],
        ["Conteúdo de cor", "colorContent"],
        ["Acessibilidade do conteúdo", "contentAccessibility"],
        ["Dados da tese ou dissertação", "dissertation"],
        ["Duração", "duration"],
        ["Primeira parte ou fascículo", "firstIssue"],
        ["Periodicidade", "frequency"],
        ["Gênero/forma", "genreForm"],
        ["Conteúdo ilustrativo", "illustrativeContent"],
        ["Público a que se destina", "intendedAudience"],
        ["Última parte ou fascículo", "lastIssue"],
        ["Formato da música notada", "musicFormat"],
        ["Natureza do conteúdo", "natureOfContent"],
        ["Sistema de notação", "notation"],
        ["Periodicidade da publicação", "pubFrequency"],
        ["Escala", "scale"],
        ["Conteúdo sonoro", "soundContent"],
        ["Situação", "status"],
        ["Assunto", "subject"],
        ["Conteúdo suplementar", "supplementaryContent"],
      ],
    ],
    ["Identificadores", [["Identificador", "identifiedBy"]]],
    [
      "Série",
      [
        ["Na série", "hasSeries"],
        ["Na subsérie", "hasSubseries"],
        ["Numeração na série", "seriesEnumeration"],
        ["Série que contém", "seriesOf"],
        ["Numeração na subsérie", "subseriesEnumeration"],
        ["Subsérie que contém", "subseriesOf"],
        ["Indicação de subsérie", "subseriesStatement"],
      ],
    ],
    [
      "Relações",
      [
        ["Contained in", ""],
        ["Absorção de", "absorbed"],
        ["Absorvido por", "absorbedBy"],
        ["Acompanhado de", "accompaniedBy"],
        ["Acompanha", "accompanies"],
        ["Continua como", "continuedBy"],
        ["Continua em parte como", "continuedInPartBy"],
        ["Continuação de", "continues"],
        ["Continuação em parte de", "continuesInPart"],
        ["Fonte dos dados", "dataSource"],
        ["Derivado de", "derivativeOf"],
        ["Instrumento de pesquisa", "findingAid"],
        ["Instrumento de pesquisa de", "findingAidOf"],
        ["Tem derivado", "hasDerivative"],
        ["Equivalente a", "hasEquivalent"],
        ["Tem parte", "hasPart"],
        ["Reproduzido como", "hasReproduction"],
        ["Tem índice", "index"],
        ["Índice de", "indexOf"],
        ["Publicado com", "issuedWith"],
        ["Fundido para formar", "mergedToForm"],
        ["Fusão de", "mergerOf"],
        ["Versão original", "originalVersion"],
        ["Versão original de", "originalVersionOf"],
        ["Outra edição", "otherEdition"],
        ["Outro formato físico", "otherPhysicalFormat"],
        ["Parte de", "partOf"],
        ["Precedido por", "precededBy"],
        ["Referenciado por", "referencedBy"],
        ["Referencia", "references"],
        ["Recurso relacionado", "relatedTo"],
        ["Relação", "relation"],
        ["Substituído por", "replacedBy"],
        ["Substitui", "replacementOf"],
        ["Reprodução de", "reproductionOf"],
        ["Separado de", "separatedFrom"],
        ["Dividido em", "splitInto"],
        ["Sucedido por", "succeededBy"],
        ["Suplemento", "supplement"],
        ["Suplemento de", "supplementTo"],
        ["Traduzido como", "translation"],
        ["Tradução de", "translationOf"],
      ],
    ],
    [
      "Notas",
      [
        ["Fonte de aquisição", "acquisitionSource"],
        ["Condições de aquisição", "acquisitionTerms"],
        ["Nota de prêmios", "awards"],
        ["Nota de créditos", "credits"],
        ["Histórico de custódia", "custodialHistory"],
        ["Nota", "note"],
        ["Citação recomendada", "preferredCitation"],
        ["Crítica ou resenha", "review"],
        ["Resumo", "summary"],
        ["Sumário", "tableOfContents"],
      ],
    ],
    ["Localização eletrônica", [["Localização eletrônica", "electronicLocator"]]],
    ["Metadados administrativos", []],
  ],
};
/* Dados de exemplo. Obras reais em domínio público; edições, ISBN, exemplares e leitores são inventados. */
const UN = { c: "Biblioteca Central", n: "Unidade Norte" },
  LO = { g: "Acervo geral", r: "Referência", i: "Infantojuvenil", m: "Mapoteca", v: "Audiovisual" };
const AUT = {
  machado: { t: "pessoa", n: "Assis, Machado de, 1839-1908", v: ["Machado de Assis", "Joaquim Maria Machado de Assis"] },
  moura: { t: "pessoa", n: "Moura, Carla" },
  ward: { t: "pessoa", n: "Ward, Helen" },
  lima: { t: "pessoa", n: "Lima, Otávio" },
  prado: { t: "pessoa", n: "Prado, Inês" },
  inst: { t: "org", n: "Instituto Exemplo de Letras" },
  serv: { t: "org", n: "Serviço Cartográfico Exemplo" },
  fic: { t: "assunto", n: "Ficção brasileira" },
  ciu: { t: "assunto", n: "Ciúme" },
  rio: { t: "lugar", n: "Rio de Janeiro (RJ)" },
  lou: { t: "assunto", n: "Loucura" },
  crit: { t: "assunto", n: "Literatura brasileira -- História e crítica" },
  imp: { t: "periodo", n: "Brasil -- Império, 1822-1889" },
  conto: { t: "assunto", n: "Contos brasileiros" },
  carta: { t: "assunto", n: "Cartas brasileiras" },
  retr: { t: "assunto", n: "Retratos" },
  canc: { t: "assunto", n: "Canções -- Brasil" },
  jogo: { t: "assunto", n: "Jogos educativos" },
  ling: { t: "assunto", n: "Linguística de corpus" },
  map: { t: "assunto", n: "Mapas urbanos" },
};
const TIPO_AUT = {
  pessoa: ["Pessoa", "pessoa"],
  org: ["Entidade", "org"],
  lugar: ["Lugar", "lugar"],
  assunto: ["Assunto", "assunto"],
  periodo: ["Período", "periodo"],
  evento: ["Evento", "evento"],
  familia: ["Família", "familia"],
};
const PAPEIS = [
  "Autor",
  "Tradutor",
  "Ilustrador",
  "Organizador",
  "Editor literário",
  "Prefaciador",
  "Narrador",
  "Diretor",
  "Compositor",
  "Cartógrafo",
  "Fotógrafo",
  "Assunto",
];
/* as subclasses de bf:Work e bf:Instance da ontologia da LC, com os nomes que o Elzevir usa em português */
const CLASSES = {
  Text: "Texto",
  Monograph: "Monografia",
  Serial: "Publicação seriada",
  Series: "Série",
  Integrating: "Recurso integrante",
  Collection: "Coleção",
  Arrangement: "Arranjo",
  Manuscript: "Manuscrito",
  NotatedMusic: "Música notada",
  NotatedMovement: "Movimento notado",
  Audio: "Áudio",
  MusicAudio: "Áudio musical",
  NonMusicAudio: "Áudio não musical",
  MovingImage: "Imagem em movimento",
  StillImage: "Imagem fixa",
  Cartography: "Cartografia",
  Dataset: "Conjunto de dados",
  Multimedia: "Programa ou multimídia",
  MixedMaterial: "Material misto",
  Kit: "Kit",
  Object: "Objeto tridimensional",
};
const SUPORTES = {
  Print: "Impresso",
  Electronic: "Eletrônico",
  Disc: "Disco",
  Microform: "Microforma",
  Tactile: "Tátil",
  Archival: "Sob controle arquivístico",
};
const SIT = {
  livre: ["Disponível", "livre"],
  emp: ["Emprestado", "emp"],
  res: ["Reservado para um leitor", "res"],
  tran: ["Em trânsito", "tran"],
  local: ["Não circula", "local"],
  fora: ["Perdido ou danificado", "fora"],
  ret: ["Retirado", "ret"],
};
let _x = 1200;
const ex = (num, un = "c", loc = "g", sit = "livre", mais = {}) => {
  const n = ++_x;
  return { id: "x" + n, bc: "00" + n, tombo: "2025/0" + (n - 1100), num, un, loc, sit, col: "Literatura", pol: "Livro, 14 dias", preco: "", nota: "", ...mais };
};
const emp = (num, dias, un = "c") => ex(num, un, "g", "emp", { ate: prazo(dias) });
const cp = (m, fonte) => ({ m, fonte });
const FAMS = [
  {
    id: "f2",
    obras: [
      {
        id: "w3",
        titulo: "Memórias póstumas de Brás Cubas",
        idioma: "Português",
        classe: "Text",
        forma: "Romance",
        publico: "Adulto",
        cdd: "869.3",
        data: "1881",
        resumo: "Um defunto autor conta, sem pressa e sem remorso, a própria vida: os amores com Virgília, a política e o emplasto que não chegou a existir.",
        contrib: [["machado", "Autor", 1]],
        assuntos: ["fic", "imp"],
        inst: [
          {
            id: "i6",
            titulo: "Memórias póstumas de Brás Cubas",
            resp: "Machado de Assis",
            edicao: "2ª edição",
            local: "São Paulo",
            editora: "Editora Modelo",
            data: "2008",
            ext: "240 p.",
            dim: "21 cm",
            isbn: "9786500000061",
            sup: "Print",
            capas: [cp("lapide", "Open Library")],
            ex: [ex("869.3 A848m"), emp("869.3 A848m", 2), ex("869.3 A848m", "n", "g", "tran")],
            emprestimos: 1,
          },
          {
            id: "i7",
            titulo: "Memórias póstumas de Brás Cubas",
            resp: "Machado de Assis",
            local: "Curitiba",
            editora: "Livraria Exemplo",
            data: "2019",
            ext: "264 p.",
            dim: "23 cm",
            isbn: "9786500000078",
            sup: "Print",
            capas: [cp("arco", "Amazon")],
            ex: [ex("869.3 A848m")],
          },
        ],
      },
    ],
  },
  {
    id: "f3",
    obras: [
      {
        id: "w4",
        titulo: "O alienista",
        idioma: "Português",
        classe: "Text",
        forma: "Novela",
        publico: "Adolescente",
        cdd: "869.3",
        data: "1882",
        resumo: "Em Itaguaí, o doutor Simão Bacamarte abre a Casa Verde para estudar a loucura e acaba recolhendo quase toda a vila.",
        contrib: [["machado", "Autor", 1]],
        assuntos: ["fic", "lou"],
        inst: [
          {
            id: "i8",
            titulo: "O alienista",
            resp: "Machado de Assis",
            local: "Curitiba",
            editora: "Livraria Exemplo",
            data: "2011",
            ext: "96 p.",
            dim: "18 cm",
            isbn: "9786500000085",
            sup: "Print",
            capas: [cp("casa", "Enviada pela biblioteca")],
            ex: [ex("869.3 A848a"), ex("869.3 A848a")],
          },
        ],
      },
    ],
  },
  {
    id: "f6",
    obras: [
      {
        id: "w7",
        titulo: "Missa do galo",
        sub: "curta-metragem",
        idioma: "Português",
        classe: "MovingImage",
        forma: "Filme de ficção",
        publico: "Adulto",
        cdd: "791.43",
        contrib: [
          ["prado", "Diretor", 1],
          ["machado", "Autor da obra original"],
        ],
        assuntos: ["conto"],
        inst: [
          {
            id: "i11",
            titulo: "Missa do galo",
            resp: "direção de Inês Prado",
            local: "Rio de Janeiro",
            editora: "Filmes Modelo",
            data: "2006",
            ext: "1 disco (22 min) : son., color.",
            dim: "12 cm",
            isbn: "",
            sup: "Disc",
            capas: [cp("vela", "Enviada pela biblioteca")],
            ex: [ex("DVD 791.43 M678", "c", "v")],
          },
        ],
      },
    ],
  },
  {
    id: "f1",
    hub: { id: "h1", titulo: "Dom Casmurro" },
    obras: [
      {
        id: "w1",
        titulo: "Dom Casmurro",
        idioma: "Português",
        classe: "Text",
        forma: "Romance",
        publico: "Adulto",
        cobertura: "Rio de Janeiro, século XIX",
        cdd: "869.3",
        data: "1899",
        resumo:
          "Bento Santiago, já velho e solitário, reconstitui a juventude em Mata-cavalos, o seminário e o casamento com Capitu, e tenta provar uma traição que o relato nunca confirma.",
        contrib: [
          ["machado", "Autor", 1],
          ["moura", "Ilustrador"],
        ],
        assuntos: ["fic", "ciu", "rio"],
        inst: [
          {
            id: "i1",
            titulo: "Dom Casmurro",
            resp: "Machado de Assis ; ilustrações de Carla Moura",
            edicao: "3ª edição",
            local: "Curitiba",
            editora: "Livraria Exemplo",
            data: "2016",
            ext: "256 p. : il.",
            dim: "21 cm",
            isbn: "9786500000016",
            serie: "Leituras da casa ; 4",
            sup: "Print",
            nota: "Inclui glossário.",
            capas: [cp("ondas", "Open Library"), cp("janela", "Enviada pela biblioteca"), cp("trem", "Google Books")],
            ex: [
              ex("869.3 A848d"),
              ex("869.3 A848d"),
              ex("869.3 A848d", "n", "i"),
              emp("869.3 A848d", 11),
              ex("869.3 A848d", "c", "g", "res"),
              ex("869.3 A848d", "c", "r", "local"),
            ],
            emprestimos: 1,
            reservas: 3,
          },
          {
            id: "i2",
            titulo: "Dom Casmurro",
            resp: "Machado de Assis",
            edicao: "12ª edição",
            local: "São Paulo",
            editora: "Editora Modelo",
            data: "1998",
            ext: "208 p.",
            dim: "18 cm",
            isbn: "9786500000023",
            sup: "Print",
            capas: [cp("casas", "Amazon")],
            ex: [ex("869.3 A848d"), emp("869.3 A848d", 7), ex("869.3 A848d", "n")],
            emprestimos: 1,
          },
          {
            id: "i3",
            titulo: "Dom Casmurro",
            resp: "Machado de Assis",
            local: "Rio de Janeiro",
            editora: "Casa do Livro",
            data: "2004",
            ext: "232 p.",
            dim: "21 cm",
            isbn: "9786500000030",
            sup: "Print",
            capas: [cp("sol", "Open Library")],
            ex: [ex("869.3 A848d", "n")],
          },
          {
            id: "i4",
            titulo: "Dom Casmurro",
            resp: "Machado de Assis",
            local: "Porto Alegre",
            editora: "Pampa",
            data: "2010",
            ext: "1 arquivo (EPUB)",
            dim: "",
            isbn: "9786500000047",
            sup: "Electronic",
            capas: [],
            ex: [],
            digital: "Publicado",
          },
        ],
      },
      {
        id: "w2",
        titulo: "Dom Casmurro: a novel",
        idioma: "Inglês",
        classe: "Text",
        forma: "Romance",
        publico: "Adulto",
        cdd: "869.3",
        rel: "Tradução",
        contrib: [
          ["machado", "Autor", 1],
          ["ward", "Tradutor"],
        ],
        assuntos: ["fic"],
        falta: ["Resumo"],
        inst: [
          {
            id: "i5",
            titulo: "Dom Casmurro: a novel",
            resp: "Machado de Assis ; translated by Helen Ward",
            local: "London",
            editora: "Sample House",
            data: "2009",
            ext: "258 p.",
            dim: "20 cm",
            isbn: "9786500000054",
            sup: "Print",
            capas: [cp("trem", "Google Books")],
            ex: [ex("869.3 A848d.i"), ex("869.3 A848d.i", "n")],
          },
        ],
      },
    ],
  },
  {
    id: "f4",
    obras: [
      {
        id: "w5",
        titulo: "Quincas Borba",
        idioma: "Português",
        classe: "Text",
        forma: "Romance",
        publico: "Adulto",
        cdd: "869.3",
        data: "1891",
        resumo: "Rubião herda a fortuna, o cão e a filosofia do amigo, e leva os três para a corte.",
        contrib: [["machado", "Autor", 1]],
        assuntos: ["fic", "rio"],
        inst: [
          {
            id: "i9",
            titulo: "Quincas Borba",
            resp: "Machado de Assis",
            local: "São Paulo",
            editora: "Editora Modelo",
            data: "1999",
            ext: "280 p.",
            dim: "21 cm",
            isbn: "9786500000092",
            sup: "Print",
            capas: [cp("cao", "Open Library")],
            ex: [ex("869.3 A848q"), ex("869.3 A848q", "c", "g", "fora")],
          },
        ],
      },
    ],
  },
  {
    id: "f5",
    obras: [
      {
        id: "w6",
        titulo: "Esaú e Jacó",
        sub: "leitura integral",
        idioma: "Português",
        classe: "NonMusicAudio",
        forma: "Audiolivro",
        publico: "Adulto",
        cdd: "869.3",
        data: "1904",
        contrib: [
          ["machado", "Autor", 1],
          ["lima", "Narrador"],
        ],
        assuntos: ["fic"],
        inst: [
          {
            id: "i10",
            titulo: "Esaú e Jacó: leitura integral",
            resp: "Machado de Assis ; narração de Otávio Lima",
            local: "São Paulo",
            editora: "Voz Exemplo",
            data: "2014",
            ext: "8 discos (9 h 40 min)",
            dim: "12 cm",
            isbn: "",
            sup: "Disc",
            capas: [cp("dois", "Enviada pela biblioteca")],
            ex: [ex("CD 869.3 A848e", "c", "v")],
          },
        ],
      },
    ],
  },
  {
    id: "f7",
    obras: [
      {
        id: "w8",
        titulo: "Cadernos machadianos",
        idioma: "Português",
        classe: "Serial",
        forma: "Periódico",
        publico: "Especializado",
        cdd: "869.09",
        contrib: [["inst", "Editor literário", 1]],
        assuntos: ["crit"],
        inst: [
          {
            id: "i12",
            titulo: "Cadernos machadianos",
            resp: "Instituto Exemplo de Letras",
            local: "Curitiba",
            editora: "Instituto Exemplo de Letras",
            data: "2010-",
            ext: "v. ; semestral",
            dim: "24 cm",
            isbn: "",
            issn: "0000-0019",
            sup: "Print",
            capas: [cp("faixas", "Enviada pela biblioteca")],
            assinaturas: 1,
            ex: [ex("P 869.09 C122 v.14", "c", "r", "local"), ex("P 869.09 C122 v.15", "c", "r", "local")],
          },
        ],
      },
    ],
  },
  {
    id: "f8",
    obras: [
      {
        id: "w9",
        titulo: "Planta da cidade do Rio de Janeiro no tempo de Machado",
        idioma: "Português",
        classe: "Cartography",
        forma: "Mapa",
        publico: "Geral",
        cobertura: "Rio de Janeiro, 1870-1908",
        cdd: "912.8153",
        contrib: [["serv", "Cartógrafo", 1]],
        assuntos: ["map", "rio", "imp"],
        inst: [
          {
            id: "i13",
            titulo: "Planta da cidade do Rio de Janeiro no tempo de Machado",
            resp: "Serviço Cartográfico Exemplo",
            local: "Rio de Janeiro",
            editora: "Serviço Cartográfico Exemplo",
            data: "1985",
            ext: "1 mapa : color.",
            dim: "70 x 90 cm",
            isbn: "",
            sup: "Print",
            capas: [cp("mapa", "Enviada pela biblioteca")],
            ex: [ex("MAPA 912.8153 P713", "c", "m", "local")],
          },
        ],
      },
    ],
  },
  {
    id: "f9",
    obras: [
      {
        id: "w10",
        titulo: "Canções sobre versos de Machado de Assis",
        idioma: "Português",
        classe: "NotatedMusic",
        forma: "Partitura",
        publico: "Músicos",
        cdd: "782.42",
        contrib: [
          ["lima", "Compositor", 1],
          ["machado", "Autor do texto"],
        ],
        assuntos: ["canc"],
        inst: [
          {
            id: "i14",
            titulo: "Canções sobre versos de Machado de Assis",
            resp: "Otávio Lima",
            local: "São Paulo",
            editora: "Pauta Exemplo",
            data: "1992",
            ext: "1 partitura (48 p.)",
            dim: "31 cm",
            isbn: "",
            sup: "Print",
            capas: [cp("pauta", "Enviada pela biblioteca")],
            ex: [ex("784.3 L732c")],
          },
        ],
      },
    ],
  },
  {
    id: "f10",
    obras: [
      {
        id: "w11",
        titulo: "Retratos de Machado de Assis",
        idioma: "Sem texto",
        classe: "StillImage",
        forma: "Fotografias",
        publico: "Geral",
        cdd: "779.2",
        contrib: [["prado", "Organizador", 1]],
        assuntos: ["retr"],
        falta: ["Idioma", "Resumo"],
        inst: [
          {
            id: "i15",
            titulo: "Retratos de Machado de Assis",
            resp: "organização de Inês Prado",
            local: "Rio de Janeiro",
            editora: "Casa do Livro",
            data: "2001",
            ext: "24 fotografias",
            dim: "30 cm",
            isbn: "",
            sup: "Archival",
            capas: [],
            ex: [ex("F 779.2 R438", "c", "r", "local")],
          },
        ],
      },
    ],
  },
  {
    id: "f11",
    obras: [
      {
        id: "w12",
        titulo: "Cartas a um editor",
        idioma: "Português",
        classe: "Manuscript",
        forma: "Correspondência",
        publico: "Especializado",
        cdd: "869.6",
        contrib: [["machado", "Autor", 1]],
        assuntos: ["carta"],
        inst: [
          {
            id: "i16",
            titulo: "Cartas a um editor",
            resp: "Machado de Assis",
            local: "Rio de Janeiro",
            editora: "",
            data: "1895-1902",
            ext: "31 cartas",
            dim: "",
            isbn: "",
            sup: "Archival",
            capas: [],
            ex: [ex("MS 869.6 A848c", "c", "r", "local")],
          },
        ],
      },
    ],
  },
  {
    id: "f12",
    obras: [
      {
        id: "w13",
        titulo: "Contos para ler com os dedos",
        idioma: "Português",
        classe: "Text",
        forma: "Conto",
        publico: "Leitores de braile",
        cdd: "869.3",
        contrib: [["machado", "Autor", 1]],
        assuntos: ["conto"],
        inst: [
          {
            id: "i17",
            titulo: "Contos para ler com os dedos",
            resp: "Machado de Assis",
            local: "São Paulo",
            editora: "Editora Modelo",
            data: "2012",
            ext: "2 v. em braile",
            dim: "30 cm",
            isbn: "9786500000108",
            sup: "Tactile",
            capas: [cp("braile", "Enviada pela biblioteca")],
            ex: [ex("B 869.3 A848c v.1"), ex("B 869.3 A848c v.2")],
          },
        ],
      },
    ],
  },
  {
    id: "f13",
    obras: [
      {
        id: "w14",
        titulo: "Quem disse isto? Personagens de Machado",
        idioma: "Português",
        classe: "Kit",
        forma: "Jogo",
        publico: "Adolescente",
        cdd: "793.73",
        contrib: [["prado", "Autor", 1]],
        assuntos: ["jogo"],
        inst: [
          {
            id: "i18",
            titulo: "Quem disse isto? Personagens de Machado",
            resp: "Inês Prado",
            local: "Curitiba",
            editora: "Livraria Exemplo",
            data: "2018",
            ext: "1 jogo (60 cartas, 1 tabuleiro)",
            dim: "28 x 28 x 6 cm",
            isbn: "",
            sup: "Print",
            capas: [cp("dado", "Enviada pela biblioteca")],
            ex: [ex("K 793.73 P896q", "n", "i")],
          },
        ],
      },
    ],
  },
  {
    id: "f14",
    obras: [
      {
        id: "w15",
        titulo: "Frequência de palavras nos romances de Machado",
        idioma: "Português",
        classe: "Dataset",
        forma: "Tabelas",
        publico: "Pesquisadores",
        cdd: "869.09",
        contrib: [["inst", "Autor", 1]],
        assuntos: ["ling", "crit"],
        inst: [
          {
            id: "i19",
            titulo: "Frequência de palavras nos romances de Machado",
            resp: "Instituto Exemplo de Letras",
            local: "Curitiba",
            editora: "Instituto Exemplo de Letras",
            data: "2021",
            ext: "1 arquivo (CSV)",
            dim: "",
            isbn: "",
            sup: "Electronic",
            capas: [],
            ex: [],
            digital: "Publicado",
          },
        ],
      },
    ],
  },
  {
    id: "f15",
    obras: [
      {
        id: "w16",
        titulo: "Obra completa de Machado de Assis",
        idioma: "Português",
        classe: "Collection",
        forma: "Obras completas",
        publico: "Adulto",
        cdd: "869.3",
        contrib: [
          ["machado", "Autor", 1],
          ["prado", "Organizador"],
        ],
        assuntos: ["fic", "conto"],
        inst: [
          {
            id: "i20",
            titulo: "Obra completa de Machado de Assis",
            resp: "organização de Inês Prado",
            local: "Rio de Janeiro",
            editora: "Casa do Livro",
            data: "1997",
            ext: "3 v.",
            dim: "18 cm",
            isbn: "9786500000115",
            sup: "Print",
            capas: [cp("faixas", "Open Library")],
            ex: [ex("869.3 A848 v.1"), ex("869.3 A848 v.2"), ex("869.3 A848 v.3")],
          },
        ],
      },
    ],
  },
];
/* registros achados "em outras bibliotecas", para a tela de novo registro */
const FONTES = [
  {
    fonte: "Biblioteca de exemplo A (Z39.50)",
    titulo: "Helena",
    resp: "Machado de Assis",
    edicao: "5ª edição",
    local: "São Paulo",
    editora: "Editora Modelo",
    data: "2005",
    ext: "224 p.",
    dim: "21 cm",
    isbn: "9786500000122",
    aut: ["machado"],
    assuntos: ["fic"],
    cdd: "869.3",
    pontos: "18 de 20",
  },
  {
    fonte: "Biblioteca de exemplo B (SRU)",
    titulo: "Helena",
    resp: "Machado de Assis",
    local: "São Paulo",
    editora: "Editora Modelo",
    data: "2005",
    ext: "224 p.",
    dim: "",
    isbn: "9786500000122",
    aut: ["machado"],
    assuntos: [],
    cdd: "",
    pontos: "11 de 20",
  },
];
/* Capas desenhadas para o exemplo. No sistema, aqui entra a imagem da capa do registro. */
const CAPA = {
  ondas: [
    "#0f3b46",
    "#e9dcc0",
    (c) =>
      `<g fill="none" stroke="${c}" stroke-width="2.200">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M-6 ${46 + i * 12}c21-${19 - i * 2} 42-${19 - i * 2} 63 0s42 ${19 - i * 2} 69 0"/>`).join("")}</g><circle cx="82" cy="36" r="10" fill="#d98c4a"/>`,
  ],
  janela: [
    "#e7e1d2",
    "#7b2f35",
    (c) =>
      `<rect x="26" y="34" width="68" height="84" fill="${c}"/><path d="M26 34h30c0 34-8 62-30 78zM94 34H64c0 34 8 62 30 78z" fill="#c9a24b"/><path d="M60 34v84" stroke="#e7e1d2" stroke-width="2"/>`,
  ],
  trem: [
    "#23406b",
    "#f0e6d2",
    (c) =>
      `<path d="M0 104h120M0 112h120" stroke="${c}" stroke-width="2"/><path d="M20 98V66h26v32zM50 98V72h54v26z" fill="${c}"/><g fill="#23406b"><path d="M25 72h16v11H25zM56 78h10v9H56zM71 78h10v9H71zM86 78h10v9H86z"/></g><path d="M27 60c-3-12 8-12 7-22 9 7 24-1 26-9" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
  ],
  casas: [
    "#c8553d",
    "#fdf0d5",
    (c) =>
      `<g fill="${c}"><path d="M8 116V74l15-12 15 12v42zM42 116V60h22v56zM68 116V78l22-18 22 18v38z"/></g><g fill="#c8553d"><path d="M19 82h8v12h-8zM48 68h10v12H48zM48 90h10v26H48zM84 84h12v14H84z"/></g>`,
  ],
  sol: [
    "#f0b647",
    "#5a2a27",
    (c) =>
      `<circle cx="60" cy="82" r="26" fill="${c}"/><g stroke="${c}" stroke-width="3">${[...Array(16)].map((_, i) => `<path d="M60 48v-12" transform="rotate(${i * 22.5} 60 82)"/>`).join("")}</g>`,
  ],
  lapide: [
    "#d9dcd6",
    "#2b3a35",
    (c) =>
      `<path d="M32 120V72a28 28 0 0 1 56 0v48z" fill="${c}"/><path d="M46 76h28M46 86h28M46 96h16" stroke="#d9dcd6" stroke-width="2.500"/><path d="M10 120h100" stroke="${c}" stroke-width="3"/>`,
  ],
  arco: [
    "#4c2b4f",
    "#f3d9b1",
    (c) =>
      `<g fill="none" stroke="${c}" stroke-width="3">${[14, 24, 34, 44].map((r) => `<path d="M${60 - r} 122V${88}a${r} ${r} 0 0 1 ${2 * r} 0v34"/>`).join("")}</g>`,
  ],
  casa: [
    "#2f6b4f",
    "#f4efe1",
    (c) =>
      `<path d="M14 118V70h92v48z" fill="${c}"/><path d="M8 70 60 42l52 28z" fill="#1d4633"/><g fill="#2f6b4f">${[24, 42, 60, 78].map((x) => `<path d="M${x} 80h11v14h-11z"/>`).join("")}<path d="M52 100h16v18H52z"/></g>`,
  ],
  cao: [
    "#b7c9d3",
    "#33272a",
    (c) =>
      `<path d="M30 118V84c0-10 8-16 20-16h20l8-18 8 12 14 4-6 14H82v38H72V98H46v20z" fill="${c}"/><path d="M30 86c-10-2-14-10-12-18" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  ],
  dois: [
    "#1d2b4a",
    "#e8b04b",
    (c) =>
      `<circle cx="47" cy="82" r="26" fill="none" stroke="${c}" stroke-width="4"/><circle cx="73" cy="82" r="26" fill="none" stroke="#e9ecf4" stroke-width="4"/>`,
  ],
  vela: [
    "#141414",
    "#f2c879",
    (c) =>
      `<path d="M52 118V82h16v36z" fill="#ece7dc"/><path d="M60 44c10 14 10 22 0 30-10-8-10-16 0-30z" fill="${c}"/><path d="M60 82v-10" stroke="#ece7dc" stroke-width="2"/>`,
  ],
  faixas: ["#efe9dc", "#1f4e5f", (c) => `<g fill="${c}">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${44 + i * 14}h${120 - i * 16}v7H0z"/>`).join("")}</g>`],
  mapa: [
    "#e4e0cf",
    "#2c6e74",
    (c) =>
      `<path d="M0 60c30 6 26 30 52 30s28-34 68-26v66H0z" fill="${c}" opacity=".85"/><g fill="none" stroke="#a4552f" stroke-width="1.600"><path d="M10 34l40 34 26-30 34 14M50 68l-8 20M76 38l6 22"/></g>`,
  ],
  pauta: [
    "#f3ede0",
    "#6b1f3a",
    (c) =>
      `<g stroke="${c}" stroke-width="1.300">${[0, 1, 2, 3, 4].map((i) => `<path d="M8 ${66 + i * 9}h104"/>`).join("")}</g><g fill="${c}"><ellipse cx="34" cy="98" rx="6" ry="4.500"/><ellipse cx="60" cy="88" rx="6" ry="4.500"/><ellipse cx="88" cy="79" rx="6" ry="4.500"/><path d="M39 98V68h1.800v30zM65 88V58h1.800v30zM93 79V50h1.800v29z"/></g>`,
  ],
  braile: [
    "#3a3f6b",
    "#ffffff",
    (c) =>
      `<g fill="${c}">${[
        [30, 56],
        [30, 72],
        [46, 56],
        [70, 56],
        [86, 72],
        [70, 88],
        [30, 104],
        [46, 104],
        [70, 104],
        [86, 104],
        [46, 88],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`)
        .join("")}</g>`,
  ],
  dado: [
    "#e06a3b",
    "#fff6e6",
    (c) =>
      `<rect x="34" y="56" width="52" height="52" rx="8" fill="${c}" transform="rotate(-10 60 82)"/><g fill="#e06a3b" transform="rotate(-10 60 82)"><circle cx="47" cy="69" r="4.500"/><circle cx="73" cy="69" r="4.500"/><circle cx="60" cy="82" r="4.500"/><circle cx="47" cy="95" r="4.500"/><circle cx="73" cy="95" r="4.500"/></g>`,
  ],
};
const clara = (h) => {
  const n = parseInt(h.slice(1), 16);
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150;
};
function linhas(texto, m) {
  const o = [];
  let l = "";
  for (const p of texto.split(" ")) {
    if ((l + " " + p).trim().length > m && l) {
      o.push(l);
      l = p;
    } else l = (l + " " + p).trim();
  }
  o.push(l);
  return o.slice(0, 4);
}
function capaSVG(m, titulo) {
  const k = CAPA[m];
  if (!k) return "";
  const [f, c, d] = k,
    ls = linhas(titulo.split(":")[0], 15),
    tx = clara(f) ? "#1b1b1b" : "#fbf7ee",
    s = ls.length > 2 ? 9.5 : 11.5;
  return `<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="180" fill="${f}"/>${d(c)}<g fill="${tx}" font-family="Libre Caslon Text,serif" text-anchor="middle"><text x="60" y="20" font-size="7">${m === "faixas" || m === "mapa" ? "" : "Machado de Assis"}</text>${ls.map((x, i) => `<text x="60" y="${(ls.length > 2 ? 138 : 142) + i * (s + 1.5)}" font-size="${s}">${x}</text>`).join("")}</g></svg>`;
}
/* Lista de registros e catalogação em cards. Tudo sai de um estado (S) e dos dados (FAMS); nada vai para o servidor. */
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const I = (n, c = "") => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true"><use href="${ICONES}#i-${n}"/></svg>`;
const S = {
  tela: "lista",
  ordem: "relevancia",
  aberto: null,
  foco: null,
  edita: null,
  mostra: {},
  sel: new Set(),
  limite: 3,
  rasc: null,
  leitor: null,
  escolha: null,
  so: false,
  anim: !matchMedia("(prefers-reduced-motion:reduce)").matches,
  cols: { aut: true, hub: true },
};
let volta = null; // cópia dos dados antes da última mudança
const pl = (n, a, b) => n + " " + T(n === 1 ? a : b);
const familia = (id) => FAMS.find((f) => f.id === id) || (NOVO && NOVO.id === id ? NOVO : null);
let NOVO = null;
const obraDe = (f, i) => f.obras.find((w) => w.inst.some((x) => x.id === i));
const instDe = (f, x) => {
  for (const w of f.obras) for (const i of w.inst) if (i.ex.some((e) => e.id === x)) return i;
};
const acha = (f, id) => {
  if (!f) return;
  if (f.hub?.id === id) return f.hub;
  for (const w of f.obras) {
    if (w.id === id) return w;
    for (const i of w.inst) {
      if (i.id === id) return i;
      for (const e of i.ex) if (e.id === id) return e;
    }
  }
  if (id?.startsWith("a-")) return AUT[id.slice(2)];
};
const nivel = (id) => (!id ? "" : id === "aut-nova" ? "aut" : { a: "aut", h: "hub", w: "obra", i: "inst", x: "ex" }[id[0]]);
const mostrada = (f) => {
  const t = f.obras.flatMap((w) => w.inst);
  if (!t.length) return null;
  const m = S.mostra[f.id];
  return t.some((i) => i.id === m) ? m : t[0].id;
};
const conta = (i) => {
  const c = {};
  i.ex.forEach((e) => (c[e.sit] = (c[e.sit] || 0) + 1));
  return c;
};
const livres = (i) => i.ex.filter((e) => e.sit === "livre").length;
const curto = (n) => AUT[n].n.replace(/, \d{4}.*$/, "").replace(/^([^,]+), (.+)$/, (m, a, b) => (AUT[n].t === "pessoa" ? b + " " + a : m));
const visiveis = (e) => !S.so || e.un === "c";

/* ---------- ordem e procura ---------- */
const limpa = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const texto = (f) =>
  limpa(
    [f.hub?.titulo, ...f.obras.flatMap((w) => [w.titulo, w.sub, ...w.contrib.map((c) => AUT[c[0]].n), ...w.inst.flatMap((i) => [i.titulo, i.isbn])])].join(" "),
  );
const achados = () => {
  const r = [...FAMS],
    d = (f) => f.obras[0].inst[0]?.data.slice(0, 4) || "",
    chave = (f) => limpa(f.hub?.titulo || f.obras[0].titulo).replace(/^(o|a|os|as) /, "");
  if (S.ordem === "titulo") r.sort((a, b) => chave(a).localeCompare(chave(b)));
  if (S.ordem === "recente") r.sort((a, b) => d(b).localeCompare(d(a)));
  return r;
};

/* ---------- peças ---------- */
const capa = (i, k = 0, cls = "", v) => {
  const c = i.capas[k];
  return `<span class="capa ${cls}"${v ? ` data-v="c-${v}"` : ""}>${c ? capaSVG(c.m, i.titulo) : `<span class="capa-vazia">${I(i.sup)}<b>${esc(i.titulo)}</b></span>`}</span>`;
};
const tituloObra = (w) => nativo(esc(w.titulo) + (w.sub ? `: <span class="sub">${esc(w.sub)}</span>` : ""));
const autoria = (w) => w.contrib.map(([a, p]) => `<span class="etq-aut" title="${esc(T(p))}">${I(TIPO_AUT[AUT[a].t][1])}${esc(curto(a))}</span>`).join("");
const temas = (w) =>
  w.assuntos.map((a) => `<span class="etq-aut tema" title="${T(TIPO_AUT[AUT[a].t][0])}">${I(TIPO_AUT[AUT[a].t][1])}${nativo(esc(AUT[a].n))}</span>`).join("");
const imprenta = (i) => [i.local, i.editora].filter(Boolean).join(": ") + (i.data ? (i.local || i.editora ? ", " : "") + i.data : "");
const fisico = (i) => [i.ext, i.dim].filter(Boolean).join(" ; ");
const dado = (r, v) => (v ? `<div><dt>${T(r)}</dt><dd>${v}</dd></div>` : "");
const contagem = (i) => {
  const c = conta(i);
  return Object.entries(c)
    .map(
      ([s, n]) =>
        `<span class="qtd s-${SIT[s][1]}">${n} ${T({ livre: n > 1 ? "disponíveis" : "disponível", emp: n > 1 ? "emprestados" : "emprestado", res: n > 1 ? "reservados" : "reservado", tran: "em trânsito", local: n > 1 ? "não circulam" : "não circula", fora: n > 1 ? "fora de circulação" : "fora de circulação", ret: "retirado" }[s])}</span>`,
    )
    .join("");
};
/* linha de exemplar: o livrinho na cor da situação, nome da unidade e do lugar, número, código; a ação fica no canto direito */
function exemplar(e, i, f) {
  const s = SIT[e.sit][1],
    nome = T(SIT[e.sit][0]),
    ate = e.ate ? `${T("até")} ${e.ate}` : e.sit === "livre" ? "" : T({ res: "Reservado", fora: "Fora de circulação" }[e.sit]) || nome;
  const acao =
    e.sit === "livre"
      ? `<button type="button" class="ato" data-emprestar="${e.id}" aria-label="${T("Emprestar")} ${esc(e.bc)}" title="${T("Emprestar")}">${I("emprestar")}</button>`
      : e.sit === "emp"
        ? `<button type="button" class="ato" data-leitor="${e.id}" aria-label="${T("Ver o leitor que está com")} ${esc(e.bc)}" title="${T("Ver o leitor que está com ele")}">${I("paraleitor")}</button>`
        : `<span class="ato vazio" aria-hidden="true"></span>`;
  return `<div class="exemplar s-${s}" title="${nome}">${I(i.sup === "Archival" ? "Archival" : i.sup, "livrinho")}<span class="visually-hidden">${nome}. </span><span class="onde">${T(UN[e.un])}<i>, ${T(LO[e.loc])}</i></span><span class="cota">${esc(e.num)}</span><span class="cod${ate || !e.num ? " tem" : ""}">${ate ? `<b>${ate}</b>` : T("nº") + " " + esc(e.bc)}</span>${acao}</div>`;
}

/* ---------- linha da listagem ---------- */
function linhaInst(i, f) {
  const ex = i.ex.filter(visiveis),
    fora = i.ex.length - ex.length,
    ver = ex.slice(0, 5);
  return `<div class="linha-inst" data-v="${i.id}">${capa(i, 0, "capa-lista", i.id)}
 <div class="dados"><p class="inst-nome"><span class="sup" title="${T(SUPORTES[i.sup])}">${I(i.sup)}</span><strong>${nativo(esc(i.titulo))}</strong>${i.edicao ? `<span>${esc(T(i.edicao))}</span>` : ""}</p>${i.resp ? `<p class="resp">${esc(i.resp)}</p>` : ""}
 <dl>${dado("Publicação", esc(imprenta(i)))}${dado("Físico", esc(fisico(i)))}${dado("ISBN", esc(i.isbn))}${dado("ISSN", esc(i.issn))}${dado("Suporte", T(SUPORTES[i.sup]))}${dado("Série", esc(i.serie || ""))}</dl></div>
 <div class="exemplares">${i.ex.length ? `<p class="soma"><b>${pl(i.ex.length, "exemplar", "exemplares")}</b>${contagem(i)}</p>` : ""}${ver.map((e) => exemplar(e, i, f)).join("")}
 ${ex.length > 5 ? `<button type="button" class="mais-n" data-foca="${i.id}">+${ex.length - 5} ${T(ex.length - 5 > 1 ? "exemplares" : "exemplar")}</button>` : ""}${!i.ex.length ? `<p class="sem">${i.digital ? `${I("Electronic")}${T("Arquivo digital publicado, sem exemplar físico")}` : T("Nenhum exemplar")}</p>` : !ex.length ? `<p class="sem">${T("Nenhum na sua unidade")}</p>` : ""}${fora ? `<p class="sem">+${fora} ${T("em outra unidade")}</p>` : ""}</div></div>`;
}
function linha(f) {
  const w = f.obras[0],
    inst = f.obras.flatMap((o) => o.inst),
    ver = inst.slice(0, 3),
    n = inst.length,
    ne = inst.reduce((s, i) => s + i.ex.length, 0),
    vistos = new Set(),
    todos = f.obras.flatMap((o) => o.contrib).filter((c) => !vistos.has(c[0]) && vistos.add(c[0])),
    as = [...new Set(f.obras.flatMap((o) => o.assuntos))];
  return `<li class="familia" data-f="${f.id}"><article class="linha${S.sel.has(f.id) ? " marcada" : ""}">
 <div class="linha-obra" data-v="${w.id}"><div class="linha-topo"><label class="marca"><input type="checkbox" data-sel="${f.id}"${S.sel.has(f.id) ? " checked" : ""} aria-label="${T("Selecionar “")}${esc(w.titulo)}”"></label><span class="classe">${I(w.classe)}${T(CLASSES[w.classe])}</span><span class="idioma">${[...new Set(f.obras.map((o) => T(o.idioma)))].join(", ")}</span><span class="cota-obra">${esc(w.cdd)}</span></div>
 <h4><button type="button" class="abre" data-abre="${f.id}" aria-expanded="false">${f.hub ? nativo(esc(f.hub.titulo)) : tituloObra(w)}</button></h4>
 ${f.hub ? `<p class="forma-fam">${I("Hub")}${pl(f.obras.length, "obra", "obras")}, ${pl(n, "instância", "instâncias")}, ${pl(ne, "exemplar", "exemplares")}</p>` : ""}
 ${f.obras[1] && f.obras[1].titulo !== w.titulo ? `<p class="outro">${T("Outro título:")} ${esc(f.obras[1].titulo)}</p>` : ""}
 <dl>${dado("Forma", esc(T(w.forma)))}${dado("Público", esc(T(w.publico)))}${dado("Cobertura", esc(T(w.cobertura || "")))}</dl>
 ${w.resumo ? `<p class="resumo">${nativo(esc(w.resumo))}</p>` : ""}
 <p class="etiquetas">${autoria({ contrib: todos })}${temas({ assuntos: as })}</p></div>
 <div class="linha-insts">${ver.map((i) => linhaInst(i, f)).join("")}${n > 3 ? `<button type="button" class="mais-n largo" data-abre="${f.id}">+${n - 3} ${T("instâncias neste registro")}</button>` : ""}</div></article></li>`;
}

/* ---------- registro aberto: cards ligados por cordas ---------- */
const puxador = (id, o) =>
  `<button type="button" class="puxador" data-puxa="${id}" aria-label="${T("Puxar uma corda de")} ${o}" title="${T("Puxe para ligar a outro card")}">${I("plus")}</button>`;
const menuCard = (id, g) =>
  `<details class="menu menu-card"><summary class="bt-ico" aria-label="${T("Mais ações")}" title="${T("Mais ações")}">${I("mais")}</summary><div class="dropdown dropdown-end">${g.map(([nome, l]) => `<p>${T(nome)}</p>${l.map(([n, ic, a]) => `<button type="button" data-ato="${a}" data-de="${id}">${I(ic)}<span>${T(n)}</span></button>`).join("")}`).join("")}</div></details>`;
const topo = (id, ic, nome, det, menu, edita = 1) =>
  `<header class="card-topo"><span class="selo">${I(ic)}<b>${T(nome)}</b></span>${det ? `<span class="det">${T(det)}</span>` : ""}<span class="acoes">${edita && S.edita !== id ? `<button type="button" class="bt-ico" data-edita="${id}" aria-label="${T("Editar")}" title="${T("Editar (F2)")}">${I("editar")}</button>` : ""}${S.foco === id && S.edita !== id ? `<button type="button" class="bt-ico" data-recolhe aria-label="${T("Recolher o card")}" title="${T("Recolher (Esc)")}">${I("close")}</button>` : menu || ""}</span></header>`;
const cl = (id, b) => `${b}${S.foco === id ? " focado" : ""}${S.edita === id ? " editando" : ""}${S.escolha === id ? " origem" : ""}`;
function cardAut(f, a, papeis) {
  const id = "a-" + a,
    x = AUT[a],
    [tn, ic] = TIPO_AUT[x.t],
    as = papeis.includes("Assunto"),
    foco = S.foco === id;
  return `<article class="card c-aut${cl(id, "")}" tabindex="0" data-id="${id}" data-v="${id}">${topo(
    id,
    ic,
    esc(
      as && papeis.length === 1
        ? T(tn)
        : papeis
            .filter((p) => p !== "Assunto")
            .map(T)
            .join(", "),
    ),
    as && papeis.length > 1 ? "e assunto" : "",
    menuCard(id, [
      [
        "Autoridade",
        [
          ["Editar", "editar", "editar"],
          ["Ver obras desta autoridade", "lists", "obras"],
          ["Relações", "elo", "relacoes"],
          ["Fundir com outra", "fundir", "fundir"],
          ["Desligar deste registro", "desligar", "desligar"],
        ],
      ],
    ]),
  )}
 ${S.edita === id ? formulario(f, id) : `<p class="nome">${nativo(esc(x.n))}</p>${foco ? `<dl class="campos">${dado("Tipo", T(tn))}${dado("Papel neste registro", papeis.map(T).join(", "))}${dado("Também aparece como", (x.v || []).join("; "))}${dado("Obras no acervo", String(FAMS.filter((g) => g.obras.some((w) => w.contrib.some((c) => c[0] === a) || w.assuntos.includes(a))).length) + " " + T("(exemplo)"))}</dl>` : ""}`}${puxador(id, esc(x.n))}</article>`;
}
function cardHub(f) {
  const h = f.hub;
  return `<article class="card c-hub${cl(h.id, "")}" tabindex="0" data-id="${h.id}" data-v="${h.id}">${topo(
    h.id,
    "Hub",
    "Hub",
    "",
    menuCard(h.id, [
      [
        "Hub",
        [
          ["Editar", "editar", "editar"],
          ["Relações", "elo", "relacoes"],
          ["É uma série…", "Series", "serie"],
          ["Fundir com outro", "fundir", "fundir"],
          ["Excluir…", "lixo", "excluir"],
        ],
      ],
    ]),
  )}
 ${S.edita === h.id ? formulario(f, h.id) : `<p class="rotulo">${T("Título uniforme")}</p><p class="nome grande">${nativo(esc(h.titulo))}</p>${S.foco === h.id ? `<dl class="campos">${dado("Reúne", f.obras.map((w) => `${esc(w.titulo)} (${T(w.idioma)})`).join("; "))}</dl>` : ""}`}${puxador(h.id, "Hub")}</article>`;
}
function cardObra(f, w) {
  const foco = S.foco === w.id;
  return `<article class="card c-obra${cl(w.id, "")}" tabindex="0" data-id="${w.id}" data-v="${w.id}">${topo(
    w.id,
    w.classe,
    w.rel || "Obra",
    w.idioma,
    menuCard(w.id, [
      [
        "Obra",
        [
          ["Nova instância", "plus", "nova-inst"],
          ["Relações", "elo", "relacoes"],
          ["Histórico", "relogio", "historico"],
        ],
      ],
      [
        "Organizar",
        [
          ["Fundir com outra", "fundir", "fundir"],
          ["Excluir…", "lixo", "excluir"],
        ],
      ],
    ]),
  )}
 ${
   S.edita === w.id
     ? formulario(f, w.id)
     : `<p class="nome grande">${tituloObra(w)}</p>${w.falta?.length ? `<p class="falta">${I("alerta")}${T("Falta")} ${w.falta.map((x) => T(x).toLowerCase()).join(` ${T("e")} `)}</p>` : ""}
 <dl class="campos">${dado("Tipo", T(CLASSES[w.classe]))}${dado("Forma", esc(T(w.forma)))}${dado("Classificação", w.cdd && `<span class="num">${esc(w.cdd)}</span>${foco ? " CDD" : ""}`)}${dado("Público", esc(T(w.publico)))}${dado("Cobertura", esc(T(w.cobertura || "")))}${foco || !w.data ? "" : ""}${foco ? dado("Data de origem", esc(w.data)) : ""}
 ${foco ? dado("Contribuições", w.contrib.map((c) => `${esc(AUT[c[0]].n)}, ${T(c[1]).toLowerCase()}${c[2] ? " " + T("(entrada principal)") : ""}`).join("<br>")) : ""}${foco ? dado("Assuntos", w.assuntos.map((a) => esc(AUT[a].n)).join("<br>")) : ""}${w.resumo ? `<div class="inteiro"><dt>${T("Resumo")}</dt><dd class="${foco ? "" : "corta"}">${nativo(esc(w.resumo))}</dd></div>` : ""}</dl>
 ${w.inst.length ? "" : `<button type="button" class="vaga" data-ato="nova-inst" data-de="${w.id}">${I("plus")}${T("Primeira instância desta obra")}</button>`}`
 }${puxador(w.id, T("obra") + " " + esc(w.titulo))}</article>`;
}
const kCapa = {};
function capaGrande(i) {
  const k = kCapa[i.id] || 0,
    n = i.capas.length;
  return `<figure class="capa-topo">${capa(i, k, "capa-card", i.id)}<figcaption>${n > 1 ? `<button type="button" class="bt-ico" data-capa="-1" data-de="${i.id}" aria-label="${T("Capa anterior")}">${I("prev")}</button>` : ""}<span>${n ? `${T(i.capas[k].fonte)}${n > 1 ? `<small>${k + 1} ${T("de")} ${n}</small>` : ""}` : T("Sem capa")}</span>${n > 1 ? `<button type="button" class="bt-ico" data-capa="1" data-de="${i.id}" aria-label="${T("Próxima capa")}">${I("next")}</button>` : ""}</figcaption></figure>`;
}
function menuInst(i) {
  return menuCard(i.id, [
    [
      "Usar",
      [
        ["Reservar para um leitor", "reserva", "reservar"],
        ["Adicionar a uma lista", "lists", "lista"],
      ],
    ],
    [
      "Criar a partir desta",
      [
        ["Instância como esta", "copiar", "copia"],
        ["Nova parte", "Series", "parte"],
        ["Novo exemplar", "codigo", "novo-ex"],
        ["Arquivos digitais", "Electronic", "digital"],
        ...(i.issn ? [["Nova assinatura", "serials", "assinatura"]] : []),
      ],
    ],
    [
      "Imprimir e exportar",
      [
        ["Ficha catalográfica", "ficha", "ficha"],
        ["Exportar…", "exportar", "exportar"],
      ],
    ],
    [
      "Organizar",
      [
        ["Capas", "StillImage", "capas"],
        ["Assuntos por foto", "camera", "fotos"],
        ["Relações", "elo", "relacoes"],
        ["Mover para outra obra…", "mover", "mover"],
        ["Fundir com outra", "fundir", "fundir"],
        ["Excluir…", "lixo", "excluir"],
      ],
    ],
  ]);
}
function cardInst(f, i) {
  const id = i.id,
    aberta = mostrada(f) === id,
    foco = S.foco === id,
    ed = S.edita === id;
  const det = [T(i.edicao), i.data].filter(Boolean).join(", ");
  if (!aberta && !foco && !ed)
    return `<article class="card c-inst dobrada${cl(id, "")}" tabindex="0" data-id="${id}" data-v="${id}">${capa(i, 0, "capa-mini", id)}<div><p class="mini-topo">${I(i.sup)}<b>${esc(det || T("Instância"))}</b></p><p class="nome">${nativo(esc(i.titulo))}</p><p class="mini">${esc([i.local, i.editora].filter(Boolean).join(": "))}</p></div>${puxador(id, T("instância") + " " + esc(det))}</article>`;
  return `<article class="card c-inst${cl(id, "")}" tabindex="0" data-id="${id}" data-v="${id}">${topo(id, i.sup, "Instância", esc(det), menuInst(i))}
 ${
   ed
     ? formulario(f, id)
     : `${capaGrande(i)}<p class="nome grande">${nativo(esc(i.titulo))}</p>${i.resp ? `<p class="resp">${esc(i.resp)}</p>` : ""}
 <dl class="campos">${dado("Publicação", esc(imprenta(i)))}${dado("Descrição física", esc(fisico(i)))}${dado("ISBN", esc(i.isbn))}${dado("ISSN", esc(i.issn))}${dado("Suporte", T(SUPORTES[i.sup]))}${dado("Série", esc(i.serie || ""))}${foco ? dado("Edição", esc(T(i.edicao || ""))) : ""}${foco ? dado("Nota geral", esc(i.nota || "")) : ""}</dl>
 ${i.reservas || i.assinaturas ? `<p class="uso">${i.reservas ? `<button type="button" class="bt-leve" data-ato="fila" data-de="${id}">${I("reserva")}${pl(i.reservas, "reserva", "reservas")}</button>` : ""}${i.assinaturas ? `<button type="button" class="bt-leve" data-ato="assinaturas" data-de="${id}">${I("serials")}${pl(i.assinaturas, "assinatura", "assinaturas")}</button>` : ""}</p>` : ""}`
 }${puxador(id, T("instância") + " " + esc(det))}</article>`;
}
function cardEx(e, i) {
  const foco = S.foco === e.id,
    ed = S.edita === e.id,
    s = SIT[e.sit][1],
    nome = T(SIT[e.sit][0]);
  if (!foco && !ed)
    return `<div class="card c-ex s-${s}${cl(e.id, "")}" tabindex="0" data-id="${e.id}" data-v="${e.id}" title="${nome}, ${T(UN[e.un])}, ${T(LO[e.loc])}, ${T("nº")} ${esc(e.bc)}. Abrir o exemplar">${exemplar(e, i)}</div>`;
  return `<article class="card c-ex aberto s-${s}${cl(e.id, "")}" tabindex="0" data-id="${e.id}" data-v="${e.id}">${topo(e.id, i.sup, nome, e.ate ? `${T("até")} ${e.ate}` : "", "", 1)}
 ${
   ed
     ? formulario(null, e.id, e)
     : `<dl class="campos">${dado("Número de chamada", `<span class="num">${esc(e.num)}</span>`)}${dado("Código de barras", esc(e.bc))}${dado("Tombo", esc(e.tombo))}${dado("Unidade", T(UN[e.un]))}${dado("Localização", T(LO[e.loc]))}${dado("Coleção", esc(T(e.col)))}${dado("Política", T(e.pol))}${dado("Exemplar", String(i.ex.indexOf(e) + 1))}</dl>
 <p class="uso">${e.sit === "livre" ? `<button type="button" class="bt-cheio" data-emprestar="${e.id}">${I("emprestar")}${T("Emprestar")}</button>` : ""}${e.sit === "emp" ? `<button type="button" class="bt-cheio" data-leitor="${e.id}">${T("Ver o leitor")}${I("paraleitor")}</button>` : ""}<button type="button" class="bt-leve" data-ato="etiqueta" data-de="${e.id}">${I("etiqueta")}${T("Etiqueta")}</button><button type="button" class="bt-leve" data-ato="mover" data-de="${e.id}">${I("mover")}${T("Mover…")}</button><button type="button" class="bt-leve" data-ato="historico" data-de="${e.id}">${I("relogio")}${T("Histórico")}</button></p>`
 }</article>`;
}
function pilhaEx(f, i) {
  const aberta = mostrada(f) === i.id || S.foco === i.id || S.edita === i.id || i.ex.some((e) => e.id === S.foco || e.id === S.edita),
    r = S.rasc?.tipo === "ex" && S.rasc.de === i.id;
  if (!aberta && !r)
    return `<div class="pilha">${i.ex.length || i.digital ? `<div class="card c-ex resumo" tabindex="0" data-resumo="${i.id}" data-v="r-${i.id}">${I(i.sup, "livrinho")}<span><b>${i.ex.length ? pl(i.ex.length, "exemplar", "exemplares") : T("Arquivo digital")}</b>${i.ex.length ? contagem(i) : `<span class="qtd s-livre">${T(i.digital)}</span>`}</span></div>` : `<p class="sem">${T("Nenhum exemplar")}</p>`}</div>`;
  return `<div class="pilha">${i.ex.length > 1 ? `<p class="soma"><b>${pl(i.ex.length, "exemplar", "exemplares")}</b>${contagem(i)}</p>` : ""}${i.ex.map((e) => cardEx(e, i)).join("")}${i.digital ? `<div class="card c-ex s-livre" data-id="d-${i.id}"><div class="exemplar s-livre">${I("Electronic", "livrinho")}<span class="onde">${T("Arquivo digital")}</span><span class="cod"><b>${T(i.digital)}</b></span></div></div>` : ""}${r ? rascunho(f) : ""}<button type="button" class="vaga baixa" data-ato="novo-ex" data-de="${i.id}">${I("plus")}${T("Exemplar")}</button></div>`;
}
function autoridades(f) {
  const m = new Map();
  f.obras.forEach((w) => {
    w.contrib.forEach(([a, p]) => {
      const s = m.get(a) || m.set(a, new Set()).get(a);
      s.add(p);
    });
  });
  const c = [...m];
  const as = new Map();
  f.obras.forEach((w) =>
    w.assuntos.forEach((a) => {
      if (m.has(a)) m.get(a).add("Assunto");
      else as.set(a, new Set(["Assunto"]));
    }),
  );
  return [c.map(([a, s]) => [a, [...s]]), [...as].map(([a, s]) => [a, [...s]])];
}
const alca = (nome, a, d, n) =>
  `<div class="col-topo"><h5>${T(nome)}</h5>${a ? `<button type="button" class="bt-add" data-ato="${a}" data-de="${d || ""}" aria-label="${T("Adicionar")} ${T(n)}" title="${T("Adicionar")} ${T(n)}">${I("plus")}</button>` : ""}</div>`;
function registro(f) {
  const [resp, tem] = autoridades(f),
    novo = f.novo,
    w0 = f.obras.find((w) => w.id === S.foco || w.inst.some((i) => i.id === S.foco || i.ex.some((e) => e.id === S.foco))) || f.obras[0],
    i0 = mostrada(f),
    R = S.rasc,
    titulo = f.hub?.titulo || w0?.titulo;
  return `<li class="familia aberta" data-f="${f.id}"><section class="registro" aria-label="${novo ? T("Novo registro") : T("Registro:") + " " + esc(titulo)}">
 ${
   novo
     ? ""
     : `<div class="registro-topo"><button type="button" class="bt-volta" data-fecha-reg>${I("prev")}<span>${T(S.foco ? "Visão geral" : "Voltar à lista")}</span><kbd>Esc</kbd></button><h4 data-v="t-${f.id}">${nativo(esc(titulo))}</h4>
 <div class="ferramentas"><button type="button" class="tool-btn" data-ato="ficha" data-de="${i0 || ""}" aria-label="${T("Ficha e referência")}" title="${T("Ficha e referência")}">${I("ficha")}<span>${T("Ficha e referência")}</span></button><button type="button" class="tool-btn" data-ato="relacoes" data-de="" aria-label="${T("Relações")}" title="${T("Relações")}">${I("elo")}<span>${T("Relações")}</span></button><button type="button" class="tool-btn" data-ato="historico" data-de="${w0?.id}" aria-label="${T("Histórico")}" title="${T("Histórico")}">${I("relogio")}<span>${T("Histórico")}</span></button>
 <details class="menu"><summary class="tool-btn" aria-label="${T("Exportar")}" title="${T("Exportar")}">${I("exportar")}<span>${T("Exportar")}</span></summary><div class="dropdown dropdown-end"><p>${T("Registro inteiro")}</p>${["MARC21", "MARCXML"].map((x) => `<button type="button" data-ato="exporta" data-n="${x}">${x}</button>`).join("")}<p>${T("Instância aberta")}</p>${["UNIMARC", "UNIMARC XML", "BIBFRAME Turtle", "BIBFRAME RDF/XML", "RIS", "BibTeX", "MODS", "Dublin Core"].map((x) => `<button type="button" data-ato="exporta" data-n="${x}">${x}</button>`).join("")}</div></details>
 <details class="menu"><summary class="tool-btn" aria-label="${T("Mais")}">${I("mais")}</summary><div class="dropdown dropdown-end"><button type="button" data-ato="lista" data-de="">${I("lists")}${T("Adicionar a uma lista")}</button><button type="button" data-ato="importar">${I("exportar")}${T("Importar registro")}</button><button type="button" data-ato="origem">${I("relogio")}${T("Origem da importação")}</button><p>${T("Colunas")}</p><label><input type="checkbox" data-col="aut"${S.cols.aut ? " checked" : ""}> ${T("Autoridades")}</label><label><input type="checkbox" data-col="hub"${S.cols.hub ? " checked" : ""}> Hub</label></div></details></div></div>`
 }
 <div class="lona${f.hub && S.cols.hub ? "" : " sem-hub"}${S.cols.aut ? "" : " sem-aut"}" data-nivel="${S.edita ? "ed-" : ""}${nivel(S.foco || S.edita) || (R ? { inst: "inst", obra: "obra", ex: "ex", aut: "aut" }[R.tipo] : "")}"><svg class="cordas" aria-hidden="true"></svg>
 <div class="col col-aut">${alca("Autoridades", "nova-aut", w0?.id, "autoridade")}${R?.tipo === "aut" ? rascunho(f) : ""}${resp.map((x) => cardAut(f, ...x)).join("")}${tem.length ? `<h6>${T("Assuntos")}</h6>${tem.map((x) => cardAut(f, ...x)).join("")}` : ""}${novo && !resp.length && !tem.length && R?.tipo !== "aut" ? vaga("nova-aut", "pessoa", "Autoridade", "Quem fez e do que trata. Pode vir depois.") : ""}</div>
 ${f.hub || (novo && 0) ? `<div class="col col-hub">${alca("Hub")}${cardHub(f)}</div>` : ""}
 <div class="ramos"><div class="cabos"><div>${alca("Obra", novo ? "" : "nova-obra", w0?.id, "obra")}</div><div>${alca("Instância", w0 ? "nova-inst" : "", w0?.id, "instância")}</div><div>${alca("Exemplares", i0 ? "novo-ex" : "", i0, "exemplar")}</div></div>
 ${f.obras.map((w) => `<div class="ramo"><div class="col col-obra">${cardObra(f, w)}${R?.tipo === "obra" && R.de === w.id ? rascunho(f) : ""}</div><div class="edicoes">${R?.tipo === "inst" && R.de === w.id ? `<div class="par"><div class="col col-inst">${rascunho(f)}</div><div></div></div>` : ""}${w.inst.map((i) => `<div class="par"><div class="col col-inst">${cardInst(f, i)}</div>${pilhaEx(f, i)}</div>`).join("")}${novo && !w.inst.length && R?.tipo !== "inst" ? `<div class="par"><div class="col col-inst">${vaga("nova-inst", "Print", "Instância", "A edição que está na sua mão: editora, ano, ISBN.", w.id)}</div><div class="pilha">${vaga("", "codigo", "Exemplares", "Depois da instância.")}</div></div>` : ""}</div></div>`).join("")}
 ${novo && !f.obras.length ? `<div class="ramo"><div class="col col-obra">${R?.tipo === "obra" ? rascunho(f) : vaga("nova-obra", "Work", "Obra", "O conteúdo: título, tipo, idioma, assunto.", null, 1)}</div><div class="edicoes"><div class="par"><div class="col col-inst">${vaga("", "Print", "Instância", "A edição que está na sua mão. Vem depois da obra.")}</div><div class="pilha">${vaga("", "codigo", "Exemplares", "Os volumes da estante.")}</div></div></div></div>` : ""}</div></div></section></li>`;
}
const vaga = (a, ic, nome, d, de, forte) =>
  `<button type="button" class="vaga alta${forte ? " forte" : ""}" data-ato="${a}" data-de="${de || ""}" data-vaga${a ? "" : " disabled"}>${I(ic)}<b>${T(nome)}</b><span>${T(d)}</span></button>`;

/* ---------- card novo, já no lugar e já ligado ---------- */
const opts = (o, v) =>
  (Array.isArray(o) ? o.map((x) => [x, x]) : Object.entries(o))
    .map(([k, n]) => `<option value="${esc(k)}"${k === v ? " selected" : ""}>${esc(T(n))}</option>`)
    .join("");
const cx = (n, r, v = "", o = "", cls = "") =>
  `<label class="cx ${cls}"><span>${T(r)}</span><input name="${n}" value="${esc(v)}" autocomplete="off" ${o}></label>`;
const sel = (n, r, o, v, cls = "") => `<label class="cx ${cls}"><span>${T(r)}</span><select name="${n}">${opts(o, v)}</select></label>`;
const selClasse = (v = "Text") =>
  `<label class="cx com-ico"><span>${T("Tipo de obra")}</span><span class="ico-sel">${I(v)}<select name="classe" data-ico>${opts(CLASSES, v)}</select></span></label>`;
const selSup = (v = "Print") =>
  `<label class="cx com-ico"><span>${T("Suporte")}</span><span class="ico-sel">${I(v)}<select name="sup" data-ico>${opts(SUPORTES, v)}</select></span></label>`;
const fim = (b) =>
  `<div class="rasc-fim"><button type="submit" class="bt-cheio">${T(b)}</button><button type="button" class="bt-leve" data-cancela>${T("Cancelar")} <kbd>Esc</kbd></button></div>`;
function rascunho(f) {
  const R = S.rasc,
    w = f.obras.find((o) => o.id === R.de) || obraDe(f, R.de);
  const cab = (ic, nome, d) => `<header class="card-topo"><span class="selo">${I(ic)}<b>${T(nome)}</b></span><span class="det">${d}</span></header>`;
  if (R.tipo === "aut")
    return `<form class="card c-aut rasc" data-rasc="aut" data-v="rasc" data-id="aut-nova">${cab("elo", "Nova ligação", w ? esc(w.titulo) : "")}<label class="cx"><span>${T("Nome ou assunto")}</span><input name="nome" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sug-aut"></label><ul class="sug" id="sug-aut" role="listbox"></ul>${sel("papel", "Papel", PAPEIS, "Autor")}${fim("Ligar")}</form>`;
  if (R.tipo === "obra")
    return `<form class="card c-obra rasc" data-rasc="obra" data-v="rasc" data-id="nova">${cab("Work", "Nova obra", f.novo ? "" : T("ligada a “") + esc(w.titulo) + "”")}${f.novo ? "" : sel("rel", "Como se relaciona", ["Outra expressão da mesma obra", "Tradução", "Adaptação", "Parte desta obra", "Suplemento", "Continuação"], "Tradução")}${cx("titulo", "Título", R.titulo || "", "required")}<div class="dupla">${selClasse(w?.classe)}${sel("idioma", "Idioma", ["Português", "Inglês", "Espanhol", "Francês", "Sem texto"], f.novo ? "Português" : "Inglês")}</div><div class="dupla">${cx("forma", "Forma e gênero", T(w?.forma))}${cx("cdd", "Classificação (CDD)", w?.cdd)}</div>${w ? `<p class="dica">${T("Autores e assuntos vêm da obra de origem. Confira depois.")}</p>` : ""}${fim("Criar obra")}</form>`;
  if (R.tipo === "inst")
    return `<form class="card c-inst rasc" data-rasc="inst" data-v="rasc" data-id="nova">${cab("Print", "Nova instância", T("de “") + esc(w.titulo) + "”")}<div class="isbn-linha">${cx("isbn", "ISBN", R.copia ? "" : "", `inputmode="numeric" placeholder="${T("Leia o código de barras")}"`)}<button type="button" class="bt-leve" data-ato="fontes">${I("search")}${T("Buscar nas fontes")}</button></div>${cx("titulo", "Título na publicação", R.copia?.titulo || w.titulo, "required")}<div class="dupla">${cx("edicao", "Edição", T(R.copia?.edicao))}${selSup(R.copia?.sup)}</div><div class="dupla">${cx("local", "Lugar", R.copia?.local)}${cx("editora", "Editora", R.copia?.editora)}</div><div class="dupla">${cx("data", "Ano", R.copia?.data)}${cx("ext", "Extensão", R.copia?.ext, 'placeholder="256 p."')}</div>${fim("Criar instância")}</form>`;
  return `<form class="card c-ex aberto rasc" data-rasc="ex" data-v="rasc" data-id="novo-ex">${cab("codigo", "Novo exemplar", "")}${cx("bc", "Código de barras", "", `inputmode="numeric" placeholder="${T("Leia ou digite")}"`)}<div class="dupla">${cx("num", "Número de chamada", acha(f, R.de)?.ex[0]?.num || w?.cdd || "")}${sel("un", "Unidade", UN, "c")}</div><div class="dupla">${sel("loc", "Localização", LO, "g")}${cx("qtd", "Quantidade", "1", 'type="number" min="1" max="50"')}</div>${fim("Criar exemplar")}</form>`;
}
/* larguras das colunas em pixels: seguem a janela, com limite, e abrem espaço para o card em uso */
const PESO = {
    "": [15, 11, 24, 28, 22],
    aut: [30, 10, 21, 22, 17],
    hub: [17, 24, 21, 22, 16],
    obra: [12, 9, 42, 21, 16],
    inst: [11, 9, 17, 41, 22],
    ex: [11, 8, 16, 24, 41],
    "ed-aut": [34, 9, 20, 21, 16],
    "ed-hub": [14, 34, 19, 19, 14],
    "ed-obra": [10, 8, 54, 15, 13],
    "ed-inst": [9, 7, 13, 56, 15],
    "ed-ex": [10, 8, 15, 22, 45],
  },
  TETO = [330, 270, 640, 700, 600];
const MIN = [152, 108, 150, 214, 212];
function colunas() {
  const l = S.tela === "novo" ? $("#tela-novo .lona") : $("#familias .lona");
  if (!l) return;
  const n = l.dataset.nivel,
    curto = n.startsWith("ed-") && l.parentElement.clientWidth < 1180;
  l.classList.toggle("sem-hub", !l.querySelector(".col-hub") || !S.cols.hub || (curto && n !== "ed-hub"));
  l.classList.toggle("sem-aut", !S.cols.aut || (curto && n !== "ed-aut"));
  const p = [...(PESO[n] || PESO[""])],
    W = l.parentElement.clientWidth,
    g = parseFloat(getComputedStyle(l).columnGap) || 0,
    sh = l.classList.contains("sem-hub"),
    sa = l.classList.contains("sem-aut");
  if (sh) p[1] = 0;
  if (sa) p[0] = 0;
  /* reparte a largura toda da janela; nenhuma coluna fica mais estreita do que o seu texto pede */
  const u = W - g * (4 - sh - sa),
    c = p.map(() => 0);
  let livres = p.map((x, i) => i).filter((i) => p[i]),
    resta = u;
  for (;;) {
    const t = livres.reduce((a, i) => a + p[i], 0),
      curta = livres.filter((i) => (p[i] / t) * resta < MIN[i]);
    if (!curta.length || curta.length === livres.length) {
      livres.forEach((i) => (c[i] = (p[i] / t) * resta));
      break;
    }
    curta.forEach((i) => {
      c[i] = MIN[i];
      resta -= MIN[i];
    });
    livres = livres.filter((i) => !curta.includes(i));
  }
  ["la", "lh", "lw", "li"].forEach((v, i) => l.style.setProperty("--" + v, Math.floor(c[i])));
  l.style.maxWidth = "none";
}
/* ---------- edição ---------- */
/* Cada área mostra primeiro o que tem valor; as outras propriedades da ontologia ficam todas à vista, embaixo, como botões curtos. */
const termo = (p) => (p ? `<small lang="en">bf:${p}</small>` : "");
const campo = (n, r, p, v, o = "", cls = "") =>
  `<label class="campo-ed ${cls}"><span>${T(r)}${termo(p)}</span><input data-c="${n}" value="${esc(v)}" autocomplete="off" ${o}></label>`;
const texto_ = (n, r, p, v) => `<label class="campo-ed inteiro"><span>${T(r)}${termo(p)}</span><textarea data-c="${n}" rows="3">${esc(v)}</textarea></label>`;
const lista_ = (n, r, p, o, v, ico) =>
  `<label class="campo-ed"><span>${T(r)}${termo(p)}</span><span class="ico-sel${ico ? "" : " nu"}">${ico ? I(v) : ""}<select data-c="${n}"${ico ? " data-ico" : ""}>${opts(o, v)}</select></span></label>`;
const tira = `<button type="button" class="bt-ico tira" data-tira aria-label="${T("Retirar esta linha")}" title="${T("Retirar")}">${I("close")}</button>`;
const linhaContrib = ([a, p, m] = ["", "Autor"]) =>
  `<div class="linha-ed contrib" data-linha="contrib"><span class="ico-aut">${I(a ? TIPO_AUT[AUT[a].t][1] : "pessoa")}</span><input aria-label="${T("Nome")}" value="${a ? esc(AUT[a].n) : ""}" placeholder="${T("Sobrenome, Nome")}" list="nomes"><select aria-label="${T("Papel")}">${opts(PAPEIS.includes(p) ? PAPEIS : [p, ...PAPEIS], p)}</select><label class="chk"><input type="radio" name="principal"${m ? " checked" : ""}> ${T("Entrada principal")}</label>${tira}</div>`;
const linhaAssunto = (a) =>
  `<div class="linha-ed assunto" data-linha="assunto"><span class="ico-aut">${I(a ? TIPO_AUT[AUT[a].t][1] : "assunto")}</span><input aria-label="${T("Assunto")}" value="${a ? esc(AUT[a].n) : ""}" placeholder="${T("Termo autorizado")}" list="nomes"><select aria-label="${T("Tipo")}">${opts(["Assunto", "Lugar", "Período", "Pessoa", "Entidade"], a ? TIPO_AUT[AUT[a].t][0] : "Assunto")}</select><input aria-label="${T("Tesauro")}" placeholder="${T("Tesauro")}" class="tes">${tira}</div>`;
const grupo = (r, p, linhas, add) =>
  `<div class="grupo-ed inteiro"><span class="gr">${T(r)}${termo(p)}</span><div class="linhas-ed">${linhas}</div><button type="button" class="bt-add-linha" data-add="${add}">${I("plus")}${T("Acrescentar")}</button></div>`;
const EDIT = {
  obra: (w) => ({
    Título:
      campo("titulo", "Título preferido", "title", w.titulo + (w.sub ? ": " + w.sub : ""), "required", "largo") +
      lista_("ordem", "Nas listas, ordenar por", "", [
        `${T("Automático: “")}${w.titulo.replace(/^(O|A|Os|As) /, "")}”`,
        `${T("Título inteiro: “")}${w.titulo}”`,
      ]),
    Conteúdo:
      lista_("classe", "Classe da obra", "", CLASSES, w.classe, 1) +
      lista_("idioma", "Idioma", "language", ["Português", "Inglês", "Espanhol", "Francês", "Sem texto"], w.idioma) +
      campo("publico", "Público-alvo", "intendedAudience", T(w.publico)) +
      campo("data", "Data de criação da obra", "originDate", w.data || ""),
    Contribuições: grupo("Pessoas e entidades", "contribution", w.contrib.map(linhaContrib).join(""), "contrib"),
    Assuntos:
      grupo("Assuntos", "subject", w.assuntos.map(linhaAssunto).join(""), "assunto") +
      campo("forma", "Gênero e forma", "genreForm", T(w.forma)) +
      campo("cobertura", "Cobertura", "geographicCoverage", T(w.cobertura || "")),
    Classificação:
      campo("cdd", "Número", "classification", w.cdd, "", "num") +
      lista_("esq", "Esquema", "", ["CDD (Dewey)", "CDU", "LCC"], "CDD (Dewey)") +
      campo("cedi", "Edição da tabela", "", "22"),
    Relações: "",
    Notas: texto_("resumo", "Resumo", "summary", w.resumo || ""),
    "Metadados administrativos": "",
  }),
  inst: (i) => ({
    Título: campo("titulo", "Título", "title", i.titulo, "required", "largo"),
    Responsabilidade: campo("resp", "Indicação de responsabilidade", "responsibilityStatement", i.resp || "", "", "largo"),
    Edição: campo("edicao", "Edição", "editionStatement", T(i.edicao || "")),
    "Publicação, produção e distribuição":
      campo("local", "Lugar de publicação", "provisionActivity", i.local) +
      campo("editora", "Editora", "provisionActivity", i.editora) +
      campo("data", "Data de publicação", "provisionActivity", i.data),
    "Descrição física": campo("ext", "Extensão", "extent", i.ext) + campo("dim", "Dimensões", "dimensions", i.dim),
    "Mídia e suporte":
      lista_("sup", "Suporte", "carrier", SUPORTES, i.sup, 1) +
      lista_("modo", "Modo de publicação", "issuance", ["Unidade única", "Várias partes", "Seriado", "Integrante"], i.issn ? "Seriado" : "Unidade única"),
    Conteúdo: "",
    Identificadores: campo("isbn", "ISBN", "identifiedBy", i.isbn || "", 'inputmode="numeric"') + campo("issn", "ISSN", "identifiedBy", i.issn || ""),
    Série: campo("serie", "Indicação de série", "seriesStatement", i.serie || "", "", "largo"),
    Relações: "",
    Notas: texto_("nota", "Nota geral", "note", i.nota || ""),
    "Localização eletrônica": "",
    "Metadados administrativos": `<label class="chk"><input type="checkbox"> ${T("Oculto no OPAC")}</label>`,
  }),
  hub: (h) => ({ Título: campo("titulo", "Título uniforme", "title", h.titulo, "required", "largo") }),
  aut: (a) => ({
    Autoridade:
      campo("n", "Nome autorizado", "label", a.n, "required", "largo") +
      lista_("t", "Tipo", "", Object.fromEntries(Object.entries(TIPO_AUT).map(([k, v]) => [k, v[0]])), a.t) +
      campo("v", "Achar também por (só na busca)", "", (a.v || []).join("; "), "", "largo"),
  }),
  ex: (e) => ({
    Exemplar:
      campo("num", "Número de chamada", "shelfMark", e.num) +
      campo("bc", "Código de barras", "identifiedBy", e.bc) +
      campo("tombo", "Número de tombo", "", e.tombo) +
      lista_("un", "Unidade", "heldBy", UN, e.un) +
      lista_("loc", "Localização", "sublocation", LO, e.loc) +
      campo("col", "Coleção", "", T(e.col)) +
      lista_("pol", "Política de circulação", "", ["Livro, 14 dias", "Consulta local"], e.pol) +
      campo("preco", "Preço", "", e.preco) +
      campo("nota", "Nota", "note", e.nota, "", "largo"),
  }),
};
function formulario(f, id) {
  const nv = nivel(id),
    o = acha(f || familia(S.aberto), id),
    A = EDIT[nv](o),
    vz = Object.fromEntries(VAZIOS[nv] || []),
    nomes = Object.keys(A),
    longo = nomes.length > 3;
  const tem = (n) => /value="[^"]+"|<textarea[^>]*>[^<]/.test(A[n]);
  return `<form class="ed${longo ? " longo" : ""}" data-ed="${id}" novalidate>
 ${longo ? `<nav class="ed-indice" aria-label="${T("Áreas do formulário")}"><label class="ed-acha"><span>${T("Ir para o campo")} <kbd>/</kbd></span><input type="search" data-acha autocomplete="off" placeholder="${T("Ex.: escala")}"></label><ol>${nomes.map((n, k) => `<li><button type="button" data-ir="${k}">${T(n)}${tem(n) ? `<i title="${T("Tem valor")}"></i>` : ""}</button></li>`).join("")}</ol></nav>` : ""}
 <div class="ed-areas">${nomes.map((n, k) => `<section class="area" data-area="${k}"><h5>${T(n)}</h5><div class="area-corpo">${A[n] ? `<div class="cheios">${A[n]}</div>` : ""}${vz[n]?.length ? `<div class="vazios" role="group" aria-label="${T("Outras propriedades de")} ${T(n)}">${vz[n].map(([p, bf]) => `<button type="button" data-prop="${bf}" title="bf:${bf}">${T(p)}</button>`).join("")}</div>` : ""}</div></section>`).join("")}</div>
 <div class="ed-barra"><button type="submit" class="bt-cheio">${T("Concluir")} <kbd>Ctrl+Enter</kbd></button><button type="button" class="bt-leve" data-descarta>${T("Descartar")} <kbd>Esc</kbd></button><span class="ed-conta" role="status">${T("Nada mudou ainda")}</span>${longo ? `<button type="button" class="bt-leve fim" aria-label="${T("Histórico")}" title="${T("Histórico")}" data-ato="historico" data-de="${id}">${I("relogio")}<span>${T("Histórico")}</span></button>` : ""}</div></form>`;
}
const autPorNome = (n, tipo = "pessoa") => {
  n = n.trim();
  if (!n) return null;
  let k = Object.keys(AUT).find((k) => AUT[k].n === n);
  if (!k) {
    k = "n" + Date.now().toString(36) + Object.keys(AUT).length;
    AUT[k] = { t: tipo, n };
  }
  return k;
};
function grava(form) {
  const id = form.dataset.ed,
    f = familia(S.aberto),
    o = acha(f, id),
    v = {};
  form.querySelectorAll("[data-c]").forEach((e) => (v[e.dataset.c] = e.value.trim()));
  const ruim = [...form.querySelectorAll("[required]")].find((e) => !e.value.trim());
  if (ruim) {
    ruim.setAttribute("aria-invalid", "true");
    ruim.focus();
    avisa("Este campo não pode ficar vazio.");
    return false;
  }
  guardaCopia();
  if (nivel(id) === "obra") {
    delete v.ordem;
    delete v.esq;
    delete v.cedi;
    if (v.titulo !== o.titulo + (o.sub ? ": " + o.sub : "")) o.sub = "";
    else v.titulo = o.titulo;
    const tp = { Assunto: "assunto", Lugar: "lugar", Período: "periodo", Pessoa: "pessoa", Entidade: "org" };
    o.contrib = $$("[data-linha=contrib]", form)
      .map((l) => [autPorNome($("input", l).value), $("select", l).value, $("[type=radio]", l).checked ? 1 : 0])
      .filter((c) => c[0]);
    o.assuntos = $$("[data-linha=assunto]", form)
      .map((l) => autPorNome($("input", l).value, tp[$("select", l).value]))
      .filter(Boolean);
    if (o.falta) o.falta = o.falta.filter((x) => !(x === "Resumo" && v.resumo) && !(x === "Idioma" && v.idioma !== "Sem texto"));
  }
  if (nivel(id) === "aut") v.v = v.v ? v.v.split(/;\s*/) : [];
  delete v.modo;
  Object.assign(o, v);
  return true;
}

/* ---------- desenhar e animar ---------- */
const palco = () => $("#lista");
const $x = (id) => $(`[data-id="${CSS.escape(id)}"]`);
function desenha() {
  const v = achados(),
    L = $("#familias");
  if (S.tela === "novo") {
    $("#tela-novo .novo-lona").innerHTML = registro(NOVO);
    pendencias();
    colunas();
    fios();
    return;
  }
  if (S.aberto && !v.some((f) => f.id === S.aberto)) S.aberto = S.foco = S.edita = S.rasc = null;
  L.innerHTML = v
    .slice(0, S.limite)
    .map((f) => (f.id === S.aberto ? registro(f) : linha(f)))
    .join("");
  $("#familias").classList.toggle("com-aberto", !!S.aberto);
  $("#conta").textContent = pl(v.length, "registro", "registros") + " " + T("no acervo");
  $("#mais-linhas").hidden = v.length <= S.limite;
  $("#mais-linhas").textContent = T("Mostrar os outros") + " " + pl(v.length - S.limite, "registro", "registros");
  selecao();
  colunas();
  fios();
}
let animando = 0;
/* mede antes, muda, mede depois e leva cada peça do lugar antigo ao novo; as cordas acompanham quadro a quadro */
function muda(fn, { rola } = {}) {
  const raizes = S.tela === "novo" ? $("#tela-novo") : palco(),
    antes = new Map();
  const perto = (r) => r.bottom > -500 && r.top < innerHeight + 500;
  if (S.anim)
    $$("[data-v]", raizes).forEach((e) => {
      const r = e.getBoundingClientRect();
      if (perto(r) && r.width) antes.set(e.dataset.v, r);
    });
  const viva = S.anim && $(".familia", raizes) ? new Map($$(".familia", raizes).map((e) => [e.dataset.f, e.getBoundingClientRect().top])) : null;
  fn();
  desenha();
  if (rola) rola();
  if (!S.anim) {
    fios();
    return;
  }
  const dur = 360,
    ease = "cubic-bezier(.25,.8,.3,1)";
  const aberto = $(".familia.aberta", S.tela === "novo" ? $("#tela-novo") : palco());
  $$(".familia", palco()).forEach((e) => {
    if (e === aberto || !viva?.has(e.dataset.f)) return;
    const r = e.getBoundingClientRect();
    if (!perto(r)) return;
    const d = viva.get(e.dataset.f) - r.top;
    if (Math.abs(d) > 1 && Math.abs(d) < 2600) e.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: dur, easing: ease });
  });
  const alvo = [...$$("[data-v]", aberto || raizes)].filter((e) => aberto || antes.size < 0 || e.closest(".familia"));
  alvo.forEach((e) => {
    const r = e.getBoundingClientRect();
    if (!perto(r) || !r.width) return;
    const a = antes.get(e.dataset.v),
      dentro = e.parentElement.closest("[data-v]");
    if (a) {
      if (dentro && !e.classList.contains("capa")) return;
      const base = dentro ? dentro.getBoundingClientRect() : null,
        ab = dentro ? antes.get(dentro.dataset.v) : null;
      const dx = a.left - r.left - (ab ? ab.left - base.left : 0),
        dy = a.top - r.top - (ab ? ab.top - base.top : 0);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(a.width - r.width) < 1 && Math.abs(a.height - r.height) < 1) return;
      if (e.classList.contains("capa")) {
        e.animate(
          [
            { transformOrigin: "0 0", transform: `translate(${dx}px,${dy}px) scale(${a.width / r.width},${a.height / r.height})` },
            { transformOrigin: "0 0", transform: "none" },
          ],
          { duration: dur, easing: ease },
        );
        return;
      }
      e.animate(
        [
          { transform: `translate(${dx}px,${dy}px)`, width: a.width + "px", height: a.height + "px", overflow: "hidden" },
          { transform: "none", width: r.width + "px", height: r.height + "px", overflow: "hidden" },
        ],
        { duration: dur, easing: ease },
      );
    } else if (!dentro)
      e.animate(
        [
          { opacity: 0, transform: "translateX(-14px)" },
          { opacity: 0, transform: "translateX(-14px)", offset: 0.3 },
          { opacity: 1, transform: "none" },
        ],
        { duration: dur + 80, easing: "ease-out" },
      );
  });
  const t0 = performance.now(),
    meu = ++animando;
  (function q(agora) {
    if (meu !== animando) return;
    fios();
    if (agora - t0 < dur + 120) requestAnimationFrame(q);
  })(t0);
}

/* ---------- cordas: saem do puxador, andam por calhas entre as colunas e chegam em ângulo reto ---------- */
const SVGNS = "http://www.w3.org/2000/svg";
function dobra(p, r = 11) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length; i++) {
    const [x, y] = p[i],
      [a, b] = p[i - 1],
      n = p[i + 1];
    if (!n) {
      d += `L${x} ${y}`;
      break;
    }
    const l1 = Math.hypot(x - a, y - b),
      l2 = Math.hypot(n[0] - x, n[1] - y),
      k = Math.min(r, l1 / 2, l2 / 2);
    if (k < 0.6) {
      d += `L${x} ${y}`;
      continue;
    }
    d += `L${x - ((x - a) / l1) * k} ${y - ((y - b) / l1) * k}Q${x} ${y} ${x + ((n[0] - x) / l2) * k} ${y + ((n[1] - y) / l2) * k}`;
  }
  return d;
}
function ligacoes(f) {
  const L = [];
  f.obras.forEach((w) => {
    const s = new Map();
    w.contrib.forEach(([a, p]) => s.set(a, (s.get(a) || []).concat(p)));
    w.assuntos.forEach((a) => s.set(a, (s.get(a) || []).concat("Assunto")));
    s.forEach((p, a) => L.push({ de: "a-" + a, para: w.id, t: "aut", n: p.map(T).join(` ${T("e")} `), so: p.every((x) => x === "Assunto") }));
    if (f.hub) L.push({ de: f.hub.id, para: w.id, t: "hub", n: T(w.rel || "Expressão") });
    w.inst.forEach((i) => {
      L.push({ de: w.id, para: i.id, t: "obra", n: T("Edição") });
      i.ex.forEach((e) => L.push({ de: i.id, para: e.id, t: "inst", n: T("Exemplar") }));
      if (i.digital) L.push({ de: i.id, para: "d-" + i.id, t: "inst", n: T("Cópia digital") });
    });
  });
  const R = S.rasc;
  if (R) {
    if (R.tipo === "aut") L.push({ de: "aut-nova", para: R.de, t: "aut", n: T("Nova"), r: 1 });
    if (R.tipo === "inst") L.push({ de: R.de, para: "nova", t: "obra", n: T("Nova"), r: 1 });
    if (R.tipo === "ex") L.push({ de: R.de, para: "novo-ex", t: "inst", n: T("Novo"), r: 1 });
    if (R.tipo === "obra" && f.hub) L.push({ de: f.hub.id, para: "nova", t: "hub", n: T("Nova"), r: 1 });
  }
  return L;
}
function fios() {
  const lona = S.tela === "novo" ? $("#tela-novo .lona") : $("#familias .lona");
  if (!lona) return;
  const svg = $(".cordas", lona),
    f = familia(S.tela === "novo" ? NOVO.id : S.aberto);
  if (!f || innerWidth < 900) {
    svg.innerHTML = "";
    return;
  }
  const B = lona.getBoundingClientRect(),
    R = (e) => {
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return r.width ? { l: r.left - B.left, r: r.right - B.left, t: r.top - B.top, b: r.bottom - B.top } : null;
    },
    P = (id) => R($(`[data-id="${CSS.escape(id)}"]`, lona) || $(`[data-resumo="${CSS.escape(id)}"]`, lona));
  const pega = new Map(),
    g = (id) => (pega.has(id) ? pega.get(id) : (pega.set(id, P(id)), pega.get(id)));
  const L = ligacoes(f),
    hub = f.hub && S.cols.hub ? g(f.hub.id) : null,
    colA = R($(".col-aut", lona));
  let h = "",
    pontos = new Map();
  /* um molho por conjunto de destinos: quem vai para as mesmas obras anda junto */
  const dest = new Map();
  L.filter((l) => l.t === "aut").forEach((l) => dest.set(l.de, (dest.get(l.de) || "") + l.para + "|"));
  const molhos = [...new Set(dest.values())];
  const ponto = (id, x, y, k) => pontos.set(id + k, `<circle class="p-${k}" data-n="${id}" cx="${x}" cy="${y}" r="4"/>`);
  const vistosR = new Set();
  L.forEach((l) => {
    let a = g(l.de),
      b = g(l.para);
    if (!b && l.t === "inst") {
      if (vistosR.has(l.de)) return;
      vistosR.add(l.de);
      b = P2(l.de);
    }
    if (!a || !b) return;
    let p;
    const y1 = a.t + Math.min(23, (a.b - a.t) / 2);
    if (l.t === "aut") {
      const k = molhos.indexOf(dest.get(l.de)),
        y2 = b.t + Math.min(52, (b.b - b.t) * 0.7),
        x1 = colA.r + 14 + k * 8,
        xb = b.l;
      if (hub) {
        const yl = hub.b + 16 + k * 8,
          x2 = xb - 14 - k * 8;
        p =
          y1 > yl - 2 || 1
            ? [
                [a.r, y1],
                [x1, y1],
                [x1, yl],
                [x2, yl],
                [x2, y2],
                [xb, y2],
              ]
            : 0;
      } else
        p = [
          [a.r, y1],
          [x1, y1],
          [x1, y2],
          [xb, y2],
        ];
      ponto(l.para, xb, y2, "aut");
    } else if (l.t === "hub") {
      const y2 = b.t + 23,
        x = a.r + (b.l - a.r) * 0.3;
      p = [
        [a.r, y1],
        [x, y1],
        [x, y2],
        [b.l, y2],
      ];
      ponto(l.para, b.l, y2, "hub");
    } else {
      const y2 = l.t === "obra" ? b.t + Math.min(23, (b.b - b.t) / 2) : b.b - b.t > 70 ? b.t + 23 : (b.t + b.b) / 2,
        x = (a.r + b.l) / 2;
      p = [
        [a.r, y1],
        [x, y1],
        [x, y2],
        [b.l, y2],
      ];
    }
    ponto(l.de, a.r, y1, l.t);
    const d = dobra(p);
    h += `<g class="corda k-${l.t}${l.so ? " tema" : ""}${l.r ? " nova" : ""}" data-de="${l.de}" data-para="${l.para}" data-n="${esc(l.n)}"><path class="pega" d="${d}"/><path class="fio" d="${d}"/></g>`;
  });
  function P2(i) {
    return R($(`[data-resumo="${CSS.escape(i)}"]`, lona));
  }
  svg.setAttribute("viewBox", `0 0 ${B.width} ${B.height}`);
  svg.setAttribute("width", B.width);
  svg.setAttribute("height", B.height);
  svg.innerHTML = h + [...pontos.values()].join("") + (svg._solta || "");
  if (aceso) acende(aceso);
}
/* passar o mouse ou o foco acende só a cadeia daquele card */
let aceso = null;
function cadeia(id) {
  const f = familia(S.tela === "novo" ? NOVO.id : S.aberto),
    L = f ? ligacoes(f) : [],
    v = new Set([id]),
    anda = (d) => {
      const q = [id];
      while (q.length) {
        const n = q.pop();
        L.forEach((l) => {
          const [x, y] = d ? [l.de, l.para] : [l.para, l.de];
          if (x === n && !v.has(y)) {
            v.add(y);
            q.push(y);
          }
        });
      }
    };
  anda(1);
  const s = new Set(v);
  v.clear();
  v.add(id);
  anda(0);
  return new Set([...s, ...v]);
}
function acende(id) {
  aceso = id;
  const lona = S.tela === "novo" ? $("#tela-novo .lona") : $("#familias .lona");
  if (!lona) return;
  const c = id && cadeia(id);
  lona.classList.toggle("acesa", !!id);
  $$(".card[data-id],.card[data-resumo]", lona).forEach((e) => e.classList.toggle("on", !!c && c.has(e.dataset.id || e.dataset.resumo)));
  $$(".corda", lona).forEach((e) => e.classList.toggle("on", !!c && c.has(e.dataset.de) && c.has(e.dataset.para)));
}
/* ---------- ações ---------- */
const guardaCopia = () => (volta = JSON.stringify([FAMS, AUT, NOVO]));
function desfaz() {
  if (!volta) return;
  const [f, a, n] = JSON.parse(volta);
  volta = null;
  muda(() => {
    FAMS.splice(0, FAMS.length, ...f);
    Object.keys(AUT).forEach((k) => delete AUT[k]);
    Object.assign(AUT, a);
    NOVO = n;
    S.edita = S.rasc = null;
  });
  avisa("Desfeito.");
}
/* recado com Desfazer */
let someR;
function feito(texto, des = 1) {
  let a = $("#recado");
  a.innerHTML = `<span>${esc(T(texto))}</span>${des ? `<button type="button" data-desfaz>${I("desfazer")}${T("Desfazer")}</button>` : ""}`;
  a.hidden = false;
  clearTimeout(someR);
  someR = setTimeout(() => (a.hidden = true), 9000);
}
const topoDe = (f) => () => {
  const e = $(`.familia[data-f="${f}"]`);
  if (!e) return;
  const y = e.getBoundingClientRect().top + scrollY - 12;
  salta(y);
};
const mostraCard = (id) => () => {
  const e = $x(id);
  if (!e) return;
  const r = e.getBoundingClientRect(),
    h = $(".registro-topo")?.offsetHeight || 0;
  if (r.top < h + 20 || r.top > innerHeight - 160) desloca(r.top - h - 28);
};
let guardaY = 0,
  abriuEm = null;
function abre(f, foco) {
  guardaY = scrollY;
  abriuEm = f;
  muda(
    () => {
      S.aberto = f;
      S.edita = S.rasc = null;
      S.foco = foco || null;
      if (foco?.[0] === "i") ((S.mostra[f] = foco), (S.foco = null));
    },
    { rola: topoDe(f) },
  );
  $(".familia.aberta .bt-volta")?.focus({ preventScroll: true });
}
const mudou = () => {
  const f = $("form.ed");
  return f && f.dataset.mudou;
};
function fechaReg() {
  if (barra_()) return;
  const f = S.aberto;
  muda(
    () => {
      S.aberto = S.foco = S.edita = S.rasc = null;
    },
    {
      rola: () => {
        salta(guardaY);
        const e = $(`.familia[data-f="${f}"]`);
        const r = e?.getBoundingClientRect();
        if (r && (r.bottom < 80 || r.top > innerHeight - 80)) desloca(r.top - 160);
      },
    },
  );
  $(`[data-abre="${f}"]`)?.focus({ preventScroll: true });
  aceso = null;
}
/* mudança não salva: pergunta na própria barra, nunca some calada */
function barra_() {
  if (!mudou()) return false;
  const b = $(".ed-barra");
  b.innerHTML = `<strong>${T("Descartar o que você mudou?")}</strong><button type="button" class="bt-cheio" data-continua>${T("Continuar editando")}</button><button type="button" class="bt-leve" data-joga>${T("Descartar")}</button>`;
  b.classList.add("pergunta");
  b.scrollIntoView({ block: "nearest", behavior: "instant" });
  $("[data-continua]", b).focus();
  return true;
}
function foca(id) {
  if (S.foco === id && !S.edita) return;
  if (barra_()) return;
  const f = familia(S.tela === "novo" ? NOVO.id : S.aberto);
  muda(
    () => {
      S.edita = null;
      S.rasc = null;
      S.foco = id;
      if (nivel(id) === "inst") S.mostra[f.id] = id;
      if (nivel(id) === "ex") S.mostra[f.id] = instDe(f, id).id;
    },
    { rola: mostraCard(id) },
  );
  $x(id)?.focus({ preventScroll: true });
}
function edita(id) {
  if (S.edita === id || barra_()) return;
  const f = familia(S.tela === "novo" ? NOVO.id : S.aberto);
  muda(
    () => {
      S.rasc = null;
      S.edita = S.foco = id;
      if (nivel(id) === "inst") S.mostra[f.id] = id;
    },
    { rola: mostraCard(id) },
  );
  setTimeout(() => $("form.ed .area input,form.ed .area select")?.focus({ preventScroll: true }), 30);
}
function recolhe() {
  if (barra_()) return;
  const id = S.foco || S.edita;
  muda(
    () => {
      S.foco = S.edita = null;
    },
    id ? { rola: mostraCard(id) } : {},
  );
  if (id) $x(id)?.focus({ preventScroll: true });
}
/* Esc volta um passo por vez: ligação em curso, card novo, edição, card aberto, registro */
function escapa() {
  if (S.escolha) {
    fimEscolha();
    return;
  }
  if ($("#pop").open) {
    $("#pop").close();
    return;
  }
  if (S.rasc) {
    muda(() => (S.rasc = null));
    return;
  }
  if (S.edita || S.foco) {
    recolhe();
    return;
  }
  if (S.tela === "leitor") {
    voltaLeitor();
    return;
  }
  if (S.tela === "novo") {
    saiNovo();
    return;
  }
  if (S.aberto) fechaReg();
}
function novoCard(tipo, de, extra = {}) {
  if (barra_()) return;
  const f = familia(S.tela === "novo" ? NOVO.id : S.aberto);
  if (nivel(de) === "inst" && tipo === "ex") S.mostra[f.id] = de;
  if (tipo === "aut" && (!de || nivel(de) !== "obra")) de = f.obras[0]?.id;
  muda(
    () => {
      S.edita = S.foco = null;
      S.rasc = { tipo, de, ...extra };
    },
    {
      rola: () => {
        const e = $("[data-rasc]");
        const r = e?.getBoundingClientRect();
        if (r && (r.top < 80 || r.bottom > innerHeight)) desloca(r.top - 120);
      },
    },
  );
  $("[data-rasc] input,[data-rasc] select")?.focus({ preventScroll: true });
}
const nid = (p) => p + Date.now().toString(36);
function cria(form) {
  const d = Object.fromEntries(new FormData(form)),
    R = S.rasc,
    f = familia(S.tela === "novo" ? NOVO.id : S.aberto);
  const falta = [...form.querySelectorAll("[required]")].find((e) => !e.value.trim());
  if (falta) {
    falta.focus();
    avisa("Preencha o título para criar.");
    return;
  }
  guardaCopia();
  let id, recado;
  if (R.tipo === "aut") {
    if (!d.nome.trim()) {
      volta = null;
      avisa("Digite um nome ou assunto.");
      $("input", form).focus();
      return;
    }
    const a = autPorNome(d.nome, d.papel === "Assunto" ? "assunto" : "pessoa"),
      w = acha(f, R.de);
    if (d.papel === "Assunto") {
      if (!w.assuntos.includes(a)) w.assuntos.push(a);
    } else w.contrib.push([a, d.papel, w.contrib.length ? 0 : 1]);
    id = "a-" + a;
    recado = `${T("Ligação com “")}${AUT[a].n}${T("” criada.")}`;
  }
  if (R.tipo === "obra") {
    id = nid("w");
    const o = f.obras[0],
      w = {
        id,
        titulo: d.titulo,
        idioma: d.idioma,
        classe: d.classe,
        forma: d.forma,
        publico: o?.publico || "",
        cdd: d.cdd,
        contrib: o ? o.contrib.filter((c) => c[1] === "Autor").map((c) => [...c]) : [],
        assuntos: o ? [...o.assuntos] : [],
        inst: [],
        rel: { Tradução: "Tradução", "Outra expressão da mesma obra": "Outra expressão" }[d.rel],
      };
    if (o && !f.hub && w.rel) {
      f.hub = { id: nid("h"), titulo: o.titulo };
    }
    f.obras.push(w);
    recado = o && !w.rel ? `${T("Obra criada como")} ${T(d.rel).toLowerCase()}${T(". No sistema ela vira um registro próprio.")}` : "Obra criada.";
  }
  if (R.tipo === "inst") {
    id = nid("i");
    const w = acha(f, R.de);
    w.inst.unshift({
      id,
      titulo: d.titulo,
      resp: R.copia?.resp || "",
      edicao: d.edicao,
      local: d.local,
      editora: d.editora,
      data: d.data,
      ext: d.ext,
      dim: R.copia?.dim || "",
      isbn: d.isbn,
      sup: d.sup,
      capas: [],
      ex: [],
    });
    S.mostra[f.id] = id;
    recado = "Instância criada.";
  }
  if (R.tipo === "ex") {
    const i = acha(f, R.de),
      n = Math.max(1, Math.min(50, +d.qtd || 1));
    for (let k = 0; k < n; k++) {
      const e = ex(d.num, d.un, d.loc);
      if (d.bc && !k) e.bc = d.bc;
      i.ex.push(e);
      id = e.id;
    }
    recado = pl(n, "exemplar criado.", "exemplares criados.");
  }
  muda(() => (S.rasc = null));
  feito(recado);
  $x(id)?.focus({ preventScroll: true });
}
function copiaInst(id) {
  const f = familia(S.aberto),
    i = acha(f, id);
  novoCard("inst", obraDe(f, id).id, { copia: i });
}

/* ---------- ligar cards puxando a corda ---------- */
const RELOBRA = ["Tradução", "Outra expressão", "Adaptação", "Parte", "Suplemento", "Continuação"];
function podeLigar(f, de, para) {
  if (de === para) return null;
  const a = nivel(de),
    b = nivel(para);
  if (a === "aut" && b === "obra") return { r: "Papel", o: PAPEIS, v: AUT[de.slice(2)].t === "pessoa" ? "Autor" : "Assunto", t: "Ligar à obra" };
  if (a === "obra" && b === "inst") return obraDe(f, para)?.id === de ? null : { t: "Mover a instância para esta obra" };
  if (a === "obra" && b === "obra") return { r: "Relação", o: RELOBRA, v: "Tradução", t: "Relacionar as obras" };
  if (a === "inst" && b === "ex") return instDe(f, para)?.id === de ? null : { t: "Mover o exemplar para esta instância" };
  if (a === "hub" && b === "obra") return null;
  return null;
}
const DICA = {
  aut: "Solte sobre uma obra.",
  hub: "Solte no vazio para criar outra obra deste Hub.",
  obra: "Solte sobre uma instância ou outra obra, ou no vazio para criar uma instância.",
  inst: "Solte sobre um exemplar, ou no vazio para criar um.",
};
function comecaEscolha(id) {
  S.escolha = id;
  $("#recado").hidden = true;
  const f = familia(S.tela === "novo" ? NOVO.id : S.aberto);
  aceso = null;
  acende(null);
  const lona = $x(id).closest(".lona");
  lona.classList.add("ligando");
  $$(".card[data-id]", lona).forEach((e) => e.classList.toggle("alvo", !!podeLigar(f, id, e.dataset.id)));
  $x(id).classList.add("origem");
  $("#dica-liga").hidden = false;
  $("#dica-liga span").textContent = T(DICA[nivel(id)]);
}
function fimEscolha() {
  S.escolha = null;
  $$(".ligando").forEach((e) => e.classList.remove("ligando"));
  $$(".alvo,.origem,.sobre").forEach((e) => e.classList.remove("alvo", "origem", "sobre"));
  $("#dica-liga").hidden = true;
  $("#solta")?.remove();
}
function liga(de, para, x, y) {
  const f = familia(S.tela === "novo" ? NOVO.id : S.aberto),
    p = podeLigar(f, de, para);
  fimEscolha();
  if (!p) return;
  const nome = (id) =>
    nivel(id) === "aut"
      ? AUT[id.slice(2)].n
      : nivel(id) === "ex"
        ? T("exemplar") + " " + acha(f, id).bc
        : acha(f, id).titulo + (acha(f, id).data && nivel(id) === "inst" ? ", " + acha(f, id).data : "");
  pop(
    x,
    y,
    `<form method="dialog"><p class="pop-par"><b>${esc(nome(de))}</b>${I("elo")}<b>${esc(nome(para))}</b></p>${p.r ? `<label class="cx"><span>${T(p.r)}</span><select name="v">${opts(p.o, p.v)}</select></label>` : ""}<div class="rasc-fim"><button class="bt-cheio" value="ok">${T(p.t)}</button><button class="bt-leve" value="">${T("Cancelar")}</button></div></form>`,
    (v) => {
      const s = $("#pop select")?.value;
      guardaCopia();
      muda(() => {
        const a = nivel(de),
          b = nivel(para);
        if (a === "aut") {
          const w = acha(f, para),
            k = de.slice(2);
          if (s === "Assunto") {
            if (!w.assuntos.includes(k)) w.assuntos.push(k);
          } else if (!w.contrib.some((c) => c[0] === k && c[1] === s)) w.contrib.push([k, s, w.contrib.length ? 0 : 1]);
        }
        if (b === "inst") {
          const o = obraDe(f, para),
            i = acha(f, para);
          o.inst.splice(o.inst.indexOf(i), 1);
          acha(f, de).inst.unshift(i);
        }
        if (b === "ex") {
          const o = instDe(f, para),
            e = acha(f, para);
          o.ex.splice(o.ex.indexOf(e), 1);
          acha(f, de).ex.push(e);
          S.mostra[f.id] = de;
        }
        if (a === "obra" && b === "obra") acha(f, para).rel = s;
      });
      feito("Ligação feita.");
    },
  );
}
function pop(x, y, h, fim) {
  const d = $("#pop");
  d.innerHTML = h;
  d._fim = fim;
  d.showModal();
  const r = d.getBoundingClientRect();
  d.style.left = Math.max(12, Math.min(innerWidth - r.width - 12, x - r.width / 2)) + "px";
  d.style.top = Math.max(12, Math.min(innerHeight - r.height - 12, y + 14)) + "px";
}
let arrasta = null;
raiz.addEventListener("pointerdown", (e) => {
  const p = e.target.closest(".puxador");
  if (!p || e.button) return;
  e.preventDefault();
  const lona = p.closest(".lona"),
    b = p.getBoundingClientRect();
  arrasta = { id: p.dataset.puxa, lona, x0: e.clientX, y0: e.clientY, ax: b.left + b.width / 2, ay: b.top + b.height / 2, moveu: false };
  p.setPointerCapture?.(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (!arrasta) return;
  const A = arrasta;
  if (!A.moveu && Math.hypot(e.clientX - A.x0, e.clientY - A.y0) < 5) return;
  if (!A.moveu) {
    A.moveu = true;
    comecaEscolha(A.id);
  }
  const B = A.lona.getBoundingClientRect(),
    x1 = A.ax - B.left,
    y1 = A.ay - B.top,
    x2 = e.clientX - B.left,
    y2 = e.clientY - B.top,
    q = Math.max(30, Math.abs(x2 - x1) * 0.45);
  let s = $("#solta");
  if (!s) {
    s = document.createElementNS(SVGNS, "g");
    s.id = "solta";
    $(".cordas", A.lona).append(s);
  }
  s.innerHTML = `<path d="M${x1} ${y1}C${x1 + q} ${y1} ${x2 - q} ${y2} ${x2} ${y2}"/><circle cx="${x2}" cy="${y2}" r="6"/>`;
  s.setAttribute("class", "k-" + nivel(A.id));
  $$(".sobre").forEach((o) => o.classList.remove("sobre"));
  document.elementFromPoint(e.clientX, e.clientY)?.closest(".alvo")?.classList.add("sobre");
});
document.addEventListener("pointerup", (e) => {
  if (!arrasta) return;
  const A = arrasta;
  arrasta = null;
  if (!A.moveu) {
    S.escolha ? fimEscolha() : comecaEscolha(A.id);
    A.clicou = 1;
    return;
  }
  const el = document.elementFromPoint(e.clientX, e.clientY),
    c = el?.closest(".alvo"),
    n = nivel(A.id),
    vazio = !el?.closest(".card");
  $("#solta")?.remove();
  if (c) liga(A.id, c.dataset.id, e.clientX, e.clientY);
  else {
    fimEscolha();
    if (vazio && n === "obra") novoCard("inst", A.id);
    else if (vazio && n === "inst") novoCard("ex", A.id);
    else if (vazio && n === "hub") novoCard("obra", familia(S.aberto).obras[0].id);
    else avisa(T("Essa ligação não existe no catálogo.") + " " + T(DICA[n]));
  }
});
document.addEventListener("pointercancel", () => {
  arrasta = null;
  fimEscolha();
});

/* ---------- janelas ---------- */
function janela(nome, h, cls = "") {
  const d = $("#janela");
  d.className = cls;
  d.innerHTML = `<div class="card-dialog-head"><h2 id="janela-t">${T(nome)}</h2><button type="button" class="tool-btn" data-fecha-janela>${T("Fechar")}</button></div><div class="janela-corpo">${h}</div>`;
  d.showModal();
}
const cut = (a) => a.replace(/, \d{4}-(\d{4})?$/, "");
function ficha(id) {
  const f = familia(S.aberto),
    i = acha(f, id) || f.obras[0].inst[0],
    w = obraDe(f, i.id),
    pr = w.contrib.find((c) => c[2]),
    ap = pr ? AUT[pr[0]].n : "",
    sob = cut(ap).split(", "),
    ref = `${sob[0].toUpperCase()}${sob[1] ? ", " + sob[1] : ""}. `;
  const num = (i.ex[0]?.num || w.cdd).split(" ").filter((x) => x !== w.cdd),
    rom = ["I", "II", "III", "IV"],
    sec = w.contrib
      .filter((c) => !c[2])
      .map((c) => AUT[c[0]].n)
      .concat("Título");
  janela(
    "Ficha catalográfica e referência",
    `<div class="ficha-cat" lang="pt"><div class="f-margem">${num.map((x) => `<span>${esc(x)}</span>`).join("")}</div><div class="f-corpo"><p class="f-ent">${esc(ap)}.</p><p class="f-rec">${esc(i.titulo)} / ${esc(i.resp || cut(ap))}.${i.edicao ? ` – ${esc(i.edicao.replace("ª edição", ". ed."))}` : ""} – ${esc(i.local || "[S. l.]")} : ${esc(i.editora || "[s. n.]")}, ${esc(i.data || "[s. d.]")}.</p><p>${esc(fisico(i))}${fisico(i) ? "." : ""}${i.serie ? ` – (${esc(i.serie)})` : ""}</p>${i.nota ? `<p class="f-nota">${esc(i.nota)}</p>` : ""}${i.isbn ? `<p class="f-nota">ISBN ${esc(i.isbn)}</p>` : ""}<p class="f-nota">${w.assuntos.map((a, k) => `${k + 1}. ${esc(AUT[a].n.replace(/ -- /g, " – "))}.`).join(" ")} ${sec.map((s, k) => `${rom[k]}. ${esc(s)}.`).join(" ")}</p></div><p class="f-classe">${w.cdd ? `CDD 22. ed. – ${esc(w.cdd)}` : ""}</p></div>
 <div class="botoes"><button type="button" class="bt-cheio" data-prev="aqui abre o PDF da ficha, no tamanho 12,5 x 7,5 cm.">${I("ficha")}${T("Imprimir")}</button><button type="button" class="bt-leve" data-copia=".ficha-cat">${I("copiar")}${T("Copiar texto")}</button></div>
 <h3>${T("Referência (ABNT NBR 6023)")}</h3><p class="ref">${esc(ref)}<strong>${esc(i.titulo.split(":")[0])}</strong>${i.titulo.includes(":") ? ":" + esc(i.titulo.split(":")[1]) : ""}. ${i.edicao && !/^1ª/.test(i.edicao) ? esc(i.edicao.replace("ª edição", ". ed.")) + " " : ""}${esc(i.local || "[S. l.]")}: ${esc(i.editora || "[s. n.]")}, ${esc(i.data || "[s. d.]")}.${i.ext ? ` ${esc(i.ext.split(" :")[0].replace(/\.$/, ""))}.` : ""}</p>
 <div class="botoes"><button type="button" class="bt-leve" data-copia=".ref">${I("copiar")}${T("Copiar")}</button>${["RIS", "BibTeX", "MODS", "Dublin Core"].map((x) => `<button type="button" class="bt-leve" data-prev="${T("aqui baixa o arquivo")} ${x}.">${x}</button>`).join("")}</div>`,
    "j-ficha",
  );
}
function relacoes(id) {
  const f = familia(S.aberto),
    nm = (i) =>
      i === "nova"
        ? ""
        : nivel(i) === "aut"
          ? AUT[i.slice(2)].n
          : nivel(i) === "ex"
            ? T("Exemplar") + " " + acha(f, i)?.bc
            : i[0] === "d"
              ? T("Arquivo digital")
              : (acha(f, i)?.titulo || "") +
                (nivel(i) === "inst" ? (acha(f, i).data ? ` (${acha(f, i).data})` : "") : nivel(i) === "obra" ? ` (${T(acha(f, i).idioma)})` : " (Hub)");
  const L = ligacoes(f).filter((l) => !id || l.de === id || l.para === id);
  janela(
    id ? "Relações deste card" : "Relações do registro",
    `<p class="dica">${T("A mesma informação das cordas, em lista. Escolha uma linha para ir ao card.")}</p><ul class="rel">${L.map((l) => `<li><button type="button" data-vai="${id === l.para ? l.de : l.para}"><span>${esc(nm(l.de))}</span><b class="k-${l.t}">${esc(l.n)}</b><span>${esc(nm(l.para))}</span></button></li>`).join("")}</ul>`,
  );
}
function cordaPop(g, x, y) {
  const { de, para, n } = g.dataset,
    f = familia(S.tela === "novo" ? NOVO.id : S.aberto),
    aut = nivel(de) === "aut";
  const w = acha(f, para);
  if (de === "aut-nova") return;
  if (!aut) {
    pop(
      x,
      y,
      `<p class="pop-par"><b>${esc(n)}</b></p><p class="dica">${T(nivel(de) === "obra" ? "Para mudar de obra, puxe a corda da outra obra até esta instância." : nivel(de) === "hub" ? "Esta obra é uma expressão do Hub." : "Para mudar de instância, puxe a corda da outra instância até este exemplar.")}</p><form method="dialog"><button class="bt-leve" value="">${T("Fechar")}</button></form>`,
    );
    return;
  }
  const k = de.slice(2),
    c = w.contrib.find((o) => o[0] === k);
  pop(
    x,
    y,
    `<form method="dialog"><p class="pop-par"><b>${esc(AUT[k].n)}</b>${I("elo")}<b>${esc(w.titulo)}</b></p>${c ? `<label class="cx"><span>${T("Papel")}</span><select name="v">${opts(PAPEIS.includes(c[1]) ? PAPEIS : [c[1], ...PAPEIS], c[1])}</select></label>` : `<p class="dica">${T("Assunto da obra")}</p>`}<div class="rasc-fim">${c ? `<button class="bt-cheio" value="papel">${T("Salvar papel")}</button>` : ""}<button class="bt-leve" value="solta">${I("desligar")}${T("Desligar")}</button><button class="bt-leve" value="">${T("Fechar")}</button></div></form>`,
    (v) => {
      const s = $("#pop select")?.value;
      guardaCopia();
      muda(() => {
        if (v === "solta") {
          w.contrib = w.contrib.filter((o) => o[0] !== k);
          w.assuntos = w.assuntos.filter((a) => a !== k);
        } else c[1] = s;
      });
      feito(v === "solta" ? "Desligada desta obra. A autoridade continua no catálogo." : "Papel salvo.");
    },
  );
}
const FALA = {
  obras: "aqui aparece a lista de obras desta autoridade.",
  fundir: "aqui abre a comparação dos dois cards, lado a lado, como já existe.",
  serie: "aqui o Hub vira uma série, como já existe.",
  reservar: "aqui abre a reserva para um leitor.",
  lista: "aqui você escolhe a lista.",
  parte: "aqui abre um registro contido neste.",
  digital: "aqui abre o depósito digital desta instância.",
  assinatura: "aqui abre uma nova assinatura.",
  capas: "aqui abre a página de capas: enviar, escolher a principal, retirar.",
  fotos: "aqui a câmera sugere assuntos a partir de fotos.",
  fila: "aqui abre a fila de reservas do título.",
  assinaturas: "aqui abre a assinatura.",
  etiqueta: "aqui imprime a etiqueta de lombada.",
  importar: "aqui abre a importação.",
  origem: "aqui mostra de onde o registro veio.",
  fontes: "aqui o ISBN é consultado nas fontes Z39.50 e SRU.",
};
function ato(a, de, b) {
  $$("details.menu[open]").forEach((m) => (m.open = false));
  const f = familia(S.tela === "novo" ? NOVO?.id : S.aberto);
  if (a === "editar") edita(de);
  else if (a === "nova-inst") novoCard("inst", nivel(de) === "obra" ? de : f.obras[0].id);
  else if (a === "nova-obra") novoCard("obra", de);
  else if (a === "nova-aut") novoCard("aut", de);
  else if (a === "novo-ex") novoCard("ex", de);
  else if (a === "copia") copiaInst(de);
  else if (a === "ficha") ficha(de);
  else if (a === "relacoes") relacoes(de);
  else if (a === "exportar")
    janela(
      "Exportar esta instância",
      `<div class="botoes">${["MARC21", "MARCXML", "UNIMARC", "UNIMARC XML", "BIBFRAME Turtle", "BIBFRAME RDF/XML", "RIS", "BibTeX", "MODS", "Dublin Core"].map((x) => `<button type="button" class="bt-leve" data-prev="${T("aqui baixa o arquivo")} ${x}.">${x}</button>`).join("")}</div>`,
    );
  else if (a === "exporta") avisa(`${T("Prévia:")} ${T("aqui baixa o arquivo")} ${b.dataset.n}.`);
  else if (a === "historico")
    janela(
      "Histórico",
      `<ul class="hist"><li><b>${T("Resumo e assuntos alterados")}</b><span>${T("admin, 22/12/2026 às 15:10")}</span></li><li><b>${T("Dois exemplares criados")}</b><span>${T("admin, 14/11/2026 às 09:32")}</span></li><li><b>${T("Importado de um arquivo")}</b><span>${T("13/11/2026 às 18:04")}</span></li></ul><p class="dica">${T("Datas de exemplo.")}</p>`,
    );
  else if (a === "desligar") {
    const k = de.slice(2);
    guardaCopia();
    muda(() => {
      f.obras.forEach((w) => {
        w.contrib = w.contrib.filter((c) => c[0] !== k);
        w.assuntos = w.assuntos.filter((x) => x !== k);
      });
      S.foco = null;
    });
    feito("Desligada deste registro. A autoridade continua no catálogo.");
  } else if (a === "mover") {
    const n = nivel(de);
    avisa(
      n === "inst"
        ? "Puxe a corda da outra obra até esta instância. Para uma obra de outro registro, aqui abre a busca."
        : "Puxe a corda da outra instância até este exemplar. Para outro registro, aqui abre a busca.",
    );
  } else if (a === "excluir")
    janela(
      "Excluir",
      `<p>${T("O card vai para a lixeira, de onde pode voltar com tudo o que estava ligado a ele. Exemplar emprestado ou reservado impede a exclusão, e o motivo aparece aqui.")}</p><div class="botoes"><button type="button" class="bt-leve" data-fecha-janela>${T("Cancelar")}</button></div>`,
    );
  else avisa(T("Prévia:") + " " + T(FALA[a] || "esta ação só funciona no Elzevir em uso."));
}

/* ---------- leitor: a única tela que entra de lado ---------- */
function paraLeitor(x) {
  const f = FAMS.find((g) => instDe(g, x)),
    i = instDe(f, x),
    e = acha(f, x);
  S.leitor = { x, f: f.id, y: scrollY };
  const outros = FAMS.flatMap((g) => g.obras.flatMap((w) => w.inst.flatMap((j) => j.ex.filter((o) => o.sit === "emp" && o.id !== x).map((o) => [j, o]))));
  const li = ([j, o], m) =>
    `<li class="emprestado${m ? " este" : ""}"><button type="button" class="ato" data-volta-livro="${o.id}" aria-label="${T("Ver no catálogo")}" title="${T("Ver o registro deste exemplar")}">${I("paralivro")}</button>${capa(j, 0, "capa-mini")}<div><b>${esc(j.titulo)}</b><span>${esc(o.num)}, ${T("nº")} ${esc(o.bc)}</span></div><span class="prazo">${T("até")} ${o.ate}</span></li>`;
  $("#leitor-corpo").innerHTML =
    `<div class="leitor-topo"><button type="button" class="bt-volta" data-volta-livro="${x}">${I("prev")}<span>${T("Voltar ao catálogo")}</span><kbd>Esc</kbd></button><span class="exemplo">${T("leitor fictício, só para mostrar a passagem")}</span></div><article class="leitor-card"><span class="foto">BF</span><div><h4>Beatriz Fictícia Andrade</h4><p>${T("Carteirinha 900001, Adulto,")} ${T(UN.c)}</p></div></article><h5>${T("Empréstimos em aberto")}</h5><ul class="emprestimos">${li([i, e], 1)}${outros
      .slice(0, 1)
      .map((o) => li(o))
      .join("")}</ul>`;
  desliza("#tela-leitor", 1);
  S.tela = "leitor";
}
function desliza(para, s) {
  const a = S.tela === "leitor" ? $("#tela-leitor") : palco(),
    b = $(para);
  const fim = () => {
    a.hidden = true;
    b.hidden = false;
    raiz.classList.remove("parede");
    $$(".bt-volta", b)[0]?.focus({ preventScroll: true });
  };
  const aoChegar = () => {
    if (s < 0 && S.leitor?.id) topoDe(S.leitor.id)();
    else if (s < 0) salta(S.leitor?.y || 0);
    else if (scrollY > topoPalco()) salta(topoPalco());
  };
  if (!S.anim) {
    fim();
    aoChegar();
    return;
  }
  raiz.classList.add("parede");
  b.hidden = false;
  const par = $("#palco"),
    alt = par.offsetHeight;
  par.style.minHeight = alt + "px";
  a.style.cssText = `position:absolute;inset:0 0 auto`;
  b.style.cssText = `position:absolute;inset:${s > 0 ? Math.max(0, scrollY - topoPalco()) : 0}px 0 auto`;
  const o = { duration: 520, easing: "cubic-bezier(.65,0,.2,1)", fill: "both" };
  const x = a.animate([{ transform: "none" }, { transform: `translateX(${-s * 100}vw)` }], o),
    z = b.animate([{ transform: `translateX(${s * 100}vw)` }, { transform: "none" }], o);
  z.onfinish = () => {
    fim();
    x.cancel();
    z.cancel();
    a.style.cssText = b.style.cssText = "";
    par.style.minHeight = "";
    aoChegar();
  };
}
function voltaLeitor(x) {
  desliza("#lista", -1);
  S.tela = "lista";
}

/* ---------- novo registro ---------- */
function abreNovo() {
  if (barra_()) return;
  if (S.aberto)
    muda(() => {
      S.aberto = S.foco = S.edita = S.rasc = null;
    });
  NOVO = { id: "novo", novo: true, obras: [] };
  S.tela = "novo";
  palco().hidden = true;
  $("#tela-novo").hidden = false;
  $("#fonte-achados").innerHTML = "";
  $("#fonte-q").value = "";
  salta(topoPalco());
  desenha();
  $("#fonte-q").focus({ preventScroll: true });
}
function saiNovo() {
  const tem = NOVO?.obras.length;
  const sai = () => {
    S.tela = "lista";
    NOVO = null;
    S.rasc = S.foco = S.edita = null;
    $("#tela-novo").hidden = true;
    palco().hidden = false;
    desenha();
  };
  if (!tem) {
    sai();
    return;
  }
  pop(
    innerWidth / 2,
    innerHeight * 0.3,
    `<form method="dialog"><p class="pop-par"><b>${T("Descartar este registro novo?")}</b></p><div class="rasc-fim"><button class="bt-cheio" value="">${T("Continuar")}</button><button class="bt-leve" value="sai">${T("Descartar")}</button></div></form>`,
    sai,
  );
}
function pendencias() {
  const w = NOVO.obras[0],
    i = w?.inst[0],
    p = [
      ["Obra", !!w],
      ["Instância", !!i],
      ["Exemplares", i ? i.ex.length : 0, 1],
      ["Autoridades", w ? w.contrib.length + w.assuntos.length : 0, 1],
    ];
  $("#pend").innerHTML = p
    .map(
      ([n, v, o]) =>
        `<li class="${v ? "ok" : ""}">${I(v ? "certo" : "plus")}${T(n)}${o && v ? ` (${v})` : ""}${o && !v ? ` <small>${T("opcional")}</small>` : ""}</li>`,
    )
    .join("");
  const b = $("#salva-novo"),
    falta = !w ? "Falta a obra." : !i ? "Falta a instância." : "";
  b.disabled = !!falta;
  $("#falta-novo").textContent = T(falta || "Pronto para salvar.");
}
function salvaNovo(mais) {
  const f = NOVO;
  delete f.novo;
  f.id = nid("f");
  FAMS.unshift(f);
  S.tela = "lista";
  NOVO = null;
  S.rasc = null;
  $("#tela-novo").hidden = true;
  palco().hidden = false;
  if (mais) {
    desenha();
    feito(`“${f.obras[0].titulo}${T("” salvo.")}`, 0);
    abreNovo();
    return;
  }
  S.aberto = f.id;
  desenha();
  topoDe(f.id)();
  feito(`“${f.obras[0].titulo}${T("” salvo no acervo.")}`, 0);
}
function buscaFontes(q) {
  const local = q && FAMS.filter((f) => texto(f).includes(limpa(q)))[0];
  $("#fonte-achados").innerHTML =
    `${local ? `<li class="ja">${I("alerta")}<span><b>${T("Já está no acervo:")} ${esc(local.obras[0].titulo)}</b><small>${T("Abra o registro e acrescente só o exemplar.")}</small></span><button type="button" class="bt-leve" data-abre-local="${local.id}">${T("Abrir")}</button></li>` : ""}${FONTES.map((r, k) => `<li><span class="classe">${I("Text")}</span><span><b>${esc(r.titulo)}</b><small>${esc(r.resp)}. ${esc(imprenta(r))}. ${esc(r.ext)}</small><small>${esc(T(r.fonte))}${T(", completude")} ${r.pontos.replace("de", T("de"))}</small></span><button type="button" class="bt-cheio" data-fonte="${k}">${T("Usar este")}</button></li>`).join("")}<li class="dica">${T("Resultados de exemplo, iguais para qualquer busca.")}</li>`;
}
function usaFonte(k) {
  const r = FONTES[k];
  guardaCopia();
  muda(() => {
    NOVO.obras = [
      {
        id: nid("w"),
        titulo: r.titulo,
        idioma: "Português",
        classe: "Text",
        forma: "Romance",
        publico: "",
        cdd: r.cdd,
        contrib: r.aut.map((a, j) => [a, "Autor", j ? 0 : 1]),
        assuntos: [...r.assuntos],
        inst: [
          {
            id: nid("i"),
            titulo: r.titulo,
            resp: r.resp,
            edicao: r.edicao || "",
            local: r.local,
            editora: r.editora,
            data: r.data,
            ext: r.ext,
            dim: r.dim,
            isbn: r.isbn,
            sup: "Print",
            capas: [cp("sol", T(r.fonte).split(" (")[0])],
            ex: [],
          },
        ],
      },
    ];
    S.rasc = null;
  });
  $("#fonte-achados").innerHTML = "";
  feito("Cards preenchidos. Confira com o livro em mãos.");
}

/* ---------- seleção ---------- */
function selecao() {
  const b = $("#selecao");
  b.hidden = !S.sel.size;
  $("#sel-n").textContent = pl(S.sel.size, "registro selecionado", "registros selecionados");
}
/* ---------- eventos ---------- */
const anda = (l, d) => {
  const i = l.indexOf(document.activeElement);
  l[Math.max(0, Math.min(l.length - 1, i < 0 ? 0 : i + d))]?.focus();
};
raiz.addEventListener("click", (e) => {
  const t = e.target,
    q = (s) => t.closest(s);
  let b;
  if (q(".puxador")) {
    if (e.detail === 0) {
      S.escolha ? fimEscolha() : comecaEscolha(q(".puxador").dataset.puxa);
    }
    return;
  }
  if (S.escolha) {
    const c = q(".alvo");
    if (c) {
      liga(S.escolha, c.dataset.id, e.clientX || innerWidth / 2, e.clientY || innerHeight / 3);
      return;
    }
    if (!q("#dica-liga")) fimEscolha();
    return;
  }
  if ((b = q("[data-desfaz]"))) {
    $("#recado").hidden = true;
    desfaz();
    return;
  }
  if ((b = q(".corda"))) {
    cordaPop(b, e.clientX, e.clientY);
    return;
  }
  if ((b = q("[data-emprestar]"))) {
    const x = b.dataset.emprestar;
    pop(
      e.clientX || innerWidth / 2,
      e.clientY || innerHeight / 3,
      `<form method="dialog"><p class="pop-par"><b>${T("Emprestar o exemplar")} ${b.closest("[data-id]")?.dataset.id ? "" : ""}</b></p><label class="cx"><span>${T("Carteirinha do leitor")}</span><input name="c" inputmode="numeric" autocomplete="off" placeholder="${T("Leia a carteirinha")}"></label><div class="rasc-fim"><button class="bt-cheio" value="ok">${T("Emprestar")}</button><button class="bt-leve" value="">${T("Cancelar")}</button></div></form>`,
      () => {
        guardaCopia();
        muda(() => {
          for (const f of FAMS)
            if (instDe(f, x)) {
              const o = acha(f, x);
              o.sit = "emp";
              o.ate = prazo(14);
            }
        });
        feito(`${T("Emprestado até")} ${prazo(14)}.`);
      },
    );
    $("#pop input").focus();
    return;
  }
  if ((b = q("[data-leitor]"))) {
    paraLeitor(b.dataset.leitor);
    return;
  }
  if ((b = q("[data-volta-livro]"))) {
    const x = b.dataset.voltaLivro,
      f = FAMS.find((g) => instDe(g, x));
    if (x !== S.leitor.x && S.aberto !== f.id) {
      S.aberto = f.id;
      S.mostra[f.id] = instDe(f, x).id;
      S.foco = x;
      S.limite = FAMS.length;
      desenha();
      S.leitor.id = f.id;
    }
    voltaLeitor();
    return;
  }
  if ((b = q("[data-ato]"))) {
    if (!b.disabled) ato(b.dataset.ato, b.dataset.de, b);
    return;
  }
  if ((b = q("[data-capa]"))) {
    const i = b.dataset.de,
      o = acha(familia(S.tela === "novo" ? "novo" : S.aberto), i),
      n = o.capas.length;
    kCapa[i] = ((kCapa[i] || 0) + +b.dataset.capa + n) % n;
    const fg = b.closest("figure"),
      dir = b.dataset.capa;
    fg.outerHTML = capaGrande(o);
    $(`[data-capa="${dir}"][data-de="${i}"]`)?.focus();
    return;
  }
  if ((b = q("[data-edita]"))) {
    edita(b.dataset.edita);
    return;
  }
  if (q("[data-recolhe]")) {
    recolhe();
    return;
  }
  if (q("[data-fecha-reg]")) {
    S.foco || S.edita ? recolhe() : fechaReg();
    return;
  }
  if (q("[data-cancela]")) {
    muda(() => (S.rasc = null));
    return;
  }
  if (q("[data-descarta]")) {
    if (!barra_()) recolhe();
    return;
  }
  if (q("[data-joga]")) {
    delete $("form.ed").dataset.mudou;
    recolhe();
    return;
  }
  if (q("[data-continua]")) {
    const f = $("form.ed"),
      b2 = $(".ed-barra", f);
    b2.classList.remove("pergunta");
    b2.innerHTML = `<button type="submit" class="bt-cheio">${T("Concluir")} <kbd>Ctrl+Enter</kbd></button><button type="button" class="bt-leve" data-descarta>${T("Descartar")} <kbd>Esc</kbd></button><span class="ed-conta" role="status"></span>`;
    contaEd(f);
    $("[data-c]", f)?.focus();
    return;
  }
  if ((b = q("[data-ir]"))) {
    const a = b.closest("form").querySelector(`[data-area="${b.dataset.ir}"]`);
    a.scrollIntoView({ block: "start", behavior: S.anim ? "smooth" : "instant" });
    $("input,select,textarea,button", a)?.focus({ preventScroll: true });
    return;
  }
  if ((b = q("[data-tira]"))) {
    const f = b.closest("form");
    b.closest(".linha-ed,.av-linha,.campo-ed,.prop-nova").remove();
    if (f?.matches(".ed")) marca(f);
    return;
  }
  if ((b = q("[data-add]"))) {
    const l = b.previousElementSibling;
    l.insertAdjacentHTML("beforeend", b.dataset.add === "contrib" ? linhaContrib() : linhaAssunto());
    $("input", l.lastElementChild).focus();
    marca(b.closest("form"));
    return;
  }
  if ((b = q("[data-prop]"))) {
    let c = b.closest(".area-corpo").querySelector(".cheios");
    if (!c) {
      c = document.createElement("div");
      c.className = "cheios";
      b.closest(".area-corpo").prepend(c);
    }
    c.insertAdjacentHTML(
      "beforeend",
      `<div class="campo-ed prop-nova"><span>${b.textContent}${termo(b.dataset.prop)}</span><span class="com-tira"><input aria-label="${b.textContent}" autocomplete="off">${tira}</span></div>`,
    );
    b.hidden = true;
    $("input", c.lastElementChild).focus();
    marca(b.closest("form"));
    fios();
    return;
  }
  if ((b = q("[data-sug-aut]"))) {
    const f = b.closest("form");
    $("[name=nome]", f).value = b.dataset.sugAut;
    const a = AUT[b.dataset.k];
    if (a && a.t !== "pessoa" && a.t !== "org") $("[name=papel]", f).value = "Assunto";
    $(".sug", f).innerHTML = "";
    $("[name=papel]", f).focus();
    return;
  }
  if ((b = q("[data-vai]"))) {
    $("#janela").close();
    const x = b.dataset.vai;
    x[0] !== "d" && foca(x);
    return;
  }
  if ((b = q("[data-prev]"))) {
    avisa(T("Prévia:") + " " + T(b.dataset.prev));
    return;
  }
  if ((b = q("[data-copia]"))) {
    navigator.clipboard?.writeText(b.closest("dialog").querySelector(b.dataset.copia).innerText).then(
      () => avisa("Copiado."),
      () => avisa("O navegador não deixou copiar."),
    );
    return;
  }
  if (q("[data-fecha-janela]")) {
    $("#janela").close();
    return;
  }
  if (q("[data-novo]")) {
    e.preventDefault();
    $$("details.menu[open]").forEach((m) => (m.open = false));
    abreNovo();
    return;
  }
  if (q("[data-sai-novo]")) {
    saiNovo();
    return;
  }
  if ((b = q("[data-fonte]"))) {
    usaFonte(+b.dataset.fonte);
    return;
  }
  if ((b = q("[data-abre-local]"))) {
    const x = b.dataset.abreLocal;
    S.tela = "lista";
    NOVO = null;
    $("#tela-novo").hidden = true;
    palco().hidden = false;
    S.limite = FAMS.length;
    desenha();
    abre(x);
    return;
  }
  if ((b = q("[data-foca]"))) {
    const x = b.dataset.foca;
    abre(b.closest(".familia").dataset.f, x);
    return;
  }
  if (q("a[href],button,input,select,textarea,label,summary,form,.dropdown") && !q("[data-abre]")) return;
  if (getSelection().toString()) return;
  if ((b = q("[data-abre]") || (q(".linha") && q(".familia").querySelector("[data-abre]")))) {
    abre(b.dataset.abre);
    return;
  }
  if ((b = q("[data-resumo]"))) {
    foca(b.dataset.resumo);
    return;
  }
  if ((b = q(".card[data-id]"))) {
    if (!b.matches("form") && b.dataset.id[0] !== "d") {
      if (S.foco === b.dataset.id) recolhe();
      else foca(b.dataset.id);
    }
    return;
  }
});
const contaEd = (f) => {
  const n = $$("[data-sujo]", f).length + (+f.dataset.extra || 0);
  $(".ed-conta", f).textContent = n ? pl(n, "mudança por salvar", "mudanças por salvar") : T("Nada mudou ainda");
};
const marca = (f) => {
  f.dataset.mudou = 1;
  f.dataset.extra = (+f.dataset.extra || 0) + 1;
  contaEd(f);
};
raiz.addEventListener("input", (e) => {
  const t = e.target,
    f = t.closest("form.ed");
  if (t.dataset.acha !== undefined) {
    const p = limpa(t.value);
    $$(".campo-ed,.grupo-ed,.vazios button", f).forEach((c) => {
      const m = p && limpa(c.textContent + (c.title || "")).includes(p) && !(c.matches(".grupo-ed") && 0);
      c.classList.toggle("achado", !!m);
    });
    const a = $(".achado", f);
    if (a) a.scrollIntoView({ block: "center", behavior: "instant" });
    return;
  }
  if (f) {
    t.toggleAttribute(
      "data-sujo",
      t.type === "radio" || t.value !== (t.tagName === "SELECT" ? [...t.options].find((o) => o.defaultSelected)?.value : t.defaultValue),
    );
    f.dataset.mudou = $$("[data-sujo]", f).length + (+f.dataset.extra || 0) || "";
    contaEd(f);
  }
  if (t.matches("[data-ico]")) {
    t.parentElement.querySelector("use").setAttribute("href", ICONES + "#i-" + t.value);
  }
  if (t.name === "nome" && t.closest("[data-rasc]")) {
    const p = limpa(t.value),
      u = $(".sug", t.closest("form"));
    const o = p
      ? Object.entries(AUT)
          .filter(([k, a]) => limpa(a.n + (a.v || "")).includes(p))
          .slice(0, 5)
      : [];
    u.innerHTML =
      o
        .map(
          ([k, a]) =>
            `<li><button type="button" data-sug-aut="${esc(a.n)}" data-k="${k}">${I(TIPO_AUT[a.t][1])}<span>${esc(a.n)}</span><small>${T(TIPO_AUT[a.t][0])}</small></button></li>`,
        )
        .join("") +
      (p && !o.some(([k, a]) => limpa(a.n) === p)
        ? `<li class="nova"><button type="button" data-sug-aut="${esc(t.value)}">${I("plus")}<span>${T("Criar “")}${esc(t.value)}”</span></button></li>`
        : "");
    fios();
  }
});
raiz.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.sel) {
    t.checked ? S.sel.add(t.dataset.sel) : S.sel.delete(t.dataset.sel);
    t.closest(".linha").classList.toggle("marcada", t.checked);
    selecao();
  }
  if (t.dataset.col) {
    S.cols[t.dataset.col] = t.checked;
    muda(() => {});
  }
  if (t.id === "ordem") {
    S.ordem = t.value;
    muda(() => {});
  }
  if (t.id === "so-minha") {
    S.so = t.checked;
    muda(() => {});
  }
});
raiz.addEventListener(
  "submit",
  (e) => {
    const t = e.target;
    if (!t.matches("form.ed,[data-rasc],#fonte-form")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (t.matches("form.ed")) {
      if (grava(t)) {
        const id = t.dataset.ed;
        delete t.dataset.mudou;
        muda(
          () => {
            S.edita = null;
            S.foco = null;
          },
          { rola: mostraCard(id) },
        );
        $x(id)?.focus({ preventScroll: true });
        feito("Alterações salvas.");
      }
    } else if (t.matches("[data-rasc]")) cria(t);
    else if (t.id === "fonte-form") buscaFontes($("#fonte-q").value.trim());
  },
  true,
);
$("#pop").addEventListener("close", (e) => {
  const d = e.target,
    v = d.returnValue;
  d.returnValue = "";
  if (v && d._fim) d._fim(v);
  d._fim = null;
});
let mx = -1,
  my = -1;
raiz.addEventListener(
  "click",
  (e) => {
    mx = e.clientX;
    my = e.clientY;
  },
  true,
);
document.addEventListener("pointermove", (e) => {
  if (S.escolha || arrasta || Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) < 4) return;
  mx = my = -1;
  const c = e.target.closest?.(".card[data-id],.card[data-resumo]"),
    k = e.target.closest?.(".corda");
  if (k) {
    $$(".corda", k.closest("svg")).forEach((o) => o.classList.toggle("on", o === k));
    k.closest(".lona").classList.add("acesa");
    aceso = null;
    return;
  }
  const id = c?.dataset.id || c?.dataset.resumo || null;
  if (id !== aceso || (!id && $(".lona.acesa"))) acende(id);
});
raiz.addEventListener("focusin", (e) => {
  const c = e.target.closest?.(".card[data-id]");
  if (c && e.target === c && c.matches(":focus-visible")) acende(c.dataset.id);
});
raiz.addEventListener(
  "keydown",
  (e) => {
    const t = e.target,
      esq = escrevendo(e);
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      const f = t.closest("form.ed,form[data-rasc]") || $("form.ed");
      if (f) {
        e.preventDefault();
        f.requestSubmit();
      }
      return;
    }
    if (e.key === "Escape") {
      if ($("dialog[open]") || $("details.menu[open]")) return;
      e.preventDefault();
      escapa();
      return;
    }
    if ($("dialog[open]") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (esq) return;
    if (e.key === "/" && $("form.ed.longo")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      $("[data-acha]").focus();
      return;
    }
    const c = t.closest(".card[data-id],.card[data-resumo]");
    if (c && t === c) {
      const id = c.dataset.id || c.dataset.resumo,
        cols = [".col-aut .card", ".col-hub .card", ".col-obra .card", ".col-inst .card", ".pilha .card"];
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (S.escolha) {
          c.matches(".alvo") && liga(S.escolha, id, innerWidth / 2, innerHeight / 3);
          return;
        }
        S.foco === id ? recolhe() : id[0] !== "d" && foca(id);
        return;
      }
      if (e.key === "F2") {
        e.preventDefault();
        id[0] !== "d" && edita(id);
        return;
      }
      if (e.key.toLowerCase() === "c") {
        relacoes(id);
        return;
      }
      if (e.key.toLowerCase() === "l" && $(".puxador", c)) {
        comecaEscolha(id);
        $(".alvo")?.focus();
        return;
      }
      const lona = c.closest(".lona");
      if (/^Arrow(Up|Down)$/.test(e.key)) {
        e.preventDefault();
        anda(
          S.escolha
            ? $$(".alvo", lona)
            : $$(
                cols.find((s) => c.matches(s)),
                lona,
              ),
          e.key === "ArrowDown" ? 1 : -1,
        );
        return;
      }
      if (/^Arrow(Left|Right)$/.test(e.key)) {
        e.preventDefault();
        let i = cols.findIndex((s) => c.matches(s));
        const d = e.key === "ArrowRight" ? 1 : -1;
        for (i += d; cols[i]; i += d) {
          const o = $(cols[i], lona);
          if (o) {
            o.focus();
            break;
          }
        }
        return;
      }
    }
    if (S.tela === "lista" && !S.aberto) {
      if (/^Arrow(Up|Down)$/.test(e.key) && t.matches(".abre")) {
        e.preventDefault();
        anda($$(".abre"), e.key === "ArrowDown" ? 1 : -1);
        return;
      }
    }
    if (e.key.toLowerCase() === "n" && S.tela === "lista") {
      e.preventDefault();
      S.aberto ? ato("nova-inst", S.foco || familia(S.aberto).obras[0].id) : abreNovo();
    }
  },
  true,
);
raiz.addEventListener(
  "toggle",
  (e) => {
    const m = e.target;
    if (m.open && m.matches?.("details.menu")) {
      $$("details.menu[open]").forEach((o) => o !== m && !o.contains(m) && (o.open = false));
      const d = $(".dropdown", m);
      if (d) {
        d.style.maxHeight = "";
        const r = d.getBoundingClientRect();
        d.classList.toggle("sobe", r.bottom > innerHeight - 8 && r.top - r.height > 80);
      }
    }
  },
  true,
);
$("#sel-limpa").addEventListener("click", () => {
  S.sel.clear();
  desenha();
});
$("#salva-novo").addEventListener("click", () => salvaNovo());
new ResizeObserver(() => {
  colunas();
  fios();
}).observe($("#palco"));
document.fonts?.ready.then(fios);

/* the first record is already open, as the page describes it */
$("#mais-linhas").addEventListener("click", () => {
  const n = S.limite;
  S.limite = FAMS.length;
  desenha();
  $$(".familia .abre")[n]?.focus({ preventScroll: true });
});
S.aberto = "f2";
desenha();
