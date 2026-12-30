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

O Claude lê o [CLAUDE.md](CLAUDE.md), que tem o passo a passo e os cuidados. Se você liga um PC na TV, ele também oferece os [projetos irmãos](#projetos-irmãos).

## Sem o Claude

Depois do [root](ROOT.md), edite o `app/config.js` (cidade, nomes das entradas, apps). Na pasta do projeto, use o **Prompt de Comando** do Windows (não o PowerShell, que estraga o arquivo no caminho):

```bat
tar cf - app tv | ssh -i "%USERPROFILE%\.ssh\lgtv" root@IP_DA_TV "rm -rf /tmp/tela && mkdir -p /tmp/tela && cd /tmp/tela && tar xf - && sh tv/instalar.sh"
```

No Mac ou Linux, é o mesmo comando com `~/.ssh/lgtv` como chave. Leva alguns minutos. Para deixar algo de fora, ponha depois de `instalar.sh`: `--sem-debloat`, `--sem-youtube` ou `--sem-nuvio`.

Para voltar à tela da LG: rode `tv/desfazer.sh` do mesmo jeito e reinicie a TV. Ele não mexe no YouTube nem no Nuvio: para voltar ao YouTube oficial, remova o app na TV e instale pela loja da LG.

## Projetos irmãos

Opcionais, para quem liga um PC com Windows na TV:

| Projeto | O que faz | Precisa de root? |
|---|---|---|
| [tv-no-hdmi](https://github.com/disnu/tv-no-hdmi) | Botão ao lado do relógio que joga a imagem do PC para a TV | Não |
| [controle-tv-lg](https://github.com/disnu/controle-tv-lg) | O controle da TV vira mouse e microfone do PC | Sim |

## Avisos

- Testado em **um** modelo: 55NANO77SRA, webOS 10.3.2. Em outros, algo pode mudar.
- O `instalar.sh`, o `apps.sh` e o `desfazer.sh` juntam os passos feitos à mão nessa TV. Os scripts inteiros ainda não foram rodados em outra TV.
- Root e mudanças no sistema são por sua conta e risco.
- Projeto pessoal, sem ligação com a LG. Os logos e nomes dos apps são dos donos deles e não estão neste repositório: a tela usa os ícones que já estão na TV.
