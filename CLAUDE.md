# Guia para o Claude: instalar em uma LG TV com root

Fale com a pessoa na língua dela, em termos simples. Ela pode não ser técnica.

## Se a TV ainda não tem root

Guie a pessoa pelo [ROOT.md](ROOT.md), um passo por vez. Antes, confira em cani.rootmy.tv e na página da ferramenta se algo mudou: isso envelhece rápido. Regras:

- A primeira coisa é avisar para **não atualizar a TV**.
- Baixe ou rode a ferramenta de root só depois de dizer qual é, de onde vem e receber um sim. Use só os repositórios oficiais do ROOT.md.
- O pareamento na tela da TV e a senha inicial do SSH são com a pessoa.
- Se a versão dela já foi corrigida, diga isso e pare. Não procure ferramentas de fonte desconhecida.

## Antes de mexer

1. Pergunte o IP da TV. Nunca peça senha no chat: use chave SSH. Se não houver, siga o passo 5 do ROOT.md; quem digita a senha é a pessoa.
2. Confirme root e versão: `id`, `cat /etc/starfish-release`, e se existe `/var/lib/webosbrew`.
3. Pergunte a cidade para o clima (só até a cidade; vai para open-meteo.com), o nome de cada HDMI e se quer o debloat. Preencha `app/config.js`.
4. Veja o que a TV tem hoje e guarde, para poder desfazer:
   `luna-send -n 1 luna://com.webos.service.systemprofile/getProfiles '{"names":["defaultApps"]}' </dev/null`

## Instalar

```sh
tar cf - app tv | ssh -i ~/.ssh/lgtv root@IP 'rm -rf /tmp/tela && mkdir -p /tmp/tela && cd /tmp/tela && tar xf - && sh tv/instalar.sh'
```

Com `--com-debloat` no fim, inclui o bloqueio de anúncios. Rode em Bash ou no Prompt de Comando: o PowerShell 5 estraga o arquivo no `|`. Rodar de novo atualiza sem perder a ordem dos apps. **Não reinstale o ipk para atualizar**: isso apaga o `localStorage`, onde fica a ordem.

Confira: `getForegroundAppInfo` deve dizer `br.casa.inicio`. Depois peça para a pessoa apertar Início e desligar e ligar a TV pelo controle. Se ela estiver assistindo algo, espere: não mande teclas nem troque de app.

## Como funciona

| Peça | Onde fica na TV | Para quê |
|---|---|---|
| App web | `/media/developer/apps/usr/palm/applications/br.casa.inicio` | A tela |
| `setDefaultApp`, categoria `home` | ajuste do sistema | Botão Início. Exige `appCategory: ["home"]` no `appinfo.json` |
| `inicio_profile.json` | `/var/webos-profile/override/` | A TV liga direto na nossa tela |
| `inicio-volta` | `/var/lib/webosbrew/init.d/` | Vigia: volta para a nossa tela se a da LG aparecer, deixa a nossa e as Configurações prontas, desliga o pré-carregamento da tela da LG e do LG Channels |
| `lgtv-debloat` | `/var/lib/webosbrew/init.d/` | Opcional: anúncios e coleta de dados |

## O que já aprendemos (webOS 10.3.2)

- **Ligar direto:** o `bootd` escolhe o primeiro app pelo perfil `defaultApps.categories.home` do `com.webos.service.systemprofile`. O arquivo em `override` troca a lista `categories` inteira, então mantenha as outras chaves (ex.: `aod`). `luna://com.webos.service.systemprofile/debug/rescan '{}'` aplica na hora. O log é `/var/log/bootd.log`.
- **Depois de um `reboot`**, a TV abriu na última entrada HDMI, não na tela inicial. Isso é da LG. Ligar pelo controle vai direto.
- **Tela da LG:** ignora `closeByAppId`. O vigia encerra só o processo dela (`flutter-client -i com.webos.app.home`). Não apague os arquivos: o sistema é só de leitura e ela é a reserva.
- **Não funcionou:** pôr o app em `com.webos.applicationManager.keepAliveApps` para sobreviver ao desligar. A TV aceita, mas abre o app com `keepAlive: false`, mesmo após reiniciar. Não repita.
- Os scripts do `init.d` só rodam cerca de 1 minuto após uma partida do zero.
- `luna-send` sem `</dev/null` trava em SSH ou script. Use também `timeout`.
- O `ps` do BusyBox engana: leia `/proc/*/cmdline`.
- A TV tem pouca memória (1,2 GB). Evite buscas pesadas em `/usr` e apps escondidos demais.
- Os domínios do debloat incluem os do Brasil (`br.`). Em outro país, ajuste. O bloqueio pode afetar a loja ou os LG Channels: se algo parar, apague o `lgtv-debloat` e reinicie.
- Para ver a tela: `luna://com.webos.service.capture/executeOneShot '{"path":"/tmp/x.jpg","method":"DISPLAY","format":"JPEG","width":960,"height":540}'`. Pode mostrar conteúdo particular: apague depois.

## Desfazer

`sh tv/desfazer.sh` na TV e reiniciar.

## Extras, só se a pessoa pedir

- Nuvio: [NuvioMedia/NuvioTVSmart](https://github.com/NuvioMedia/NuvioTVSmart). Confira o hash antes de instalar.
- YouTube sem anúncios: [RF1705/youtube-webos-cobalt-adfree](https://github.com/RF1705/youtube-webos-cobalt-adfree), projeto de terceiros. Ele substitui o app oficial: avise e confira o hash.
- Logos próprios: ponha o arquivo em `app/icons` e o nome em `logos` no `config.js`.
- Windows: `windhawk/tv-hdmi.wh.cpp`. O começo do nome da TV é um ajuste do mod (`LG TV`).
- Fundos: `ferramentas/fundos.ps1` recria as imagens, menos a `fundo-noite.jpg`.
