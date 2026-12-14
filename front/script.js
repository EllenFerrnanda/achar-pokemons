  const URL_API = document.querySelector('meta[name="api-url"]').content;
  const ITENS_POR_PAGINA = 24;
  const ESPERA_DIGITACAO_MS = 350;

  const TIPOS = new Map([
    ['normal', { rotulo: 'Normal', cor: '#9a9a80' }],
    ['fogo', { rotulo: 'Fogo', cor: '#e8702a' }],
    ['agua', { rotulo: 'Água', cor: '#3f83e0' }],
    ['planta', { rotulo: 'Planta', cor: '#4fa83d' }],
    ['eletrico', { rotulo: 'Elétrico', cor: '#e5b90b' }],
    ['gelo', { rotulo: 'Gelo', cor: '#62c3cc' }],
    ['lutador', { rotulo: 'Lutador', cor: '#b8382f' }],
    ['venenoso', { rotulo: 'Venenoso', cor: '#95409a' }],
    ['terrestre', { rotulo: 'Terrestre', cor: '#c49a45' }],
    ['voador', { rotulo: 'Voador', cor: '#8d8fe0' }],
    ['psiquico', { rotulo: 'Psíquico', cor: '#ea4f7f' }],
    ['inseto', { rotulo: 'Inseto', cor: '#97a81f' }],
    ['pedra', { rotulo: 'Pedra', cor: '#a38a36' }],
    ['fantasma', { rotulo: 'Fantasma', cor: '#67508f' }],
    ['dragao', { rotulo: 'Dragão', cor: '#5a35e0' }],
    ['sombrio', { rotulo: 'Sombrio', cor: '#655244' }],
    ['aco', { rotulo: 'Aço', cor: '#8f93ad' }],
    ['fada', { rotulo: 'Fada', cor: '#dd86a6' }],
  ]);

  const ESTAGIOS = new Map([
    ['basico', { rotulo: 'Básico' }],
    ['estagio-1', { rotulo: 'Estágio 1' }],
    ['estagio-2', { rotulo: 'Estágio 2' }],
  ]);

  const USO_POR_LIDER = new Map([
    ['', { rotulo: 'Todos' }],
    ['true', { rotulo: 'Sim' }],
    ['false', { rotulo: 'Não' }],
  ]);

  const formatoAltura = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
  const formatoInteiro = new Intl.NumberFormat('pt-BR');

  const porId = (id) => document.getElementById(id);

  const formulario = porId('formulario');
  const campoNome = porId('nome');
  const filtros = porId('filtros');
  const botaoFiltros = porId('alternar-filtros');
  const campoAlturaMin = porId('altura-min');
  const campoAlturaMax = porId('altura-max');
  const erroAltura = porId('erro-altura');
  const contagem = porId('contagem');
  const resultados = porId('resultados');
  const estadoVazio = porId('estado-vazio');
  const estadoErro = porId('estado-erro');
  const paginacao = porId('paginacao');
  const botaoAnterior = porId('pagina-anterior');
  const botaoProxima = porId('proxima-pagina');
  const rotuloPagina = porId('pagina-atual');

  let filtrosAplicados = [];
  let paginaAtual = 1;
  let esperaDigitacao = null;
  let requisicaoAtual = null;

  function criarElemento(tag, { classe, texto } = {}, filhos = []) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    elemento.append(...filhos);
    return elemento;
  }

  function criarMarcaTipo(cor) {
    const marca = criarElemento('span', { classe: 'marca-tipo' });
    if (cor) marca.style.setProperty('--cor-tipo', cor);
    return marca;
  }

  function criarOpcao({ nome, formato, valor, rotulo, cor, marcada }) {
    const controle = criarElemento('input');
    controle.type = formato;
    controle.name = nome;
    controle.value = valor;
    controle.defaultChecked = marcada;
    const marcas = cor ? [criarMarcaTipo(cor)] : [];
    return criarElemento('label', { classe: 'opcao' }, [controle, ...marcas, rotulo]);
  }

  function preencherOpcoes(conteiner, opcoes, { nome, formato, valorInicial }) {
    const elementos = [...opcoes].map(([valor, { rotulo, cor }]) =>
      criarOpcao({ nome, formato, valor, rotulo, cor, marcada: valor === valorInicial }));
    conteiner.replaceChildren(...elementos);
  }

  function preencherFiltros() {
    preencherOpcoes(porId('opcoes-tipo'), TIPOS, { nome: 'tipo', formato: 'checkbox' });
    preencherOpcoes(porId('opcoes-estagio'), ESTAGIOS, { nome: 'estagio', formato: 'checkbox' });
    preencherOpcoes(porId('opcoes-lider'), USO_POR_LIDER, {
      nome: 'usadoPorLider', formato: 'radio', valorInicial: '',
    });
  }

  function obterErroAltura() {
    if (!campoAlturaMin.checkValidity() || !campoAlturaMax.checkValidity()) {
      return 'Informe um tamanho válido';
    }
    const intervaloCompleto = campoAlturaMin.value !== '' && campoAlturaMax.value !== '';
    if (intervaloCompleto && campoAlturaMin.valueAsNumber > campoAlturaMax.valueAsNumber) {
      return 'O mínimo não pode ser maior que o máximo';
    }
    return '';
  }

  function exibirErroAltura(mensagem) {
    erroAltura.textContent = mensagem;
    erroAltura.hidden = !mensagem;
    [campoAlturaMin, campoAlturaMax].forEach((campo) =>
      campo.setAttribute('aria-invalid', String(Boolean(mensagem))));
  }

  function validarFiltros() {
    const mensagem = obterErroAltura();
    exibirErroAltura(mensagem);
    return !mensagem;
  }

  function obterFiltrosPreenchidos() {
    return [...new FormData(formulario)]
      .map(([nome, valor]) => [nome, valor.trim()])
      .filter(([, valor]) => valor !== '');
  }

  function montarUrl(pagina) {
    const url = new URL(URL_API, document.baseURI);
    filtrosAplicados.forEach(([nome, valor]) => url.searchParams.append(nome, valor));
    url.searchParams.set('pagina', pagina);
    url.searchParams.set('porPagina', ITENS_POR_PAGINA);
    return url;
  }

  async function buscarPokemons(pagina, sinal) {
    const resposta = await fetch(montarUrl(pagina), {
      headers: { Accept: 'application/json' },
      signal: sinal,
    });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    return resposta.json();
  }

  function criarInicial(nome) {
    const inicial = criarElemento('span', { classe: 'inicial', texto: nome.charAt(0) });
    inicial.setAttribute('aria-hidden', 'true');
    return inicial;
  }

  function criarImagem({ nome, imagem }) {
    if (!imagem) return criarInicial(nome);
    const elemento = criarElemento('img');
    elemento.alt = '';
    elemento.loading = 'lazy';
    elemento.addEventListener('error', () => elemento.replaceWith(criarInicial(nome)), { once: true });
    elemento.src = imagem;
    return elemento;
  }

  function criarIlustracao(pokemon) {
    const ilustracao = criarElemento('div', { classe: 'ilustracao' }, [criarImagem(pokemon)]);
    const tipoPrincipal = TIPOS.get(pokemon.tipos[0]);
    if (tipoPrincipal) ilustracao.style.setProperty('--cor-tipo', tipoPrincipal.cor);
    return ilustracao;
  }

  function criarIdentificacao({ numero, nome }) {
    const numeroFormatado = `#${String(numero).padStart(4, '0')}`;
    return criarElemento('div', { classe: 'identificacao' }, [
      criarElemento('h2', { texto: nome }),
      criarElemento('span', { classe: 'numero', texto: numeroFormatado }),
    ]);
  }

  function criarTipo(valor) {
    const tipo = TIPOS.get(valor);
    return criarElemento('span', { classe: 'tipo' }, [
      criarMarcaTipo(tipo?.cor),
      tipo?.rotulo ?? valor,
    ]);
  }

  function criarTipos(tipos) {
    return criarElemento('div', { classe: 'tipos' }, tipos.map(criarTipo));
  }

  function criarAtributos({ altura, estagio, usadoPorLider }) {
    const atributos = [
      ['Tamanho', `${formatoAltura.format(altura)} m`],
      ['Evolução', ESTAGIOS.get(estagio)?.rotulo ?? estagio],
      ['Líder de ginásio', usadoPorLider ? 'Sim' : 'Não'],
    ];
    return criarElemento('dl', { classe: 'atributos' }, atributos.flatMap(([rotulo, valor]) => [
      criarElemento('dt', { texto: rotulo }),
      criarElemento('dd', { texto: valor }),
    ]));
  }

  function criarCartao(pokemon) {
    const dados = criarElemento('div', { classe: 'dados' }, [
      criarIdentificacao(pokemon),
      criarTipos(pokemon.tipos),
      criarAtributos(pokemon),
    ]);
    return criarElemento('li', { classe: 'cartao' }, [criarIlustracao(pokemon), dados]);
  }

  function criarEsqueletos() {
    return Array.from({ length: 8 }, () => {
      const esqueleto = criarElemento('li', { classe: 'cartao esqueleto' });
      esqueleto.setAttribute('aria-hidden', 'true');
      return esqueleto;
    });
  }

  function exibirCarregamento() {
    estadoErro.hidden = true;
    estadoVazio.hidden = true;
    contagem.textContent = 'Carregando…';
    resultados.setAttribute('aria-busy', 'true');
    botaoAnterior.disabled = true;
    botaoProxima.disabled = true;
    if (!resultados.hasChildNodes()) resultados.replaceChildren(...criarEsqueletos());
  }

  function descreverTotal(total) {
    return `${formatoInteiro.format(total)} ${total === 1 ? 'resultado' : 'resultados'}`;
  }

  function exibirPaginacao(totalPaginas) {
    paginacao.hidden = totalPaginas <= 1;
    rotuloPagina.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
    botaoAnterior.disabled = paginaAtual <= 1;
    botaoProxima.disabled = paginaAtual >= totalPaginas;
  }

  function exibirResultados({ itens, total, totalPaginas }) {
    resultados.replaceChildren(...itens.map(criarCartao));
    contagem.textContent = itens.length ? descreverTotal(total) : '';
    estadoVazio.hidden = itens.length > 0;
    exibirPaginacao(totalPaginas);
  }

  function exibirErro() {
    resultados.replaceChildren();
    contagem.textContent = '';
    paginacao.hidden = true;
    estadoErro.hidden = false;
  }

  async function carregarPagina(pagina) {
    requisicaoAtual?.abort();
    const requisicao = new AbortController();
    requisicaoAtual = requisicao;
    paginaAtual = pagina;
    exibirCarregamento();
    try {
      const resposta = await buscarPokemons(pagina, requisicao.signal);
      if (!requisicao.signal.aborted) exibirResultados(resposta);
    } catch (erro) {
      if (requisicao.signal.aborted) return;
      console.error(erro);
      exibirErro();
    } finally {
      if (requisicaoAtual === requisicao) resultados.setAttribute('aria-busy', 'false');
    }
  }

  function pesquisar() {
    clearTimeout(esperaDigitacao);
    if (!validarFiltros()) return;
    filtrosAplicados = obterFiltrosPreenchidos();
    carregarPagina(1);
  }

  function agendarPesquisa() {
    clearTimeout(esperaDigitacao);
    esperaDigitacao = setTimeout(pesquisar, ESPERA_DIGITACAO_MS);
  }

  function navegarPara(pagina) {
    carregarPagina(pagina);
    window.scrollTo({ top: 0 });
  }

  function alternarFiltros() {
    const aberto = filtros.classList.toggle('aberto');
    botaoFiltros.setAttribute('aria-expanded', String(aberto));
  }

  function limparFiltros(evento) {
    evento.preventDefault();
    const nome = campoNome.value;
    formulario.reset();
    campoNome.value = nome;
    pesquisar();
  }

  function enviarFormulario(evento) {
    evento.preventDefault();
    pesquisar();
  }

  function registrarEventos() {
    formulario.addEventListener('submit', enviarFormulario);
    formulario.addEventListener('input', agendarPesquisa);
    formulario.querySelector('[type="reset"]').addEventListener('click', limparFiltros);
    botaoFiltros.addEventListener('click', alternarFiltros);
    porId('tentar-novamente').addEventListener('click', () => carregarPagina(paginaAtual));
    botaoAnterior.addEventListener('click', () => navegarPara(paginaAtual - 1));
    botaoProxima.addEventListener('click', () => navegarPara(paginaAtual + 1));
  }

  preencherFiltros();
  registrarEventos();
  pesquisar();