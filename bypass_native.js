// bypass_native.js — Cible: com.pwnsec.firestorm
// Bloque open/openat/access/stat/lstat sur chemins suspects (verifications root natives)

const SUS = [
  '/system/bin/su', '/system/xbin/su', '/sbin/su', '/system/su',
  '/system/bin/busybox', '/system/xbin/busybox'
];

function isSus(p) {
  try {
    const s = p.readCString();
    return !!s && (
      SUS.indexOf(s) !== -1 ||
      s.indexOf('/proc/mounts') !== -1 ||
      s.indexOf('/proc/self/mounts') !== -1
    );
  } catch(_) { return false; }
}

function hookSyscall(name, pathArgIndex) {
  try {
    const addr = Module.getExportByName(null, name);
    Interceptor.attach(addr, {
      onEnter(args) {
        const pp = pathArgIndex >= 0 ? args[pathArgIndex] : null;
        if (pp && isSus(pp)) {
          this.block = true;
          this.path = pp.readCString();
        }
      },
      onLeave(ret) {
        if (this.block) {
          console.log('[+] Blocked ' + name + ' on ' + this.path);
          ret.replace(ptr(-1));
        }
      }
    });
    console.log('[+] Hooked ' + name);
  } catch(e) { console.log('[-] Failed to hook ' + name + ': ' + e); }
}

hookSyscall('open',    0);
hookSyscall('openat',  1);
hookSyscall('access',  0);
hookSyscall('stat',    0);
hookSyscall('lstat',   0);
