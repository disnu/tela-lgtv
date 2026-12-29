// Tudo o que muda de casa para casa fica aqui.
window.CONFIG = {
  // Cidade da previsao do tempo (latitude e longitude, so ate a cidade). null = sem clima.
  // Exemplo: { lat: -23.55, lon: -46.63 }
  cidade: null,
  // Nome de cada entrada HDMI na tela inicial.
  hdmi: { 1: 'HDMI 1', 2: 'HDMI 2', 3: 'HDMI 3' },
  // Apps da primeira abertura, na ordem. Os que a TV nao tem sao ignorados. Depois, vale o que for mudado pelo controle.
  apps: ['netflix', 'youtube.leanback.v4', 'amazon', 'com.disney.disneyplus-prod', 'globoplaywebos', 'space.nuvio.webos', 'spotify-beehive'],
  // Logos proprios (opcional): { 'id.do.app': 'arquivo.svg' }, com o arquivo em app/icons. Sem isso, usa o icone que ja esta na TV.
  logos: {}
};
