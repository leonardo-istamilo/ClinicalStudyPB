"""QA 3705: percorre o app real via ADB e salva capturas PNG sem dependências Python.

Pré-requisitos: Expo iniciado, Expo Go aberto no projeto e tela de login visível.
Exemplo (a partir da raiz):
python mobile/scripts/qa-participant-android.py --output docs/qa/<execucao>
"""

import argparse
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import time
import xml.etree.ElementTree as ET
from datetime import datetime, timezone


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    default_adb = str(Path(os.environ["LOCALAPPDATA"]) / "Android/Sdk/platform-tools/adb.exe") if os.name == "nt" else shutil.which("adb") or "adb"
    parser.add_argument("--adb", default=default_adb)
    parser.add_argument("--serial", default="emulator-5554")
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    screenshots = args.output / "capturas"
    screenshots.mkdir(parents=True, exist_ok=True)
    cases = []

    def adb(*command, binary=False):
        result = subprocess.run([args.adb, "-s", args.serial, *command],
                                check=True, capture_output=True, timeout=30)
        return result.stdout if binary else result.stdout.decode("utf-8", errors="replace")

    def hierarchy():
        adb("shell", "uiautomator", "dump", "/sdcard/clinicalstudypb-qa.xml")
        return ET.fromstring(adb("exec-out", "cat", "/sdcard/clinicalstudypb-qa.xml"))

    def locate(root, value):
        return [node for node in root.iter("node") if value in (
            node.get("resource-id"), node.get("text"), node.get("content-desc"))]

    def wait_for(value, timeout=25):
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            root = hierarchy()
            matches = locate(root, value)
            if matches:
                return root
            time.sleep(0.3)
        raise AssertionError(f"Elemento não encontrado: {value}")

    def tap(value, scroll=False):
        for attempt in range(5 if scroll else 1):
            root = hierarchy()
            matches = locate(root, value)
            if matches:
                # O texto da aba também aparece no cabeçalho: preferir o mais baixo.
                node = max(matches, key=lambda n: list(map(int, re.findall(r"\d+", n.get("bounds"))))[1])
                left, top, right, bottom = map(int, re.findall(r"\d+", node.get("bounds")))
                adb("shell", "input", "tap", str((left + right) // 2), str((top + bottom) // 2))
                time.sleep(0.35)
                return
            if scroll and attempt < 4:
                adb("shell", "input", "swipe", "540", "1750", "540", "700", "350")
        raise AssertionError(f"Controle não encontrado: {value}")

    def record(name, visible, absent=()):
        root = wait_for(visible[0])
        for value in visible:
            assert locate(root, value), f"{name}: faltou {value}"
        for value in absent:
            assert not locate(root, value), f"{name}: {value} deveria estar oculto"
        png = adb("exec-out", "screencap", "-p", binary=True)
        assert png.startswith(b"\x89PNG\r\n\x1a\n"), "Captura inválida"
        (screenshots / f"{name}.png").write_bytes(png)
        cases.append({"case": name, "result": "PASS", "visible": visible,
                      "absent": absent, "screenshot": f"capturas/{name}.png"})
        print(f"PASS {name}", flush=True)

    result = {
        "started_at_utc": datetime.now(timezone.utc).isoformat(),
        "serial": args.serial,
        "android_release": adb("shell", "getprop", "ro.build.version.release").strip(),
        "android_api": adb("shell", "getprop", "ro.build.version.sdk").strip(),
        "resolution": adb("shell", "wm", "size").strip(),
        "density": adb("shell", "wm", "density").strip(),
        "cases": cases,
    }
    try:
        record("01-login", ["login-email", "login-password", "login-button"])
        tap("login-email")
        adb("shell", "input", "text", "participante@exemplo.com")
        adb("shell", "input", "keyevent", "4")  # Fecha somente o teclado.
        tap("login-password")
        adb("shell", "input", "text", "senha123")
        adb("shell", "input", "keyevent", "4")
        tap("login-button")
        record("02-estudos-lista", ["studies-list", "Estudo Clínico de Diabetes", "Estudo Clínico de Hipertensão"])

        tap("state-loading", scroll=True)
        record("03-estudos-carregando", ["Carregando estudos..."], ["studies-list"])
        tap("state-empty")
        record("04-estudos-vazio", ["Nenhum estudo encontrado"], ["studies-list"])
        tap("state-error")
        record("05-estudos-erro", ["Erro ao carregar estudos", "retry-button"], ["studies-list"])
        tap("retry-button")
        wait_for("studies-list")
        cases.append({"case": "estudos-retry", "result": "PASS"})

        tap("Minhas Visitas")
        record("06-visitas-lista", ["upcoming-visits", "visits-history", "Consulta de acompanhamento", "Consulta inicial"])
        tap("visits-state-loading", scroll=True)
        record("07-visitas-carregando", ["Carregando visitas..."], ["upcoming-visits", "visits-history"])
        tap("visits-state-empty")
        record("08-visitas-vazio", ["Nenhuma visita encontrada"], ["upcoming-visits", "visits-history"])
        tap("visits-state-error")
        record("09-visitas-erro", ["Erro ao carregar visitas", "retry-button"], ["upcoming-visits", "visits-history"])
        tap("retry-button")
        wait_for("upcoming-visits")
        cases.append({"case": "visitas-retry", "result": "PASS"})

        tap("Meus Estudos")
        wait_for("studies-list")
        cases.append({"case": "abas-ida-e-volta", "result": "PASS"})
        tap("logout-button", scroll=True)
        record("10-sair", ["login-email", "login-password", "login-button"], ["studies-list"])
        result["result"] = "PASS"
    except Exception as error:
        result["result"] = "FAIL"
        result["error"] = str(error)
        (screenshots / "falha.png").write_bytes(adb("exec-out", "screencap", "-p", binary=True))
        raise
    finally:
        result["finished_at_utc"] = datetime.now(timezone.utc).isoformat()
        (args.output / "android-results.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
