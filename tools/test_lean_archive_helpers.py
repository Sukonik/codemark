"""Synthetic regression cases for immutable snapshot reuse."""
import json
from pathlib import Path
import tempfile
import unittest
from lean_archive import optimize_new_snapshot


def fixture(root, name, script=b"engine", studio=b"studio"):
    dest = root / name
    for part in ("lib", "m", "sprite-studio/versions/v9"):
        (dest / part).mkdir(parents=True)
    (dest / "lib/phaser.min.js").write_bytes(script)
    (dest / "index.html").write_text('<script src="lib/phaser.min.js"></script>')
    (dest / "m/index.html").write_text('<base href="../"><script src="lib/phaser.min.js"></script>')
    (dest / "sprite-studio/index.html").write_bytes(studio)
    (dest / "sprite-studio/versions/v9/index.html").write_bytes(studio)
    return dest


class LeanArchiveTest(unittest.TestCase):
    def test_exact_match_and_fallback(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "versions.json").write_text(json.dumps({"versions":[{"version":"v1"}]}))
            old = fixture(root, "v1", studio=b"x"*2000)
            new = fixture(root, "v2", studio=b"x"*2000)
            baseline = {p.relative_to(old):p.read_bytes() for p in old.rglob("*") if p.is_file()}
            report = optimize_new_snapshot(new, root)
            self.assertEqual(report["phaser"]["anchor"], "v1")
            self.assertFalse((new/"lib/phaser.min.js").exists())
            self.assertIn("../v1/lib/phaser.min.js", (new/"m/index.html").read_text())
            self.assertIn("../../../../v1/sprite-studio/versions/v9/index.html", (new/"sprite-studio/versions/v9/index.html").read_text())
            self.assertEqual(baseline, {p.relative_to(old):p.read_bytes() for p in old.rglob("*") if p.is_file()})
            changed = fixture(root, "v3", script=b"new", studio=b"changed")
            self.assertEqual(optimize_new_snapshot(changed, root), {})
            self.assertTrue((changed/"lib/phaser.min.js").exists())
            self.assertEqual((changed/"sprite-studio/index.html").read_bytes(),b"changed")
            with self.assertRaises(ValueError):
                optimize_new_snapshot(old, root)

    def test_studio_direct_dependency_preserves_full_tree(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root/"versions.json").write_text(json.dumps({"versions":[{"version":"v1"}]}))
            fixture(root,"v1")
            new = fixture(root,"v2")
            (new/"js").mkdir()
            (new/"js/main.js").write_text('import "../sprite-studio/generator.js";')
            report = optimize_new_snapshot(new,root)
            self.assertNotIn("sprite_studio",report)
            self.assertEqual((new/"sprite-studio/index.html").read_bytes(),b"studio")

if __name__ == "__main__":
    unittest.main()
