#!/bin/sh
# Roda NA TV, como root, a partir da pasta copiada para la:  sh tv/instalar.sh
# Inclui o bloqueio de anuncios da LG, o YouTube sem anuncios (no lugar do oficial) e o Nuvio.
# Para deixar algum de fora: --sem-debloat --sem-youtube --sem-nuvio
# Pode rodar de novo para atualizar: se o app ja existe, so troca os arquivos e mantem a ordem dos apps.
set -e
DEB=1; X="youtube nuvio"
for a in "$@"; do
  case $a in
    --sem-debloat) DEB= ;;
    --sem-youtube) X=$(echo "$X" | sed 's/youtube//') ;;
    --sem-nuvio) X=$(echo "$X" | sed 's/nuvio//') ;;
    *) echo "opcao desconhecida: $a"; exit 1 ;;
  esac
done
cd "$(dirname "$0")/.."; R=$PWD
ID=br.casa.inicio; D=/media/developer/apps/usr/palm/applications/$ID; INIT=/var/lib/webosbrew/init.d
SM=luna://com.webos.applicationManager; SP=luna://com.webos.service.systemprofile
luna() { timeout "${3:-8}" luna-send -n 1 "$1" "$2" </dev/null 2>/dev/null || true; }

[ "$(id -u)" = 0 ] || { echo "ERRO: precisa ser root"; exit 1; }
[ -d /var/lib/webosbrew ] || { echo "ERRO: Homebrew Channel com root nao encontrado"; exit 1; }
for f in app/main.js app/config.js; do
  node -e 'new (require("vm").Script)(require("fs").readFileSync(process.argv[1],"utf8"))' "$f" || { echo "ERRO em $f: nada foi mudado"; exit 1; }
done
sh -n tv/inicio-volta && sh -n tv/lgtv-debloat && sh -n tv/apps.sh

echo "1) app"
if [ -d $D ]; then
  cp -R app/. $D/
else
  W=/tmp/inicio-pkg; rm -rf $W; mkdir -p $W/p/usr/palm/applications/$ID $W/p/usr/palm/packages/$ID $W/c
  cp -R app/. $W/p/usr/palm/applications/$ID/
  echo "{\"id\":\"$ID\",\"version\":\"0.1.0\",\"app\":\"$ID\"}" > $W/p/usr/palm/packages/$ID/packageinfo.json
  printf 'Package: %s\nVersion: 0.1.0\nSection: misc\nPriority: optional\nArchitecture: all\nInstalled-Size: 200\nMaintainer: Casa\nDescription: Tela inicial\nwebOS-Package-Format-Version: 2\nwebOS-Packager-Version: x.y.x\n' $ID > $W/c/control
  echo "2.0" > $W/debian-binary
  (cd $W/c && tar czf ../control.tar.gz ./control); (cd $W/p && tar czf ../data.tar.gz ./usr)
  cd $W
  { printf '!<arch>\n'
    for f in debian-binary control.tar.gz data.tar.gz; do
      n=$(wc -c < $f); printf '%-16s%-12s%-6s%-6s%-8s%-10s`\n' $f 0 0 0 100644 $n; cat $f; [ $((n % 2)) = 1 ] && printf '\n'; :
    done; } > $ID.ipk
  (timeout 25 luna-send -i luna://com.webos.appInstallService/dev/install "{\"id\":\"$ID\",\"ipkUrl\":\"$W/$ID.ipk\",\"subscribe\":true}" </dev/null > $W/log 2>&1 &)
  i=0; while [ $i -lt 25 ]; do sleep 1; i=$((i + 1)); grep -qiE '"state": *"(installed|install failed)"|returnValue": *false' $W/log && break; done
  cd "$R"; [ -d $D ] || { echo "ERRO: a TV nao instalou o app"; tail -3 $W/log; exit 1; }
  rm -rf $W
fi
find $D -type f -exec chmod 644 {} +

echo "2) botao Inicio abre a nossa tela"
luna $SM/setDefaultApp "{\"category\":\"home\",\"appId\":\"$ID\"}"; echo

echo "3) TV liga direto na nossa tela"
# Mantem as outras categorias do perfil (ex.: aod) como a TV tem hoje: o arquivo troca a lista inteira.
P=$(luna $SP/getProfiles '{"names":["defaultApps"]}')
if [ -d /var/webos-profile/override ]; then
  O=$(node -e 'var c;try{c=JSON.parse(process.argv[1]).profiles.defaultApps.categories}catch(e){} if(c&&c.home){c.home=process.argv[2];console.log(JSON.stringify({defaultApps:{categories:c}}))}' "$P" $ID)
fi
if [ -n "$O" ]; then
  printf '%s' "$O" > /var/webos-profile/override/inicio_profile.json; chmod 644 /var/webos-profile/override/inicio_profile.json
  luna $SP/debug/rescan '{}'; echo; sleep 4; luna $SP/getProfiles '{"names":["defaultApps"]}'; echo
else
  echo "   esta versao do webOS nao tem esse perfil: a tela da LG pode aparecer por alguns segundos ao ligar"
fi

echo "4) vigia"
mkdir -p $INIT
for p in /proc/[0-9]*; do
  [ "$(tr '\0' ' ' < $p/cmdline 2>/dev/null)" = "/bin/sh $INIT/inicio-volta vigia " ] || continue
  g=$(cut -d' ' -f5 $p/stat 2>/dev/null); [ "${g:-0}" -gt 1 ] && kill -- -$g 2>/dev/null || true
done
cp tv/inicio-volta $INIT/inicio-volta; chmod 755 $INIT/inicio-volta; $INIT/inicio-volta

if [ -n "$DEB" ]; then
  echo "5) bloqueio de anuncios da LG"; cp tv/lgtv-debloat $INIT/lgtv-debloat; chmod 755 $INIT/lgtv-debloat; $INIT/lgtv-debloat now
fi

echo "6) apps extras"
FALTOU=; [ -z "$(echo $X)" ] || sh tv/apps.sh $X || FALTOU=1

luna $SM/closeByAppId "{\"id\":\"$ID\"}" >/dev/null; sleep 2; luna $SM/launch "{\"id\":\"$ID\"}"; echo
if [ -n "$FALTOU" ]; then echo "Pronto, mas algum app extra nao foi instalado: veja as mensagens do passo 6."; else echo "Pronto."; fi
