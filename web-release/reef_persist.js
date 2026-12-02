// LocalStorage bridge for Reef Rampage WASM builds (no quad-storage link).
(function () {
  function utf8From(ptr, len) {
    if (!len) return "";
    var bytes = new Uint8Array(wasm_memory.buffer, ptr, len);
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder("utf-8").decode(bytes);
    }
    var s = "";
    for (var i = 0; i < len; i++) s += String.fromCharCode(bytes[i]);
    return s;
  }

  function utf8Into(str, ptr, cap) {
    var enc;
    if (typeof TextEncoder !== "undefined") {
      enc = new TextEncoder().encode(str);
    } else {
      enc = [];
      for (var i = 0; i < str.length; i++) enc.push(str.charCodeAt(i) & 0xff);
      enc = new Uint8Array(enc);
    }
    var n = Math.min(enc.length, cap);
    var out = new Uint8Array(wasm_memory.buffer, ptr, n);
    out.set(enc.subarray(0, n));
    return enc.length;
  }

  function register(importObject) {
    importObject.env.reef_ls_get = function (key_ptr, key_len, out_ptr, out_cap) {
      try {
        var key = utf8From(key_ptr, key_len);
        var val = localStorage.getItem(key);
        if (val === null) return -1;
        return utf8Into(val, out_ptr, out_cap);
      } catch (e) {
        console.warn("reef_ls_get", e);
        return -1;
      }
    };
    importObject.env.reef_ls_set = function (key_ptr, key_len, val_ptr, val_len) {
      try {
        var key = utf8From(key_ptr, key_len);
        var val = utf8From(val_ptr, val_len);
        localStorage.setItem(key, val);
      } catch (e) {
        console.warn("reef_ls_set", e);
      }
    };
    importObject.env.reef_ls_remove = function (key_ptr, key_len) {
      try {
        localStorage.removeItem(utf8From(key_ptr, key_len));
      } catch (e) {
        console.warn("reef_ls_remove", e);
      }
    };
    importObject.env.reef_vibrate = function (ms) {
      try {
        if (navigator.vibrate) navigator.vibrate(ms | 0);
      } catch (_) {}
    };
  }

  miniquad_add_plugin({
    register_plugin: register,
    name: "reef_persist",
    version: "1.0.0",
  });
})();
