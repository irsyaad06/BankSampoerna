import importlib.util
from pathlib import Path
import sys
import unittest

spec = importlib.util.spec_from_file_location("bank_crawler", Path(__file__).with_name("crawl-bank.py"))
crawler = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = crawler
spec.loader.exec_module(crawler)


class ExtractionTests(unittest.TestCase):
    def test_no_source_chrome_scripts_or_forms(self):
        html = """<title>Produk - Bank Sahabat Sampoerna</title><header>Menu</header>
        <section id="page"><div class="title-page"><h2>Produk &amp; Layanan</h2></div>
        <h2 class="title-detail">Tabungan</h2><p>Manfaat tabungan.</p>
        <script>alert('not content')</script><style>.red{color:red}</style>
        <form><p>NIK dan kata sandi</p></form><footer>Footer</footer></section>"""
        page = crawler.extract(html, crawler.BASE + "/article/tabungan")
        self.assertEqual(page["title"], "Tabungan")
        self.assertEqual(page["blocks"], [{"type": "paragraph", "text": "Manfaat tabungan."}])

    def test_nested_table_retains_terms(self):
        html = """<section id="page"><ul><li>Persyaratan<table><tr>
        <th colspan="2">Biaya</th></tr><tr><td>Admin</td><td>Rp10.000</td>
        </tr></table></li></ul><p>Berlaku mulai 2026.</p></section>"""
        blocks = crawler.extract(html, crawler.BASE)["blocks"]
        self.assertEqual(blocks[0]["items"], ["Persyaratan"])
        self.assertEqual(blocks[1]["rows"][0][0]["colSpan"], 2)
        self.assertEqual(blocks[1]["rows"][1][1]["text"], "Rp10.000")
        self.assertEqual(blocks[2]["text"], "Berlaku mulai 2026.")

    def test_asset_urls_not_downloaded_or_mixed_with_routes(self):
        html = """<section id="page"><a href="/uploads/file/info.pdf">Ringkasan</a>
        <img src="//statics.banksampoerna.com/uploads/photo.jpg" alt="Nasabah">
        <a href="/article/produk#fitur">Produk</a></section>"""
        page = crawler.extract(html, crawler.BASE + "/about")
        self.assertEqual(page["documents"][0]["url"], crawler.BASE + "/uploads/file/info.pdf")
        self.assertEqual(page["images"][0]["alt"], "Nasabah")
        self.assertIsNone(crawler.page_path(page["documents"][0]["url"]))
        self.assertEqual(crawler.page_path(page["links"][1]["href"]), "/article/produk")

    def test_private_forms_and_other_hosts_are_not_crawl_targets(self):
        for url in [crawler.BASE + "/backend/secret", crawler.BASE + "/probiz/register", crawler.BASE + "/setting/bahasa/x", "https://ibank.banksampoerna.co.id/ibi/"]:
            self.assertIsNone(crawler.page_path(url))


if __name__ == "__main__":
    unittest.main()
