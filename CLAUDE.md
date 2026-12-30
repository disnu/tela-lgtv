# Guia para o Claude: instalar em uma LG TV com root

Fale com a pessoa na língua dela, em termos simples. Ela pode não ser técnica.

## Comece perguntando

Além do que este guia pede mais abaixo, pergunte logo no começo se a pessoa liga um **PC com Windows** na TV pelo HDMI. Se sim, ofereça os projetos irmãos, explicando cada um em uma linha:

- **[tv-no-hdmi](https://github.com/disnu/tv-no-hdmi)**: botão no Windows que joga a imagem do PC para a TV e traz de volta. Não precisa de root.
- **[controle-tv-lg](https://github.com/disnu/controle-tv-lg)**: o controle da TV vira mouse e microfone do PC. Usa o mesmo root desta tela. Funciona melhor junto com o de cima.

Se não liga um PC, não ofereça.

Se quiser mais de um, instale nesta ordem, terminando e testando cada um antes do próximo:

1. root na TV ([ROOT.md](https://github.com/disnu/tela-lgtv/blob/main/ROOT.md)), se for usar a tela ou o controle;
2. [tela-lgtv](https://github.com/disnu/tela-lgtv);
3. [tv-no-hdmi](https://github.com/disnu/tv-no-hdmi);
4. [controle-tv-lg](https://github.com/disnu/controle-tv-lg).

Clone cada projeto na própria pasta e siga o CLAUDE.md dele. Reaproveite o que a pessoa já respondeu (IP da TV, chave SSH, número do HDMI, nome da TV). Um "não" para um projeto encerra o assunto: não ofereça de novo.

## Se a TV ainda não tem root

Guie a pessoa pelo [ROOT.md](ROOT.md), um passo por vez. Antes, confira em cani.rootmy.tv e na página da ferramenta se algo mudou: isso envelhece rápido. Regras:

- A primeira coisa é avisar para **não atualizar a TV**.
- Baixe ou rode a ferramenta de root só depois de dizer qual é, de onde vem e receber um sim. Use só os repositórios oficiais do ROOT.md.
- O pareamento na tela da TV e a senha inicial do SSH são com a pessoa.
- Se a versão dela já foi corrigida, diga isso e pare. Não procure ferramentas de fonte desconhecida.

## Antes de mexer

1. Pergunte o IP da TV. Nunca peça senha no chat: use chave SSH. Se não houver, siga o passo 5 do ROOT.md; quem digita a senha é a pessoa.
2. Confirme root e versão: `id`, `cat /etc/starfish-release`, e se existe `/var/lib/webosbrew`.
3. Pergunte a cidade para o clima (só até a cidade; vai para open-meteo.com) e o nome de cada HDMI. Preencha `app/config.js`.
4. Diga, em uma mensagem só, o que vai ser instalado, e peça um "sim" para tudo:
   - a tela inicial, no lugar da tela da LG;
   - o bloqueio de anúncios e de coleta de dados da LG;
   - o YouTube sem anúncios, que **substitui o oficial** (é preciso entrar na conta de novo);
   - o Nuvio.

   O normal é querer tudo. Se a pessoa não quiser algum, use `--sem-debloat`, `--sem-youtube` ou `--sem-nuvio`. YouTube e Nuvio são de terceiros: diga isso também.
5. Veja o que a TV tem hoje e guarde, para poder desfazer:
   `luna-send -n 1 luna://com.webos.service.systemprofile/getProfiles '{"names":["defaultApps"]}' </dev/null`

## Instalar

```sh
tar cf - app tv | ssh -i ~/.ssh/lgtv root@IP 'rm -rf /tmp/tela && mkdir -p /tmp/tela && cd /tmp/tela && tar xf - && sh tv/instalar.sh'
```

Já inclui o bloqueio de anúncios, o YouTube e o Nuvio. Leva alguns minutos: dê ao comando pelo menos 10 minutos de limite. Rode em Bash ou no Prompt de Comando: o PowerShell 5 estraga o arquivo no `|`. Rodar de novo atualiza sem perder a ordem dos apps. **Não reinstale o ipk para atualizar**: isso apaga o `localStorage`, onde fica a ordem.

Confira: `getForegroundAppInfo` deve dizer `br.casa.inicio`. Depois peça para a pessoa apertar Início e desligar e ligar a TV pelo controle. Se ela estiver assistindo algo, espere: não mande teclas nem troque de app.

## Como funciona

| Peça | Onde fica na TV | Para quê |
|---|---|---|
| App web | `/media/developer/apps/usr/palm/applications/br.casa.inicio` | A tela |
| `setDefaultApp`, categoria `home` | ajuste do sistema | Botão Início. Exige `appCategory: ["home"]` no `appinfo.json` |
| `inicio_profile.json` | `/var/webos-profile/override/` | A TV liga direto na nossa tela |
| `inicio-volta` | `/var/lib/webosbrew/init.d/` | Vigia: volta para a nossa tela se a da LG aparecer, deixa a nossa e as Configurações prontas, desliga o pré-carregamento da tela da LG e do LG Channels |
| `lgtv-debloat` | `/var/lib/webosbrew/init.d/` | Anúncios e coleta de dados |
| `tv/apps.sh` | roda uma vez | YouTube sem anúncios e Nuvio: última versão da página oficial, com o hash conferido |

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

`sh tv/desfazer.sh` na TV e reiniciar. O YouTube e o Nuvio ficam: remova pela TV, se a pessoa quiser, e instale o YouTube oficial pela loja da LG.

## Se um app extra falhar

A tela funciona do mesmo jeito. Leia a mensagem do passo 6 e tente só ele: `sh tv/apps.sh youtube` ou `sh tv/apps.sh nuvio`. Se a TV ficar sem YouTube, instale o oficial pela loja da LG. Em algumas TVs com webOS 4, o YouTube de fábrica precisa do procedimento da página do projeto: não apague a imagem de fábrica.

## Extras, só se a pessoa pedir

- Logos próprios: ponha o arquivo em `app/icons` e o nome em `logos` no `config.js`.
- Fundos: `ferramentas/fundos.ps1` recria as imagens, menos a `fundo-noite.jpg`.
