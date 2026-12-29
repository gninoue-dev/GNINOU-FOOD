#!/bin/sh
# À lancer avant chaque envoi : le navigateur recharge alors les nouveaux fichiers css et js
v=$(date +%Y%m%d%H%M)
sed -i -E 's#((href|src)="(\.\./)?(css|js)/[a-z-]+\.(css|js))(\?v=[0-9]+)?"#\1?v='"$v"'"#g' ./*.html services_pr/*.html Outils_site/*.html
echo "version $v"
