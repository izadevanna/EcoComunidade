const CHAVE_STORAGE = 'ecocomunidade_bacanga_pontos';

const pontosIniciais = [
    {
        id: 1,
        nome: 'Barragem do Bacanga',
        descricao: 'Acúmulo de resíduos plásticos nas margens próximas à comporta.',
        status: 'critico',
        lat: -2.5535,
        lng: -44.2890
    },
    {
        id: 2,
        nome: 'Encontro com o Oceano',
        descricao: 'Presença moderada de lixo trazido pela maré; requer monitoramento.',
        status: 'atencao',
        lat: -2.5210,
        lng: -44.3160
    },
    {
        id: 3,
        nome: 'Ponta do São Francisco',
        descricao: 'Trecho recuperado após mutirão comunitário de limpeza.',
        status: 'limpo',
        lat: -2.5120,
        lng: -44.3040
    }
];

function carregarPontos() {
    const salvos = localStorage.getItem(CHAVE_STORAGE);
    if (salvos) {
        try {
            return JSON.parse(salvos);
        } catch (e) {
            return [...pontosIniciais];
        }
    }
    return [...pontosIniciais];
}

function salvarPontos(lista) {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
}

let pontos = carregarPontos();
let filtroAtual = 'todos';

// Inicializa o mapa focado no Rio Bacanga (São Luís - MA)
const mapa = L.map('mapa').setView([-2.535, -44.302], 13);

// Imagem de satélite (Esri World Imagery)
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19
}).addTo(mapa);

const camadaMarcadores = L.layerGroup().addTo(mapa);

function corDoStatus(status) {
    if (status === 'critico') return '#dc2626';
    if (status === 'atencao') return '#d97706';
    return '#16a34a';
}

function textoDoStatus(status) {
    if (status === 'critico') return 'Crítico';
    if (status === 'atencao') return 'Atenção';
    return 'Limpo';
}

function atualizarInterface() {
    // Atualiza contadores se existirem no HTML
    const elTotal = document.getElementById('count-todos') || document.getElementById('total-pontos');
    const elCritico = document.getElementById('count-critico') || document.getElementById('total-criticos');
    const elAtencao = document.getElementById('count-atencao') || document.getElementById('total-atencao');
    const elLimpo = document.getElementById('count-limpo') || document.getElementById('total-limpos');

    if (elTotal) elTotal.textContent = pontos.length;
    if (elCritico) elCritico.textContent = pontos.filter(p => p.status === 'critico').length;
    if (elAtencao) elAtencao.textContent = pontos.filter(p => p.status === 'atencao').length;
    if (elLimpo) elLimpo.textContent = pontos.filter(p => p.status === 'limpo').length;

    // Limpa e redesenha os marcadores
    camadaMarcadores.clearLayers();
    const filtrados = filtroAtual === 'todos'
        ? pontos
        : pontos.filter(p => p.status === filtroAtual);

    filtrados.forEach(ponto => {
        const marcador = L.circleMarker([ponto.lat, ponto.lng], {
            radius: 10,
            fillColor: corDoStatus(ponto.status),
            color: '#ffffff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9
        });

        marcador.bindPopup(`
            <strong>${ponto.nome}</strong><br>
            <span>Status: ${textoDoStatus(ponto.status)}</span><br>
            <small>${ponto.descricao}</small>
        `);

        camadaMarcadores.addLayer(marcador);
    });
}

// Modais
const modalRegistro = document.getElementById('modal-registro');
const modalSobre = document.getElementById('modal-sobre');
const btnRegistrar = document.getElementById('btn-registrar');
const btnSobre = document.getElementById('btn-sobre');
const btnFecharSobre = document.getElementById('btn-fechar-sobre');
const btnCancelarRegistro = document.getElementById('btn-cancelar-registro');

if (btnSobre && modalSobre) {
    btnSobre.addEventListener('click', () => modalSobre.classList.remove('oculto'));
}
if (btnFecharSobre && modalSobre) {
    btnFecharSobre.addEventListener('click', () => modalSobre.classList.add('oculto'));
}
if (btnRegistrar && modalRegistro) {
    btnRegistrar.addEventListener('click', () => modalRegistro.classList.remove('oculto'));
}
if (btnCancelarRegistro && modalRegistro) {
    btnCancelarRegistro.addEventListener('click', () => modalRegistro.classList.add('oculto'));
}

// Renderiza na abertura
atualizarInterface();