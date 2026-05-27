# LAB 12 — Bypass de la Detection de Root Android avec Medusa
## Cible : FireStorm (com.pwnsec.firestorm)

**Module**: Securite Mobile Avancee  
**Niveau**: Debutant guide  
**Duree estimee**: 2 h 30  
**Cible**: FireStorm.apk — `com.pwnsec.firestorm`  
**SDK cible**: 34 | **SDK minimum**: 28 (Android 9+)  
**Score securite MobSF**: 67/100  

---

## Informations de l'application cible

| Champ | Valeur |
|-------|--------|
| App Name | Firestorm |
| Package Name | `com.pwnsec.firestorm` |
| Main Activity | `com.pwnsec.firestorm.MainActivity` |
| Fichier | `FireStorm.apk` (4.26 MB) |
| MD5 | `eda0d2e4ed73f9a5a3642393c9bc30a1` |
| SHA1 | `3cf11c8ac1e8de4a5bd5141ec8f07097fffed167` |
| SHA256 | `f9fe512109127afd0b1c2836b8a47f5e15d90f915cbe7a9d89e707ae75141c7c` |
| Target SDK | 34 |
| Min SDK | 28 |
| Trackers detectes | 0 / 432 |

> **AVERTISSEMENT**: Ces techniques sont a utiliser exclusivement sur des applications et appareils que vous etes legalement autorise a tester. Toute utilisation non autorisee est illicite.

---

## Table des matieres

