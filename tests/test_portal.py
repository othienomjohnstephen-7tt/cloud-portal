import functools
import http.server
import json
import re
import socketserver
import threading
import unittest
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
APP_DIR = ROOT_DIR / "app"
TERRAFORM_DIR = ROOT_DIR / "terraform"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):  # noqa: A002
        pass


class PortalApplicationTests(unittest.TestCase):
    def test_required_application_files_exist(self):
        required_files = [
            "index.html",
            "error.html",
            "styles.css",
            "app.js",
            "version.json",
            "data/site-config.json",
            "data/announcements.json",
            "data/resources.json",
        ]
        for rel_path in required_files:
            with self.subTest(file=rel_path):
                self.assertTrue((APP_DIR / rel_path).is_file(), f"Missing {rel_path}")

    def test_homepage_structure_and_functional_sections(self):
        html = (APP_DIR / "index.html").read_text(encoding="utf-8")
        for marker in [
            "<header",
            "<nav",
            "<main",
            "<footer",
            'id="home"',
            'id="announcements"',
            'id="resources"',
            'id="information"',
            'id="app-version-badge"',
            'id="app-build-id"',
            'id="footer-version"',
            'id="inquiry-form"',
            'id="portal-modal"',
        ]:
            with self.subTest(marker=marker):
                self.assertIn(marker, html)

    def test_red_blue_white_color_scheme_and_responsiveness(self):
        css = (APP_DIR / "styles.css").read_text(encoding="utf-8")
        self.assertIn("--color-blue-900:", css)
        self.assertIn("--color-red-600:", css)
        self.assertIn("--color-white: #ffffff", css.lower())
        self.assertIn("@media (max-width:", css)

    def test_version_and_site_config_schemas(self):
        version_data = json.loads((APP_DIR / "version.json").read_text(encoding="utf-8"))
        for key in ["version", "buildId", "commitSha", "environment", "deployedAt"]:
            self.assertIn(key, version_data)
            self.assertTrue(str(version_data[key]).strip())
        self.assertRegex(version_data["version"], r"^\d+\.\d+\.\d+$")

        config_data = json.loads((APP_DIR / "data" / "site-config.json").read_text(encoding="utf-8"))
        for key in ["organizationName", "shortName", "tagline", "description", "contactEmail"]:
            self.assertIn(key, config_data)
            self.assertTrue(str(config_data[key]).strip())

    def test_announcements_and_resources_data_integrity(self):
        announcements = json.loads((APP_DIR / "data" / "announcements.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(announcements), 3)
        for item in announcements:
            for field in ["id", "title", "category", "priority", "date", "author", "summary", "body"]:
                self.assertIn(field, item)
                self.assertTrue(str(item[field]).strip())
            self.assertRegex(item["date"], r"^\d{4}-\d{2}-\d{2}$")

        resources = json.loads((APP_DIR / "data" / "resources.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(resources), 3)
        for item in resources:
            for field in ["id", "title", "category", "format", "size", "updatedAt", "description", "previewContent"]:
                self.assertIn(field, item)
                self.assertTrue(str(item[field]).strip())

    def test_js_interactive_handlers_present(self):
        js = (APP_DIR / "app.js").read_text(encoding="utf-8")
        for fn_name in [
            "getFilteredAnnouncements",
            "getFilteredResources",
            "openModal",
            "downloadResource",
            "applyVersionMetadata",
        ]:
            self.assertIn(fn_name, js)
        # Ensure balanced braces as a lightweight syntax sanity check
        self.assertEqual(js.count("{"), js.count("}"))

    def test_http_serving_all_portal_endpoints(self):
        handler = functools.partial(QuietHandler, directory=str(APP_DIR))
        with socketserver.TCPServer(("127.0.0.1", 0), handler) as server:
            port = server.server_address[1]
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                for path in [
                    "/",
                    "/error.html",
                    "/styles.css",
                    "/app.js",
                    "/version.json",
                    "/data/site-config.json",
                    "/data/announcements.json",
                    "/data/resources.json",
                ]:
                    with urllib.request.urlopen(f"http://127.0.0.1:{port}{path}", timeout=5) as resp:
                        self.assertEqual(resp.status, 200)
                        body = resp.read().decode("utf-8")
                        self.assertGreater(len(body), 0)
            finally:
                server.shutdown()


class InfrastructureHygieneTests(unittest.TestCase):
    def test_gitignore_protects_terraform_state(self):
        gitignore = ROOT_DIR / ".gitignore"
        self.assertTrue(gitignore.is_file(), ".gitignore must exist")
        content = gitignore.read_text(encoding="utf-8")
        self.assertIn("*.tfstate", content)
        self.assertIn(".terraform/", content)

    def test_terraform_files_exist(self):
        for fname in ["versions.tf", "providers.tf", "variables.tf", "main.tf", "outputs.tf"]:
            self.assertTrue((TERRAFORM_DIR / fname).is_file(), f"Missing terraform/{fname}")


if __name__ == "__main__":
    unittest.main()

