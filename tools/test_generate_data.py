import importlib.util
import os
import struct
import tempfile
import unittest

spec = importlib.util.spec_from_file_location(
    "generate_data", os.path.join(os.path.dirname(__file__), "generate-data.py")
)
gen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen)


def write_tmp(case, name, data):
    fd, path = tempfile.mkstemp(dir=case.tmp, suffix=name)
    with os.fdopen(fd, "wb") as fh:
        fh.write(data)
    return path


class DeriveNameTest(unittest.TestCase):
    def test_strips_number_and_class_prefix(self):
        self.assertEqual(gen.derive_name("13_SMG_QQ9"), "QQ9")
        self.assertEqual(gen.derive_name("14_SR_3-Line_Rifle"), "3-Line Rifle")

    def test_unprefixed_name_kept(self):
        self.assertEqual(gen.derive_name("Locus"), "Locus")


class ImageSizeTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()

    def test_jpeg_sof0(self):
        data = (
            b"\xff\xd8"  # SOI
            b"\xff\xe0\x00\x10"  # APP0, skipped as a segment
            + b"\x00" * 14
            + b"\xff\xc0\x00\x11\x08"  # SOF0, precision 8
            + struct.pack(">HH", 828, 1792)
            + b"\x00" * 10
        )
        path = write_tmp(self, ".jpg", data)
        self.assertEqual(gen.image_size(path), (1792, 828))

    def test_jpeg_non_image_returns_none(self):
        path = write_tmp(self, ".jpg", b"not a jpeg at all")
        self.assertIsNone(gen.image_size(path))

    def test_png(self):
        data = (
            b"\x89PNG\r\n\x1a\n"
            + struct.pack(">I", 13)
            + b"IHDR"
            + struct.pack(">II", 1792, 828)
            + b"\x08\x02\x00\x00\x00"
            + b"\x00" * 4
        )
        path = write_tmp(self, ".png", data)
        self.assertEqual(gen.image_size(path), (1792, 828))

    def test_webp_vp8x(self):
        data = bytearray(30)
        data[0:4] = b"RIFF"
        data[8:12] = b"WEBP"
        data[12:16] = b"VP8X"
        data[24:27] = (1792 - 1).to_bytes(3, "little")
        data[27:30] = (828 - 1).to_bytes(3, "little")
        path = write_tmp(self, ".webp", bytes(data))
        self.assertEqual(gen.image_size(path), (1792, 828))

    def test_unknown_extension_returns_none(self):
        path = write_tmp(self, ".gif", b"GIF89a")
        self.assertIsNone(gen.image_size(path))


if __name__ == "__main__":
    unittest.main()
