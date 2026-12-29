# Como fazer o root na TV LG

Isto vem antes de instalar a tela. Leva de 10 a 30 minutos. Informações conferidas em 29/12/2026: elas mudam rápido, então vale mais o que estiver nos sites oficiais linkados aqui.

## Antes de começar

- **Não atualize a TV.** Cada atualização da LG pode fechar o caminho do root, e voltar para uma versão antiga é difícil. Se a TV oferecer atualização, recuse.
- Root é por sua conta e risco. Os autores das ferramentas dizem que uma tentativa que falha não estraga a TV, mas mudanças erradas depois do root podem. Também pode afetar a garantia.
- Baixe as ferramentas só dos links oficiais abaixo.
- Se o app **Developer Mode** da LG estiver instalado, remova antes de reiniciar com root, e não instale de novo. Só use se o método escolhido pedir.
- Deixe o computador e a TV na mesma rede, e desligue o **Quick Start+** da TV (em Configurações > Geral).

## 1. Veja se a sua TV aceita

1. Na TV, em Configurações > Suporte ou Geral > Informações da TV, anote o **modelo**, a **versão do software** e a **versão do webOS**. Os nomes mudam um pouco entre modelos.
2. Digite o modelo em **[cani.rootmy.tv](https://cani.rootmy.tv/)**. Ele mostra quais ferramentas servem e a última versão de software em que funcionam.
3. Se a sua versão for igual ou mais antiga que a mostrada, pode seguir. Se for mais nova, talvez ainda não haja root para ela: espere, sem atualizar.

## 2. Escolha a ferramenta

Use a que o site indicar. Se ele indicar mais de uma, siga esta ordem:

| Ferramenta | Para qual webOS | Como roda |
|---|---|---|
| **[ManifestBro](https://github.com/slatinsky/manifestbro)** | 4.7 a 11.2 (ela escolhe a variante certa) | Pelo computador ou celular. A mais simples |
| [SlopBro](https://github.com/throwaway96/slopbro) | 4 a 11, menos versões 10 e 11 a partir de outubro de 2026 | Pelo computador, com Python |
| [DangBro](https://azoffshowy.github.io/dangbro/) | 7 a 10, só TVs com sintonizador DVB. **No Brasil não serve** | Pelo navegador |
| [dejavuln-autoroot](https://github.com/throwaway96/dejavuln-autoroot) | 3.5 a 8, se não estiver corrigido | Pen drive |
| [mvpd-autoroot](https://github.com/throwaway96/mvpd-autoroot) | 1 a 3.4.2 (TVs antigas) | Veja a página dele |

## 3. Faça o root (com o ManifestBro, no Windows)

1. Abra a [página do ManifestBro](https://github.com/slatinsky/manifestbro), clique no botão verde **Code** e em **Download ZIP**. Extraia o arquivo.
2. Com a TV ligada, abra o `launcher-windows.bat`. Ele pede permissão de administrador, para liberar a porta 50000 enquanto roda.
3. Aceite o pedido de pareamento que aparece **na TV**.
4. Espere a mensagem de que terminou. Reinicie a TV se ela pedir.

No Mac ou Linux:

```sh
git clone https://github.com/slatinsky/manifestbro.git
cd manifestbro
python3 launcher.py
```

Se ele não achar a TV, informe o IP: `python3 launcher.py --tv-ip IP_DA_TV`. O IP aparece nas configurações de rede da TV.

**Deu certo** quando o app **Homebrew Channel** aparece na TV e, nas configurações dele, o **Root status** está ok.

## 4. Ajuste o Homebrew Channel

Abra o Homebrew Channel na TV e entre nas configurações dele (engrenagem):

1. Ligue o **SSH Server**. É por ele que o computador instala a tela.
2. Ligue o **Block system updates**.
3. Deixe o **Telnet** desligado: ele abre a TV para qualquer um na rede, sem senha.
4. Reinicie a TV em **System reboot**. Os ajustes só valem depois disso.

## 5. Conecte o computador à TV

A senha inicial do SSH é `alpine`, igual em todas as TVs. Por isso, troque logo por uma chave sua. No **PowerShell**, um comando por vez, com o IP da sua TV no lugar de `IP_DA_TV`:

```powershell
ssh-keygen -t ed25519 -f "$env:USERPROFILE\.ssh\lgtv"
```

```powershell
Get-Content "$env:USERPROFILE\.ssh\lgtv.pub" | ssh root@IP_DA_TV "mkdir -p /home/root/.ssh && tr -d '\r' >> /home/root/.ssh/authorized_keys && chmod 700 /home/root/.ssh && chmod 600 /home/root/.ssh/authorized_keys"
```

Digite `alpine` quando ele pedir a senha. Depois reinicie a TV e teste:

```powershell
ssh -i "$env:USERPROFILE\.ssh\lgtv" root@IP_DA_TV id
```

Tem que aparecer `uid=0(root)`, sem pedir senha.

No Mac ou Linux, os caminhos são `~/.ssh/lgtv` e `~/.ssh/lgtv.pub`, e o segundo comando começa com `cat ~/.ssh/lgtv.pub |`.

Pronto: volte ao [README](README.md) e instale a tela.

## Se der problema

- **Terminou, mas o Homebrew Channel não apareceu:** desligue o Quick Start+ e reinicie a TV. No webOS 7 ou mais novo, pode ser preciso tentar mais de uma vez.
- **A TV não conecta de volta no computador:** veja se os dois estão na mesma rede, e se o firewall ou uma VPN não está bloqueando.
- **Erro -5 ao instalar:** acerte a data e a hora da TV.
- **Aviso de "Failsafe Mode":** acontece quando a TV perde energia ou trava enquanto liga. Em Homebrew Channel > configurações, desligue o **Failsafe mode** e reinicie.
- **Ajuda:** [webosbrew.org](https://www.webosbrew.org/rooting/) e o [Discord OpenLGTV](https://discord.gg/hXMHAgJC5R) (em inglês). Leia o canal #faq antes de perguntar.
- **Para tirar o root:** restaurar a TV para o padrão de fábrica deve remover tudo. Isso apaga também seus apps e contas.
