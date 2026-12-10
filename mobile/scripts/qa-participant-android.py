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
import sys
import time
import xml.etree.ElementTree as ET
from datetime import datetime, timezone


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    default_adb = shutil.which("adb") or (
        str(Path(os.environ["LOCALAPPDATA"]) / "Android/Sdk/platform-tools/adb.exe")
        if os.name == "nt" else "adb"
    )
    parser.add_argument("--adb", default=default_adb)
    parser.add_argument("--serial", default="emulator-5554")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--real-attendance", action="store_true", help="Executa a confirmação de presença com massa de QA")
    parser.add_argument("--portal-scenario", action="store_true", help="Executa etapas de um cenário do portal")
    parser.add_argument("--fixture", type=Path, help="Arquivo JSON de QA em UTF-8; se omitido, lê a entrada padrão")
    args = parser.parse_args()
    screenshots = args.output / "capturas"
    screenshots.mkdir(parents=True, exist_ok=True)
    cases = []

    def adb(*command, binary=False):
        result = subprocess.run([args.adb, "-s", args.serial, *command],
                                check=True, capture_output=True, timeout=30)
        return result.stdout if binary else result.stdout.decode("utf-8", errors="replace")

    def hierarchy():
        for attempt in range(3):
            try:
                adb("shell", "uiautomator", "dump", "/sdcard/clinicalstudypb-qa.xml")
                return ET.fromstring(adb("exec-out", "cat", "/sdcard/clinicalstudypb-qa.xml"))
            except subprocess.CalledProcessError as error:
                # O Android pode encerrar o dump durante uma transição de tela.
                if error.returncode != 137 or attempt == 2:
                    raise
                time.sleep(0.5)

    def locate(root, value):
        def matches(attribute):
            if isinstance(value, re.Pattern):
                return bool(value.search(attribute or ""))
            return attribute == value

        return [node for node in root.iter("node") if any(
            matches(node.get(key)) for key in ("resource-id", "text", "content-desc")
        )]

    def wait_for(value, timeout=25):
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            root = hierarchy()
            matches = locate(root, value)
            if matches:
                return root
            time.sleep(0.3)
        raise AssertionError(f"Elemento não encontrado: {value}")

    def bounds(node):
        return tuple(map(int, re.findall(r"-?\d+", node.get("bounds"))))

    def tap(value, scroll=False):
        for attempt in range(5 if scroll else 1):
            root = hierarchy()
            matches = locate(root, value)
            if matches:
                # O texto da aba também aparece no cabeçalho: preferir o mais baixo.
                node = max(matches, key=lambda n: bounds(n)[1])
                left, top, right, bottom = bounds(node)
                adb("shell", "input", "tap", str((left + right) // 2), str((top + bottom) // 2))
                time.sleep(0.35)
                return
            if scroll and attempt < 4:
                swipe_up()
        raise AssertionError(f"Controle não encontrado: {value}")

    def record(name, visible, absent=(), scroll=False, within=None):
        root = wait_for(within or visible[0]) if not scroll else hierarchy()

        def scope():
            if not within:
                return root
            return next(iter(locate(root, within)), None)

        def in_scope(section, value):
            if locate(section, value):
                return True
            if not within:
                return False
            # Android pode expor o texto e o testID do cartão como nós irmãos.
            left, top, right, bottom = bounds(section)
            for node in locate(root, value):
                x1, y1, x2, y2 = bounds(node)
                if left <= x1 < x2 <= right and top <= y1 < y2 <= bottom:
                    return True
            return False

        if scroll:
            for _ in range(4):
                section = scope()
                if section is not None and all(in_scope(section, value) for value in visible):
                    break
                swipe_up()
                root = hierarchy()
        section = scope()
        assert section is not None, f"{name}: faltou {within}"
        for value in visible:
            assert in_scope(section, value), f"{name}: faltou {value}"
        for value in absent:
            assert not in_scope(section, value), f"{name}: {value} deveria estar oculto"
        png = adb("exec-out", "screencap", "-p", binary=True)
        assert png.startswith(b"\x89PNG\r\n\x1a\n"), "Captura inválida"
        (screenshots / f"{name}.png").write_bytes(png)
        cases.append({"case": name, "result": "PASS", "visible": [str(value) for value in visible],
                      "absent": absent, "within": within, "screenshot": f"capturas/{name}.png"})
        print(f"PASS {name}", flush=True)

    def swipe_up():
        width, height = map(int, re.findall(r"(\d+)x(\d+)", adb("shell", "wm", "size"))[-1])
        x = str(width // 2)
        adb("shell", "input", "swipe", x, str(height * 3 // 4), x, str(height // 3), "350")

    def enter(field, value, scroll=False):
        tap(field, scroll=scroll)
        adb("shell", "input", "text", value)
        adb("shell", "input", "keyevent", "4")

    def login(email, password):
        wait_for("login-email")
        for field, text in (("login-email", email), ("login-password", password)):
            enter(field, text)
        tap("login-button")

    def logout():
        tap("Meus Estudos")
        wait_for("studies-list")
        tap("logout-button", scroll=True)
        wait_for("login-email")

    def portal_scenario(steps):
        for step in steps:
            match step["action"]:
                case "login":
                    login(step["email"], step["password"])
                case "logout":
                    logout()
                case "tap":
                    tap(step["target"], scroll=step.get("scroll", False))
                case "input":
                    enter(step["target"], step["value"], scroll=step.get("scroll", False))
                case "check":
                    record(step["name"], step["visible"], step.get("absent", ()),
                           step.get("scroll", False), step.get("within"))
                case _:
                    raise ValueError(f"Etapa Android desconhecida: {step['action']}")

    def real_attendance(fixture):
        login(fixture["email"], fixture["password"])
        record("01-meus-estudos", ["studies-list", fixture["study"]])
        tap("Minhas Visitas")
        record("02-antes-da-confirmacao", ["upcoming-visits", fixture["visit"]])
        tap("confirm-visit-" + fixture["visitId"], scroll=True)
        confirmed = re.compile(r"^Presença confirmada em ")
        record("03-presenca-confirmada", [confirmed], ["confirm-visit-" + fixture["visitId"]])
        tap("Meus Estudos")
        wait_for("studies-list")
        tap("logout-button", scroll=True)
        record("04-sessao-encerrada", ["login-email"], ["studies-list"])
        login(fixture["email"], fixture["password"])
        wait_for(fixture["study"])
        tap("Minhas Visitas")
        record("05-confirmacao-reaberta", [confirmed], ["confirm-visit-" + fixture["visitId"]])
        logout()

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
        if args.real_attendance or args.portal_scenario:
            fixture = (json.loads(args.fixture.read_text(encoding="utf-8"))
                       if args.fixture else json.load(sys.stdin.buffer))
            result["backend"] = fixture["backend"]
            result["app_version"] = fixture["appVersion"]
            if args.portal_scenario:
                portal_scenario(fixture["steps"])
            else:
                real_attendance(fixture)
            result["result"] = "PASS"
            return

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
