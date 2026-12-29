# Tela inicial minimalista para LG TV

Uma tela inicial própria para TVs LG com webOS e **root**, no lugar da tela da LG. Relógio grande, seus apps, clima e entradas HDMI. Sem anúncios nem recomendações.

![Tela inicial](img/tela.png)

## O que ela faz

- Mostra os apps em uma linha, com o último app aberto separado à esquerda.
- Segure OK em um app para mover. Setas mudam a ordem, para baixo tira da tela.
- "Adicionar apps" coloca de volta qualquer app instalado.
- O fundo muda com o clima da sua cidade (opcional).
- O botão Início abre esta tela, e a TV já liga nela.
- A tela da LG não fica carregada, o que libera uns 50 MB de memória. Ela continua instalada, como reserva.
- Bloqueia servidores de anúncio da LG e para serviços de coleta de dados.
- Instala o [YouTube sem anúncios](https://github.com/RF1705/youtube-webos-cobalt-adfree), no lugar do oficial, e o [Nuvio](https://github.com/NuvioMedia/NuvioTVSmart). São projetos de terceiros, baixados direto da página deles. No YouTube, é preciso entrar na conta de novo.

## Como usar com o Claude

1. Faça o root na TV e ligue o SSH: siga o **[passo a passo do root](ROOT.md)**. Nem todo modelo aceita, e **não atualize a TV antes**.
2. Abra o Claude Code no computador, na mesma rede da TV, e peça:

   > Clone este repositório e instale na minha TV LG. O IP dela é (o IP da sua TV).

O Claude lê o [CLAUDE.md](CLAUDE.md), que tem o passo a passo e os cuidados.

## Sem o Claude

Depois do [root](ROOT.md), edite o `app/config.js` (cidade, nomes das entradas, apps). Na pasta do projeto, use o **Prompt de Comando** do Windows (não o PowerShell, que estraga o arquivo no caminho):

```bat
tar cf - app tv | ssh -i "%USERPROFILE%\.ssh\lgtv" root@IP_DA_TV "rm -rf /tmp/tela && mkdir -p /tmp/tela && cd /tmp/tela && tar xf - && sh tv/instalar.sh"
```

No Mac ou Linux, é o mesmo comando com `~/.ssh/lgtv` como chave. Leva alguns minutos. Para deixar algo de fora, ponha depois de `instalar.sh`: `--sem-debloat`, `--sem-youtube` ou `--sem-nuvio`.

Para voltar à tela da LG: rode `tv/desfazer.sh` do mesmo jeito e reinicie a TV. Ele não mexe no YouTube nem no Nuvio: para voltar ao YouTube oficial, remova o app na TV e instale pela loja da LG.

## Botão "TV no HDMI" para o Windows

`windhawk/tv-hdmi.wh.cpp` é um mod do [Windhawk](https://windhawk.net). Ele põe um botão ao lado do relógio do Windows: ligado, a imagem do PC vai só para a TV pelo HDMI. Desligado, volta aos monitores. O atalho é Ctrl+Alt+F12. No Windhawk, crie um mod novo, cole o código e compile.

## Avisos

- Testado em **um** modelo: 55NANO77SRA, webOS 10.3.2. Em outros, algo pode mudar.
- O `instalar.sh`, o `apps.sh` e o `desfazer.sh` juntam os passos feitos à mão nessa TV. Os scripts inteiros ainda não foram rodados em outra TV.
- Root e mudanças no sistema são por sua conta e risco.
- Projeto pessoal, sem ligação com a LG. Os logos e nomes dos apps são dos donos deles e não estão neste repositório: a tela usa os ícones que já estão na TV.