1. [Livrable 1 — Preuve d'installation](#livrable-1--preuve-dinstallation)
2. [Livrable 2 — Deploiement et visibilite Frida](#livrable-2--deploiement-et-visibilite-frida)
3. [Livrable 3 — Bypass avec Medusa](#livrable-3--bypass-avec-medusa)
4. [Livrable 4 — Plan B Frida pur](#livrable-4--plan-b-frida-pur)
5. [Scripts fournis](#scripts-fournis)
6. [Depannage consolide](#depannage-consolide)
7. [Checklist de validation finale](#checklist-de-validation-finale)
8. [Synthese pedagogique](#synthese-pedagogique)

---

## Livrable 1 — Preuve d'installation

### 1.1 Verifier Python et pip

```powershell
python --version
pip --version
```

Sortie attendue (exemple):

```
Python 3.11.4
pip 23.2.1 from C:\Python311\Lib\site-packages\pip (python 3.11)
```

### 1.2 Installer Frida et frida-tools

```powershell
pip install --upgrade frida frida-tools
```

### 1.3 Verifier l'installation de Frida

```powershell
frida --version
python -c "import frida; print(frida.__version__)"
```

Sortie attendue (exemple):

```
16.2.1
16.2.1
```

### 1.4 Verifier ADB

```powershell
adb version
```

Sortie attendue (exemple):

```
Android Debug Bridge version 1.0.41
Version 34.0.4-10411341
Installed as C:\platform-tools\adb.exe
```

> **NOTE**: Si `adb` n'est pas reconnu, ajoutez le dossier `platform-tools` a la variable d'environnement PATH Windows, puis relancez PowerShell.

### 1.5 Installer l'APK sur l'appareil

```powershell
adb install FireStorm.apk
```

Sortie attendue:

```
Performing Streamed Install
Success
```

---

## Livrable 2 — Deploiement et visibilite Frida

### 2.1 Connecter l'appareil et verifier ADB

```powershell
adb devices
```

Sortie attendue:

```
List of devices attached
R3CN90XXXXX    device
```

> **ATTENTION**: Si l'etat est `unauthorized`, debranchez et rebranchez le cable, puis acceptez l'invite "Autoriser le debogage USB" sur l'ecran de l'appareil.

### 2.2 Identifier l'architecture CPU de l'appareil

```powershell
adb shell getprop ro.product.cpu.abi
```

Sorties possibles: `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`.

### 2.3 Telecharger frida-server

Depuis https://github.com/frida/frida/releases, telechargez le fichier correspondant a votre version Frida et votre architecture, par exemple:

```
frida-server-16.2.1-android-arm64.xz
```

Decompressez avec 7-Zip sur Windows:

```powershell
& "C:\Program Files\7-Zip\7z.exe" e frida-server-16.2.1-android-arm64.xz
```

Renommez le binaire extrait en `frida-server`.

### 2.4 Pousser et demarrer frida-server

```powershell
adb push frida-server /data/local/tmp/
adb shell chmod 755 /data/local/tmp/frida-server
adb shell "/data/local/tmp/frida-server -l 0.0.0.0 &"
```

### 2.5 Redirection de ports (si necessaire)

```powershell
adb forward tcp:27042 tcp:27042
adb forward tcp:27043 tcp:27043
```

### 2.6 Verifier la visibilite — FireStorm doit apparaitre

```powershell
frida-ps -Uai
```

Sortie attendue (extrait):

```
 PID  Name                           Identifier
----  -----------------------------  ----------------------------
1234  Chrome                         com.android.chrome
2345  Parametres                     com.android.settings
3456  Firestorm                      com.pwnsec.firestorm
4567  YouTube                        com.google.android.youtube
```

> **IMPORTANT**: Si `com.pwnsec.firestorm` n'apparait pas, verifiez que l'APK est bien installe:
> ```powershell
> adb shell pm list packages | findstr firestorm
> ```

---

## Livrable 3 — Bypass avec Medusa

### 3.1 Installer Medusa

```powershell
git clone https://github.com/Ch0pin/medusa.git
cd medusa
pip install -r requirements.txt
```

Verifier l'aide:

```powershell
python medusa.py --help
```

### 3.2 Lister les modules disponibles

```powershell
python medusa.py list
```

Recherchez: `root_bypass`, `anti_root`, `rootcloak`, `bypass/root`, `file_exists_bypass`.

### 3.3 Lancer FireStorm sous Medusa avec le module root bypass

**Option A — Session interactive Medusa (recommandee):**

```powershell
python medusa.py -p com.pwnsec.firestorm -s sessions/firestorm_root_bypass.mSF
```

Dans la session interactive:

```
use root_bypass
compile
run
```

**Option B — Spawn direct:**

```powershell
python medusa.py --usb --spawn com.pwnsec.firestorm --module root-bypass
```

**Option C — Attach (si l'app plante au spawn):**

Lancez manuellement FireStorm sur l'appareil, puis:

```powershell
python medusa.py --usb --attach "com.pwnsec.firestorm" --module root-bypass
```

> **CONSEIL**: FireStorm cible SDK 34 (Android 14). Sur Android 12+, le spawn peut etre instable. Privilegiez l'option C si l'app se ferme immediatement.

### 3.4 Logs attendus dans la console Medusa

```
[Medusa] Attaching to com.pwnsec.firestorm...
[+] Module root_bypass loaded
[+] Hook: Build.TAGS -> release-keys
[+] Hook: File.exists bypass for /system/xbin/su -> false
[+] Hook: File.exists bypass for /system/bin/su -> false
[+] Hook: Blocked Runtime.exec: su
[+] Hook: RootBeer.isRooted -> false
[Medusa] All hooks installed. App resumed.
```

### 3.5 Observation attendue dans FireStorm

| Etat | Avant bypass | Apres bypass |
|------|-------------|--------------|
| Detection root | Alerte / acces refuse | Aucune alerte / acces accorde |
| Build.TAGS | `test-keys` | `release-keys` |
| /system/xbin/su | `exists = true` | `exists = false` |
| Runtime.exec("su") | Execution reelle | Bloquee / redirigee |

---

## Livrable 4 — Plan B Frida pur

Utilisez ce plan si Medusa est indisponible ou instable.

### 4.1 Fichier bypass_root.js

Voir le fichier `bypass_root.js` fourni dans ce dossier.

### 4.2 Fichier bypass_native.js (optionnel)

Voir le fichier `bypass_native.js` fourni dans ce dossier.

### 4.3 Commandes d'execution

**Bypass Java seul:**

```powershell
frida -U -f com.pwnsec.firestorm -l bypass_root.js --no-pause
```

**Bypass combine Java + natif:**

```powershell
frida -U -f com.pwnsec.firestorm -l bypass_root.js -l bypass_native.js --no-pause
```

**Attacher si spawn instable (SDK 34 / Android 14):**

```powershell
# 1. Lancez FireStorm manuellement sur l'appareil
# 2. Attendez que l'app soit stable (~3 secondes)
# 3. Attachez Frida:
frida -U -n "Firestorm" -l bypass_root.js -l bypass_native.js
```

**Diagnostic des appels natifs:**

```powershell
frida-trace -U -i open -i access -i stat -i openat com.pwnsec.firestorm
```

### 4.4 Logs attendus dans la console Frida

```
[+] Build.TAGS -> release-keys
[~] RootBeer non present dans com.pwnsec.firestorm
[+] File.exists bypass for /system/xbin/su
[+] File.exists bypass for /system/bin/su
[+] Blocked Runtime.exec: su
[+] Runtime.exec hooks installed
[+] Java bypass fully installed - target: com.pwnsec.firestorm
[+] Hooked open
[+] Hooked openat
[+] Hooked access
[+] Hooked stat
[+] Hooked lstat
[+] Blocked open on /system/xbin/su
```

---

## Scripts fournis

| Fichier | Role | Usage |
|---------|------|-------|
| `bypass_root.js` | Hooks Java (Build, File, Runtime, RootBeer) | Obligatoire |
| `bypass_native.js` | Hooks syscalls natifs (open, stat, access) | Optionnel |

---

## Depannage consolide

| Symptome | Cause probable | Solution |
|----------|---------------|----------|
| `frida-ps` echoue | frida-server non demarre ou version differente | `adb shell ps \| grep frida`, aligner les versions |
| App plante au spawn (SDK 34) | Hooks trop precoces sur Android 14 | Utiliser `--attach` ou `-n "Firestorm"` apres lancement manuel |
| `EACCES` lors du push | Permissions insuffisantes | `adb root` puis repousser vers `/data/local/tmp/` |
| App detecte toujours le root | Checks natifs non couverts | Ajouter `bypass_native.js` |
| App detecte Frida | Anti-instrumentation active | Activer module anti-Frida Medusa ou ajouter script de masquage |
| `unauthorized` dans `adb devices` | Autorisation USB non accordee | Rebrancher et accepter l'invite sur l'appareil |
| `com.pwnsec.firestorm` absent | APK non installe | `adb install FireStorm.apk` |
| `Failed to spawn` | Securite renforcee Android 12+ | `adb shell am start com.pwnsec.firestorm/.MainActivity` puis attach |

---

## Checklist de validation finale

- [ ] `frida --version` et `python -c "import frida; print(frida.__version__)"` affichent la meme version
- [ ] `adb devices` liste l'appareil avec l'etat `device`
- [ ] `adb install FireStorm.apk` retourne `Success`
- [ ] `adb shell pm list packages | findstr firestorm` retourne `com.pwnsec.firestorm`
- [ ] `adb shell getprop ro.product.cpu.abi` identifie l'architecture
- [ ] frida-server pousse, `chmod 755` applique, daemon demarre sans erreur
- [ ] `frida-ps -Uai` liste `com.pwnsec.firestorm` parmi les applications
- [ ] Medusa clone et installe, ou scripts `bypass_root.js` / `bypass_native.js` prepares
- [ ] Capture avant bypass: FireStorm affiche une detection root ou refuse l'acces
- [ ] Bypass lance via Medusa ou Frida sur `com.pwnsec.firestorm`
- [ ] Logs de hooks visibles (`Build.TAGS`, `File.exists`, `Runtime.exec`)
- [ ] Capture apres bypass: FireStorm ne detecte plus le root ou l'acces est retabli
- [ ] (Optionnel) `bypass_native.js` charge et logs `[+] Blocked open` visibles

---

## Synthese pedagogique

FireStorm (`com.pwnsec.firestorm`) est une application de securite offensive. Avec un score MobSF de 67/100 et aucun tracker detecte, elle integre vraisemblablement des controles d'integrite d'environnement dont la detection de root pour empecher son execution sur des appareils compromis ou dans des environnements d'analyse.

Les trois mecanismes classiques contournes dans ce lab sont:

1. **Inspection de metadonnees systeme** (`Build.TAGS = test-keys`) — contournee par redefinition de la propriete Java en memoire.
2. **Verification de fichiers suspects** (`File.exists` sur `/system/xbin/su`, `/system/bin/su`) — contournee par hook de la methode `exists` retournant `false` pour les chemins cibles.
3. **Execution de commandes systeme** (`Runtime.exec("su")`) — contournee par interception et substitution de la commande par `sh -c echo`.

L'approche par instrumentation dynamique (Frida/Medusa) n'altere pas le binaire de l'application. Elle agit en memoire au moment de l'execution, ce qui la rend efficace contre les verifications statiques et dynamiques de premier niveau.

Les limites de cette approche sur une app comme FireStorm: verification d'integrite via Play Integrity API, controles cote serveur, detection active de Frida par scan de ports (27042/27043) ou inspection de `/proc/self/maps`.

---

*Document produit dans le cadre du module de securite mobile.*  
*Cible: FireStorm.apk — com.pwnsec.firestorm. Usage strictement educatif et autorise.*
