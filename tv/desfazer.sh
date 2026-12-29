#!/bin/sh
# Roda NA TV, como root. Volta tudo para a tela da LG. Reinicie a TV no fim.
ID=br.casa.inicio; INIT=/var/lib/webosbrew/init.d
luna() { timeout 15 luna-send -n 1 "$1" "$2" </dev/null 2>/dev/null; echo; }
for p in /proc/[0-9]*; do
  [ "$(tr '\0' ' ' < $p/cmdline 2>/dev/null)" = "/bin/sh $INIT/inicio-volta vigia " ] || continue
  g=$(cut -d' ' -f5 $p/stat 2>/dev/null); [ "${g:-0}" -gt 1 ] && kill -- -$g 2>/dev/null
done
rm -f $INIT/inicio-volta $INIT/lgtv-debloat /var/webos-profile/override/inicio_profile.json
luna luna://com.webos.service.systemprofile/debug/rescan '{}'
luna luna://com.webos.applicationManager/setDefaultApp '{"category":"home","appId":"com.webos.app.home"}'
for a in com.webos.app.home com.webos.app.lgchannels; do
  luna luna://com.webos.service.preloadmanager/setPreloadPolicy "{\"application\":{\"id\":\"$a\",\"isEnabled\":true}}"
done
luna luna://com.webos.appInstallService/dev/remove "{\"id\":\"$ID\"}"
echo "Pronto. Reinicie a TV."
