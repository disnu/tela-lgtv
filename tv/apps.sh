#!/bin/sh
# Roda NA TV, como root:  sh tv/apps.sh youtube nuvio
# Baixa a ultima versao da pagina oficial de cada projeto, confere o hash publicado e instala.
# So remove o YouTube oficial depois que o novo foi baixado e conferido.
AM=luna://com.webos.applicationManager; IS=luna://com.webos.appInstallService
T=/media/developer/temp; mkdir -p $T || exit 1; F=$T/novo.ipk
luna() { timeout "${3:-8}" luna-send -n 1 "$1" "$2" </dev/null 2>/dev/null; }
pasta() { luna $AM/getAppInfo "{\"id\":\"$1\"}" | grep -oE '"folderPath": *"[^"]*"' | cut -d'"' -f4; }

# baixar REPOSITORIO PADRAO: acha o arquivo na ultima versao, baixa e confere
baixar() {
  L=$(curl -sfL -m 30 "https://api.github.com/repos/$1/releases/latest" | node -e '
    var s="",re=new RegExp(process.argv[1]);process.stdin.on("data",function(d){s+=d}).on("end",function(){
    try{var a=JSON.parse(s).assets.filter(function(a){return re.test(a.name)})[0];console.log(a.browser_download_url+" "+a.digest.replace("sha256:",""))}catch(e){}})' "$2")
  U=${L% *}; H=${L#* }
  [ ${#H} = 64 ] || { echo "   nao achei o arquivo na pagina oficial"; return 1; }
  echo "   baixando ${U##*/}"; rm -f $F
  curl -sfL -m 300 -o $F "$U" || { echo "   o download falhou"; rm -f $F; return 1; }
  [ "$(sha256sum $F | cut -c1-64)" = "$H" ] || { echo "   o arquivo nao confere: nao instalei"; rm -f $F; return 1; }
}
# instalar ID
instalar() {
  timeout 100 luna-send -i $IS/dev/install "{\"id\":\"$1\",\"ipkUrl\":\"$F\",\"subscribe\":true}" </dev/null > $T/log 2>&1 &
  i=0; while [ $i -lt 95 ]; do sleep 1; i=$((i + 1)); grep -qiE '"state": *"(installed|install failed)"|returnValue": *false' $T/log && break; done
  r=$(grep -oE '"errorText": *"[^"]*"' $T/log | tail -1); sleep 2; rm -f $F $T/log
  case "$(pasta "$1")" in /media/developer/*) echo "   pronto"; return 0 ;; esac
  echo "   a TV nao instalou. $r"; return 1
}
youtube() {
  Y=youtube.leanback.v4; P=$(pasta $Y); echo "YouTube sem anuncios"
  case "$P" in /media/developer/*) echo "   ja instalado"; return 0 ;; esac
  # Em algumas TVs com webOS 4 o YouTube vem de fabrica de um jeito que nao pode ser removido.
  if mount | grep -q "$Y" && luna luna://com.webos.service.tv.systemproperty/getSystemInfo '{"keys":["sdkVersion"]}' | grep -q '"sdkVersion": *"4\.'; then echo "   YouTube de fabrica protegido nesta TV: siga a secao 'webOS 4 preinstalled YouTube' da pagina do projeto"; return 1; fi
  baixar RF1705/youtube-webos-cobalt-adfree '^youtube\.leanback\.v4_[0-9.]+_arm\.ipk$' || return 1
  if [ -n "$P" ]; then
    luna $AM/closeByAppId "{\"id\":\"$Y\"}" >/dev/null; sleep 1
    luna $IS/remove "{\"id\":\"$Y\",\"subscribe\":false}" 20 >/dev/null
    i=0; while [ -n "$(pasta $Y)" ] && [ $i -lt 10 ]; do sleep 2; i=$((i + 1)); done
    [ -z "$(pasta $Y)" ] || { echo "   a TV nao removeu o YouTube oficial: ele continua como estava"; rm -f $F; return 1; }
  fi
  instalar $Y || { echo "   ATENCAO: a TV esta sem YouTube. Instale o oficial pela loja da LG."; return 1; }
}
nuvio() {
  echo "Nuvio"; case "$(pasta space.nuvio.webos)" in /media/*) echo "   ja instalado"; return 0 ;; esac
  # Ha um pacote para TVs 4K e outro para as demais.
  n='^NuvioTV-webOS-[0-9.]+\.ipk$'
  luna luna://com.webos.service.tv.systemproperty/getSystemInfo '{"keys":["UHD"]}' | grep -q '"UHD": *"false"' && n='^NuvioTV-webOS-FullHD-[0-9.]+\.ipk$'
  baixar NuvioMedia/NuvioTVSmart "$n" && instalar space.nuvio.webos
}
e=0; for a in "$@"; do case $a in youtube|nuvio) $a || e=1 ;; *) echo "nao conheco: $a"; e=1 ;; esac; done; exit $e
